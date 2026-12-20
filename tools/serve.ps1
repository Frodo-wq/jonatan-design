param([string]$Root = (Join-Path $PSScriptRoot ".."), [int]$Port = 8080)
# Local preview server for the portfolio (Windows, PowerShell 7):
#   pwsh -File tools/serve.ps1        ->  http://localhost:8080/
# Bound to loopback only (127.0.0.1 and ::1), no admin rights needed. Supports HTTP Range
# requests for video, and handles each connection on a runspace pool so video streaming
# never blocks other requests. Stop it with Ctrl+C.
$Root = (Resolve-Path $Root).Path

$handler = {
  param($client, $Root)
  $types = @{
    ".html"="text/html; charset=utf-8"; ".css"="text/css; charset=utf-8"; ".js"="text/javascript; charset=utf-8";
    ".png"="image/png"; ".jpg"="image/jpeg"; ".jpeg"="image/jpeg"; ".webp"="image/webp"; ".svg"="image/svg+xml";
    ".mp4"="video/mp4"; ".webm"="video/webm"; ".ico"="image/x-icon"; ".json"="application/json"
  }
  try {
    $client.ReceiveTimeout = 15000
    $stream = $client.GetStream()
    while ($true) {
      # Read request head
      $buf = New-Object byte[] 1; $head = New-Object System.Text.StringBuilder
      while (-not $head.ToString().EndsWith("`r`n`r`n")) {
        $n = $stream.Read($buf, 0, 1); if ($n -le 0) { return }
        [void]$head.Append([char]$buf[0]); if ($head.Length -gt 16384) { return }
      }
      $lines = $head.ToString() -split "`r`n"
      $parts = $lines[0] -split ' '
      $method = $parts[0]; $target = $parts[1]
      $headers = @{}
      foreach ($l in $lines[1..($lines.Length-1)]) { $i = $l.IndexOf(':'); if ($i -gt 0) { $headers[$l.Substring(0,$i).Trim().ToLower()] = $l.Substring($i+1).Trim() } }
      $keepAlive = ($headers['connection'] -ne 'close')

      $pathPart = ($target -split '\?')[0]
      $rel = [Uri]::UnescapeDataString($pathPart).TrimStart('/')
      if ($rel -eq "") { $rel = "index.html" }
      $path = [IO.Path]::GetFullPath([IO.Path]::Combine($Root, $rel))
      $conn = $(if ($keepAlive) { "keep-alive" } else { "close" })

      if (-not $path.StartsWith($Root, [StringComparison]::OrdinalIgnoreCase) -or -not [IO.File]::Exists($path)) {
        $body = [Text.Encoding]::UTF8.GetBytes("Not found")
        $h = "HTTP/1.1 404 Not Found`r`nContent-Type: text/plain`r`nContent-Length: $($body.Length)`r`nConnection: $conn`r`n`r`n"
        $hb = [Text.Encoding]::ASCII.GetBytes($h); $stream.Write($hb, 0, $hb.Length); $stream.Write($body, 0, $body.Length)
      } else {
        $ext = [IO.Path]::GetExtension($path).ToLower()
        $ctype = $(if ($types[$ext]) { $types[$ext] } else { "application/octet-stream" })
        $fs = [IO.File]::Open($path, 'Open', 'Read', 'ReadWrite')
        try {
          $len = $fs.Length; $start = 0; $end = $len - 1; $status = "200 OK"; $extra = ""
          if ($headers['range'] -match '^bytes=(\d*)-(\d*)$') {
            if ($matches[1] -ne "") { $start = [int64]$matches[1]; if ($matches[2] -ne "") { $end = [Math]::Min([int64]$matches[2], $len - 1) } }
            elseif ($matches[2] -ne "") { $start = [Math]::Max(0, $len - [int64]$matches[2]) }
            $status = "206 Partial Content"; $extra = "Content-Range: bytes $start-$end/$len`r`n"
          }
          $count = $end - $start + 1
          $h = "HTTP/1.1 $status`r`nContent-Type: $ctype`r`nContent-Length: $count`r`nAccept-Ranges: bytes`r`nCache-Control: no-cache`r`n$extra" + "Connection: $conn`r`n`r`n"
          $hb = [Text.Encoding]::ASCII.GetBytes($h); $stream.Write($hb, 0, $hb.Length)
          if ($method -ne "HEAD") {
            [void]$fs.Seek($start, 'Begin')
            $chunk = New-Object byte[] 262144
            while ($count -gt 0) {
              $n = $fs.Read($chunk, 0, [int][Math]::Min($chunk.Length, $count)); if ($n -le 0) { break }
              $stream.Write($chunk, 0, $n); $count -= $n
            }
          }
        } finally { $fs.Close() }
      }
      $stream.Flush()
      if (-not $keepAlive) { break }
    }
  } catch { } finally { $client.Close() }
}

$pool = [RunspaceFactory]::CreateRunspacePool(1, 32); $pool.Open()
$listeners = @(
  [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, $Port),
  [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::IPv6Loopback, $Port)
)
foreach ($l in $listeners) { $l.Start() }
Write-Host "Serving $Root at http://localhost:$Port/ and http://127.0.0.1:$Port/"
$jobs = New-Object System.Collections.ArrayList
while ($true) {
  $accepted = $false
  foreach ($l in $listeners) {
    while ($l.Pending()) {
      $c = $l.AcceptTcpClient(); $accepted = $true
      $ps = [PowerShell]::Create(); $ps.RunspacePool = $pool
      [void]$ps.AddScript($handler).AddArgument($c).AddArgument($Root)
      [void]$jobs.Add(@{ ps = $ps; h = $ps.BeginInvoke() })
    }
  }
  for ($i = $jobs.Count - 1; $i -ge 0; $i--) {
    if ($jobs[$i].h.IsCompleted) { try { $jobs[$i].ps.EndInvoke($jobs[$i].h) } catch {} ; $jobs[$i].ps.Dispose(); $jobs.RemoveAt($i) }
  }
  if (-not $accepted) { Start-Sleep -Milliseconds 15 }
}
