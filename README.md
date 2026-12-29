# Decron EL AB – webbplats

Responsiv webbplats för Decron EL AB i Vällingby. En modern framsida med tjänster, om oss, kontakt och fungerande offertformulär.

## Portainer – via GitHub Container Registry
1. GitHub Actions bygger automatiskt Docker-imagen `ghcr.io/ollelutten/decron-el-ab:latest` efter push till `main`. Kontrollera fliken **Actions**. Om GHCR-paketet är privat behöver Portainer vara inloggat mot GHCR via **Registries** med läsbehörighet, eller gör paketet publikt.
2. Portainer → **Stacks** → **Add stack** → **Repository**.
3. Repository URL: `https://github.com/OlleLutten/decron-el-ab`. Compose path: `stack.portainer.yml`. Eftersom repot är privat kan Git-inloggning behövas.
4. Deploy. Öppna `http://DIN_SERVER_IP:3088`.
5. Konfigurera domän och HTTPS via reverse proxy före offentlig lansering.

## Alternativ: bygg lokalt
```bash
git clone https://github.com/OlleLutten/decron-el-ab.git
cd decron-el-ab
docker compose up -d --build
```
Denna metod använder `compose.yaml` och bygger bilden lokalt.

## Offertformuläret
Förfrågningar sparas i beständig Docker-volym `decron_data` i filen `/data/offerter.jsonl`. **Det skickas INGA e-postaviseringar i denna version.** Lägg upp en rutin för att hämta inkomna offerter, exempelvis från Portainer → Container → Console → `cat /data/offerter.jsonl`. Filen innehåller personuppgifter; skydda behörigheterna och skapa rutiner för gallring, backup och radering. Exponera inte filen på webben.

## Innehåll och anpassning
- `public/index.html`: text och HTML
- `public/styles.css`: utseende och bildlänkar
- `public/script.js`: meny, formulär
- `server/index.js`: formulär-API och statiska filer
- `stack.portainer.yml`: för Portainer, GHCR-image
- `compose.yaml`: lokal Docker-build

## Innan publicering
- Bekräfta tjänsteutbud och kontaktuppgifter med företaget.
- Byt exempelbilder från Unsplash till godkända egna bilder med rätt användningsrätt.
- Godkänn en fullständig integritetspolicy samt gallrings- och raderingsrutiner.
- Implementera e-postavisering eller säkerställ att offerterna hämtas regelbundet.
- Sätt upp HTTPS och kontrollera eventuella krav på elinstallationsföretagsregistrering innan sådana påståenden publiceras.

Offentlig företagsinformation som har kontrollerats: Decron EL AB, org.nr 559358-9053, Sorterargatan 14, 162 50 Vällingby, registrerat 2022 och verksamt inom elinstallationer, service och el-/reglerteknik. Telefon 08-84 40 55 förekommer i katalogerna Syna och Eniro men bör bekräftas.
