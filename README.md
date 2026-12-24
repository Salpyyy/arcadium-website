# Arcadium mājaslapa (arcadium.lv)

Statiska 4 lapu mājaslapa Arcadium – arkādes un spēļu kultūras vietai Ventspilī. Tīrs HTML, CSS un JavaScript: nav būvēšanas soļa, servera vai datubāzes.

Statuss lapā: **"1. posms: pasākumi · zāle top"**.

## Faili

| Fails | Saturs |
|---|---|
| `index.html` | Sākums: virsraksts, nākamā pasākuma bloks, "Ceļš līdz zālei" (LV1–LV4), saites |
| `pasakumi.html` | Arcadium Retro vakars (vieta un datums vēl tiks paziņoti), pieteikšanās forma ar interešu aptauju, pasākumu formāti |
| `piedavajums.html` | Plānotais piedāvājums ar filtru (izklaide, tehnika, pasākumi) |
| `par-mums.html` | Stāsts, misija/vīzija/vērtības, "kā vari palīdzēt", galerija (vietturi), komanda |
| `styles.css` | Visi stili, zīmola krāsas `:root` blokā |
| `main.js` | Izvēlne, filtrs, cilnes, forma, pikseļu avatāri |
| `crt.js` | Arkādes ekrāni (canvas "attract mode") sākumlapā un lapu galvenēs |
| `aero.html`, `aero.css` | Prototips: tehnikas blogs Frutiger Aero / Windows XP stilā. Nav izvēlnē, `noindex` |
| `404.html` | "Game over" lapa neeksistējošām adresēm |
| `robots.txt`, `sitemap.xml` | Meklētājiem; `aero.html` izslēgts |
| `assets/` | Logo, fona attēli, favicon |

Galvene, kājene un kontakti atkārtojas visos 4 HTML failos – mainot tos, jāmaina visur.

## Zīmols

- Krāsas: akcents `#4ecca3`, fons `#0b1a26` / `#0d1f2d`, teksts `#e8f4f1`, "monētas" dzeltena `#ffcf5a` (tikai akcentiem)
- Fonti (Google Fonts): Space Mono (virsraksti), Montserrat (teksts), Oxanium (etiķetes un slīdlenta; atbalsta visus latviešu burtus)

## Lokāli apskatīt

```bash
python3 -m http.server 8000
# atver http://localhost:8000
```

## Publicēšana

**Tiešsaistē:** https://www.arcadium.lv (Netlify projekts `arcadium-lv`; arcadium.lv pāradresē uz www). DNS pie NIC.lv: `A @ 75.2.60.5`, `CNAME www arcadium-lv.netlify.app.`


- **GitHub Pages:** Settings → Pages → Deploy from branch `main`, mape `/ (root)`. Lai lietotu arcadium.lv, pievieno pielāgoto domēnu un domēna DNS iestatījumos norādi GitHub Pages ierakstus.
- **Netlify:** Add new site → Import from Git → šī repozitorija. Build command tukšs, publish directory `/`.
- **Reģistratora hostings:** augšupielādē visu (izņemot `README.md`) mapē `public_html/`.

## Pirms publicēšanas arcadium.lv

1. ~~Pieteikšanās forma~~ **Gatavs:** Netlify Forms (forma `pieteikums`). Pieteikumi redzami Netlify → arcadium-lv → Forms, katrs tiek nosūtīts uz info@arcadium.lv (ImprovMX pārsūta uz Endija un Jāņa e-pastiem).
2. **Pasākuma datums, telpa un ieeja** (`index.html`, `pasakumi.html`) – pašlaik "drīzumā".
3. **Foto:** `par-mums.html` galerijā nomainīt vietturus (`<figure class="ph">`) pret īstiem foto ar `alt` tekstu.
4. Sociālo tīklu saites, kad būs profili.
5. Pārbaudīt, vai info@, endijs@ un janis@arcadium.lv pastkastes eksistē.

## Izmaiņas

- **2026-12-24:** SEO: fonti no savas vietnes (`assets/fonts/`), strukturētie dati (WebSite, Organization, BreadcrumbList), jauni virsraksti un apraksti, ikonas, Search Console fails.
- **2026-12-20:** Netlify Forms pieteikumi uz info@, CRT sākumekrāns, kompaktākas lapu galvas, kļūdas pie katra formas lauka, noskaņas foto paraksts, "Ko mēs meklējam" ar e-pasta saitēm, Aero bloga prototips XP stilā, pieejamības un teksta labojumi, vieglāki attēli.
- **2026-12-19:** pievienots GitHub. Novecojušās norādes "novembris 2026" nomainītas uz "datums drīzumā"; izņemts neizmantotais `mascot.png` un priekšskatījuma meta tags.
- **2026-11-01:** v1.1, 5 lapu versija.
