param([string]$In, [string]$Out)
# Usage: pwsh -File tools/mp4-video-only.ps1 -In <film.mp4> -Out <videos/web/film_loop.mp4>
# Used to make silent autoplay loops: an audio track can make a muted autoplay video
# freeze in browsers without an active audio device.
# Lossless MP4 remux: keeps only the video track and moves 'moov' to the front ("faststart").
# No re-encoding: the video samples are copied byte for byte. The source file is only read.
$ErrorActionPreference = "Stop"
$b = [IO.File]::ReadAllBytes($In)

function U32([byte[]]$a, [long]$o) { return ([uint32]$a[$o] -shl 24) -bor ([uint32]$a[$o+1] -shl 16) -bor ([uint32]$a[$o+2] -shl 8) -bor [uint32]$a[$o+3] }
function U64([byte[]]$a, [long]$o) { return ([uint64](U32 $a $o) -shl 32) -bor [uint64](U32 $a ($o+4)) }
function PutU32([byte[]]$a, [long]$o, [uint32]$v) { $a[$o] = [byte](($v -shr 24) -band 255); $a[$o+1] = [byte](($v -shr 16) -band 255); $a[$o+2] = [byte](($v -shr 8) -band 255); $a[$o+3] = [byte]($v -band 255) }
function PutU64([byte[]]$a, [long]$o, [uint64]$v) { PutU32 $a $o ([uint32]($v -shr 32)); PutU32 $a ($o+4) ([uint32]($v -band 0xFFFFFFFF)) }

function Boxes([byte[]]$a, [long]$start, [long]$end) {
  $list = @(); $o = $start
  while ($o + 8 -le $end) {
    $size = [long](U32 $a $o); $type = [Text.Encoding]::ASCII.GetString($a, $o + 4, 4); $hdr = 8
    if ($size -eq 1) { $size = [long](U64 $a ($o + 8)); $hdr = 16 }
    elseif ($size -eq 0) { $size = $end - $o }
    if ($size -lt $hdr) { throw "Bad box at $o" }
    $list += [pscustomobject]@{ Type = $type; Off = $o; Size = $size; Hdr = $hdr }
    $o += $size
  }
  return $list
}

$top = Boxes $b 0 $b.Length
"Top-level: " + (($top | ForEach-Object { "$($_.Type)@$($_.Off)" }) -join ", ")
$moov = $top | Where-Object Type -eq "moov"
$mdats = @($top | Where-Object Type -eq "mdat")
if (-not $moov -or $mdats.Count -eq 0) { throw "moov/mdat not found" }

# Split moov children, drop non-video tracks
$kids = Boxes $b ($moov.Off + $moov.Hdr) ($moov.Off + $moov.Size)
$keep = New-Object System.Collections.Generic.List[byte[]]
foreach ($k in $kids) {
  $drop = $false
  if ($k.Type -eq "trak") {
    $mdia = (Boxes $b ($k.Off + $k.Hdr) ($k.Off + $k.Size)) | Where-Object Type -eq "mdia"
    $hdlr = (Boxes $b ($mdia.Off + $mdia.Hdr) ($mdia.Off + $mdia.Size)) | Where-Object Type -eq "hdlr"
    $handler = [Text.Encoding]::ASCII.GetString($b, $hdlr.Off + $hdlr.Hdr + 8, 4)
    "  trak handler: $handler"
    if ($handler -ne "vide") { $drop = $true }
  }
  if (-not $drop) { $seg = New-Object byte[] $k.Size; [Array]::Copy($b, $k.Off, $seg, 0, $k.Size); $keep.Add($seg) }
}
$moovLen = 8; foreach ($s in $keep) { $moovLen += $s.Length }
$newMoov = New-Object byte[] $moovLen
PutU32 $newMoov 0 ([uint32]$moovLen); [Text.Encoding]::ASCII.GetBytes("moov").CopyTo($newMoov, 4)
$p = 8; foreach ($s in $keep) { [Array]::Copy($s, 0, $newMoov, $p, $s.Length); $p += $s.Length }

# New order: everything before the first mdat except moov, then moov, then the rest except moov
$firstMdat = $mdats[0].Off
$pre = @($top | Where-Object { $_.Off -lt $firstMdat -and $_.Type -ne "moov" })
$post = @($top | Where-Object { $_.Off -ge $firstMdat -and $_.Type -ne "moov" })
$preLen = 0; foreach ($x in $pre) { $preLen += $x.Size }
$delta = [long]($preLen + $moovLen) - [long]$firstMdat
"mdat moves by $delta bytes"

# Patch chunk offsets (stco / co64) in the kept tracks
function Patch([byte[]]$a, [long]$start, [long]$end) {
  foreach ($x in (Boxes $a $start $end)) {
    if ($x.Type -in @("trak","mdia","minf","stbl")) { Patch $a ($x.Off + $x.Hdr) ($x.Off + $x.Size) }
    elseif ($x.Type -eq "stco") {
      $n = U32 $a ($x.Off + $x.Hdr + 4)
      for ($i = 0; $i -lt $n; $i++) { $e = $x.Off + $x.Hdr + 8 + 4 * $i; PutU32 $a $e ([uint32]([long](U32 $a $e) + $script:delta)) }
      "  patched stco: $n chunks"
    }
    elseif ($x.Type -eq "co64") {
      $n = U32 $a ($x.Off + $x.Hdr + 4)
      for ($i = 0; $i -lt $n; $i++) { $e = $x.Off + $x.Hdr + 8 + 8 * $i; PutU64 $a $e ([uint64]([long](U64 $a $e) + $script:delta)) }
      "  patched co64: $n chunks"
    }
  }
}
$script:delta = $delta
Patch $newMoov 8 $newMoov.Length

$fs = [IO.File]::Create($Out)
try {
  foreach ($x in $pre) { $fs.Write($b, [int]$x.Off, [int]$x.Size) }
  $fs.Write($newMoov, 0, $newMoov.Length)
  foreach ($x in $post) { $fs.Write($b, [int]$x.Off, [int]$x.Size) }
} finally { $fs.Close() }
"Wrote $Out ($((Get-Item $Out).Length) bytes)"
