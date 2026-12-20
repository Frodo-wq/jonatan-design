# Jonatan A Designs — portfolio

Statisk portfolio (HTML/CSS/JS, inget byggsteg, inga beroenden) för 3D-artisten
Jonatan Alexandersson: produktvisualisering och filmiska produktanimationer.

## Arbetsregler (gäller alltid)

- **Kommunicera på svenska** med Jonatan. **All synlig text på hemsidan är på engelska.**
- **Publicera aldrig något online**: ingen GitHub Pages, ingen hosting, inga artifacts. Repot är **privat** och ska förbli det.
- **Original­filer rörs aldrig**: renderingar (PNG) och videor ändras inte. Optimerade kopior skapas bredvid (se nedan).
- **Hitta inte på** projekttexter, programlistor, kontaktuppgifter eller bilder. Saknas något: lämna en platshållare.
- **Använd bara Jonatans egna renderingar och animationer.**
- Den här sessionen/repot gäller **bara hemsidan**. Blender-projekt (på Google Drive) hanteras på annat håll och ska inte röras härifrån.
- Ändra inte design eller andra sidor än den som efterfrågas. Fråga hellre än att gissa när en instruktion är avklippt.

## Förhandsvisning

```powershell
pwsh -File tools/serve.ps1      # http://localhost:8080/  (eller http://127.0.0.1:8080/)
```

- Öppna i **Chrome eller Edge**. VS Codes inbyggda förhandsvisning kan inte spela H.264/MP4.
- Mac/Linux: `python3 -m http.server 8080` i repo-roten fungerar också.
- Sidorna fungerar även direkt från disk, men videospolning är bäst via servern.

## Struktur

| Fil | Innehåll |
| --- | --- |
| `index.html` | Startsida: sticky hero-video, Selected Work (4 kort/rad), showcase med stora bilder/filmer |
| `project.html?p=<slug>` | Projektsida, byggs från `sections` i `js/projects.js` |
| `showreel.html` | Färdiga produktanimationer (`SITE.showreel`) |
| `info.html` | Info & Contact: porträtt, presentation, Software & Tools, kontakt |
| `js/projects.js` | **All data**: `SITE` (hero, showcase, showreel, kontakt, tools) och `PROJECTS` |
| `js/main.js` | Rendering, scrollanimationer, videologik |
| `css/style.css` | All styling |
| `tools/serve.ps1` | Lokal server (loopback, Range-stöd för video) |
| `tools/mp4-video-only.ps1` | Förlustfri MP4-remux: tar bort ljudspåret och lägger `moov` först |

Projektsidornas sektionstyper (`full`, `pair`, `clips`, `title`, `info`, `breakdowns`, `video`)
finns dokumenterade i en kommentar överst i `PROJECTS` i `js/projects.js`. Tom `src: ""` ger en ljusgrå platshållare.

### Media

- `public/projects/<slug>/images/*.png`: **original­renderingar, finns bara lokalt** (gitignorerade, upp till 66 MB styck).
- `public/projects/<slug>/images/web/*.webp`: WebP-kopior som sajten använder (`SITE.useWebp: true` byter `.png` → `web/<namn>.webp` automatiskt).
  Skapade med Googles `cwebp` 1.5.0: `-q 92 -m 6 -sharp_yuv -metadata icc`, full upplösning.
- `public/projects/<slug>/videos/`: originalvideor (H.264 + ev. AAC).
- `public/projects/<slug>/videos/web/*_loop.mp4`: kopior **utan ljudspår** för ljudlösa autoplay-loopar.
- `public/projects/<slug>/videos/clips/`: förberett för korta Blender-klipp (tomt än så länge).
- `public/showreel/`, `public/branding/`: tomma än så länge (porträtt förväntas som `public/branding/portrait.webp`).

## Designbeslut

