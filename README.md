# Bike Around Gwanghwamun — on GIWA

A free-ride 3D bicycle game in Seoul. Ride from Sejong-daero past Admiral Yi Sun-sin and King Sejong, through Gwanghwamun Gate, and around Gyeongbokgung under the giwa roof tiles. Collect all 6 landmark stamps, then optionally record your ride on the GIWA Sepolia testnet.

## Play

Open `index.html` from a web server (GitHub Pages works). ES modules + Three.js CDN require http(s), not `file://`.

```sh
python3 -m http.server 8000
# http://localhost:8000
```

## Controls

| Action | Desktop | Mobile |
| --- | --- | --- |
| Pedal | W / ↑ | PEDAL button (hold) |
| Brake / reverse | S / ↓ | BRAKE button (hold) |
| Steer & lean | A · D / ← · → | ◀ ▶ buttons |
| Hop curb | Space | JUMP button |
| Bell (people hop aside, pigeons scatter) | B | 🔔 Bell |
| Camera (rider view / chase cam) | C | 📷 Camera |

## Route & stamps

Yi Sun-sin → King Sejong → Haetae → Gwanghwamun Gate (ride through the center arch) → Geunjeongjeon → Gyeonghoeru pond. Free ride anywhere in the bounded map; buildings, walls, statues, trees and gate pillars are solid.

## GIWA recording (optional)

Connect a wallet, switch/add GIWA Sepolia (chain ID 91342), and record your ride as a 0 ETH self-transaction with stamps/time/distance in the data field. Testnet only — not real money. Never enter a seed phrase or private key anywhere. The game is fully playable without a wallet.

## Tech

Single-file Three.js (CDN) scene: procedural canvas textures (giwa tiles, dancheong, windows, stone, flags), low-poly palace/gate/statues, pedestrians, pigeons, traffic, WebAudio bell/wind/birds/plucks, auto quality scaling for low-end devices.

## Real photos + Google 3D

Landmark facades, giwa roof tiles, dancheong, palace stone, asphalt, gravel,
building facades and the Bukaksan backdrop use real Wikimedia Commons photos
(CC0 / CC BY / CC BY-SA, license-checked per file — see `CREDITS.md`, files in
`photos/`). Sun shadows, ACES tone mapping, a reflective pond and a 📸 Photo
mode add realism.

**🚲 RIDE REAL SEOUL (Google 3D)** is the main mode: you ride a bike at
street level *inside* Google Photorealistic 3D Tiles (via CesiumJS) along the
real Sejong-daero → Gwanghwamun → Gyeongbokgung route, collecting the same 6
GPS landmark stamps. W/AUTO pedal, S brake, A/D steer, Space hop, B bell;
touch buttons work too. It uses a built-in site-restricted Map Tiles API key
(daily quota capped; first 1,000 root requests/month free), or your own key
via ⚙ Key (stored only in your browser's localStorage, sent only to Google).
Imagery © Google. No Google imagery is bundled or scraped. 🎨 Cartoon mode is
the light Three.js version.