- Inspiration: davidldesigns.com och futuredeluxe.com, men **egen identitet**. Känsla: exklusiv CGI-studio, filmisk, minimalistisk; renderingarna står i centrum.
- **Vit bakgrund, svart typografi.** Brödtext: Helvetica Neue/Arial. Ordbild: `--display` = Bahnschrift (inbyggt i Windows), versaler, bred spärrning.
- **Meny**: tunn (56 px), vit, fast vid scroll. Work, Showreel, Info & Contact till vänster, **JONATAN A DESIGNS** centrerat, Instagram/LinkedIn/mejl till höger. Mobil: "Menu"-knapp.
- **Startsidans hero**: kant till kant direkt under menyn, autoplay/muted/loop/playsinline, sticky; nästa sektion glider upp över den (videon zoomar in lätt och dimmas, krymper aldrig, så inga vita kanter). Diskret animerad nedåtpil.
- **Selected Work**: fyra stora kort bredvid varandra (Adidas-inspirerat), 6 px mellanrum, namn diskret under. Hover: lätt zoom + projektets animation spelas. Inga priser eller köpknappar.
- **Projektsidor**: animation i full bredd högst upp i originalproportioner (16:9) → två renderingar bredvid varandra → titel/Discipline/Software → närbilder → info (bild vänster, text + Software & Tools höger) → wireframe/breakdowns (visas bara när material finns) → produktfilm med rund play-knapp och ljud → föregående/nästa projekt.
- **Skarpa hörn** överallt (bilder, kort, programetiketter). Undantag: play-knappen får vara rund.
- Små mellanrum (6 px) mellan renderingar, mjuka reveal-animationer, inga skuggor eller dekorativa element. `prefers-reduced-motion` respekteras.
- **Footer**: vit, ikoner överst och **JONATAN A DESIGNS** i stor ordbild över hela bredden.
- Instagram/LinkedIn är tomma: ikonerna visas tonade och är inte klickbara tills länkar finns i `SITE.contact`.

## Kända tekniska lärdomar

- **Ljudlösa autoplay-videor med ljudspår kan frysa** efter några bildrutor i webbläsare utan aktiv ljudenhet. Använd en kopia utan ljudspår (`tools/mp4-video-only.ps1`) för loopar; behåll originalet med ljud för play-knappsfilmen. Gjort för kamerans hero (`camera/videos/web/0001-1152_loop.mp4`).
- Den gamla HttpListener-servern svarade bara på `localhost` (400 på 127.0.0.1); `tools/serve.ps1` lyssnar på båda.
- Skolans dator kan blockera nedladdningar och headless Edge; headless **Chrome** fungerar för skärmdumpstester.

## Status (2026-12-20)

- Klart: startsida, Showreel, Info & Contact, fyra projektsidor (Headphones, Fujifilm X100F, Shoes, Eyewear), WebP-kopior av alla PNG:er.
- Fujifilm X100F (`camera`) har riktig projekttext och programlista; de andra projekten har tomma `text: []` och `tools: []`.

## Nästa steg

1. Projektbeskrivningar och Software & Tools för Headphones, Shoes och Eyewear (skrivs av Jonatan, hittas inte på).
2. Instagram- och LinkedIn-länkar i `SITE.contact`.
3. Porträtt till Info-sidan (`public/branding/portrait.webp`).
4. Nya filmiska Blender-klipp per projekt i `videos/clips/` → koppla in via `clips`-sektioner.
5. Färdiga produktfilmer med ljud för Headphones, Shoes och Eyewear (nu används animationer utan ljudspår).
6. Samma ljudspårsproblem finns kvar på: kamerakortets hover-förhandsvisning (startsidan), wireframe-filmen i startsidans showcase, samt kamera- och wireframe-filmerna på Showreel. Åtgärda med `_loop`-kopior om Jonatan vill.
7. Ev. samlad showreel-film i `public/showreel/`, och wireframe/breakdown-material.
8. Ev. officiella programlogotyper (`public/branding/tools/`, fältet `logo` i `SITE.tools`).
