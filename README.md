# JIMMY OPS — Stream Platformer

Een kant-en-klaar HTML5-platformer gebouwd rond Jimmy's stream: military/Tarkov-vibes, commander Jimmy, NPC-soldaten, monsters, granaten, mijnen veld en een tank-boss.

## 🎮 Spelen

1. Open `jimmy-ops.html` in een browser (dubbelklik).
2. Druk op **SPATIE** of **ENTER** om te starten.

## ⌨️ Besturing

| Toets | Actie |
|---|---|
| **WASD / Pijltjes** | Bewegen |
| **Spatie / W / ↑** | Springen |
| **Muis / K** | Schieten (richt met muis) |
| **G** | Granaat gooien (parabool, richting muis) |
| **E** (1,4s vasthouden) | Mijn ontmantelen (+200 pt) |
| **R** | Herladen |

## 🪖 Jimmy's look

Jimmy is een Tarkov-achtige operator: helm met NVG-mount, headset met mic-boom, plate carrier met pouches, rugzak en geweer — met zijn vrije gezicht: **baard en bril**. De sprite staat in `drawJimmy()` bovenaan het script (kleuren: huid `#c9a27a`, baard `#3a2d22`, glans in de bril `#7aa8cf`). Op het menu staat hij als grote preview.

## 🗺 Levels

| Level | Naam | Bijzonders |
|---|---|---|
| 1 | Operatie: Perimeter | Intro: soldaten + 1 monster, eerste tank |
| 2 | Operatie: Mijnenveld | 14 mijnen, smalle platforms |
| 3 | Operatie: Tankconvoy | Zwaarste: 11 mijnen, 7 enemies, tank met 3 HP |

**Level-doel:** tank uitschakelen (3 granaat- of 3 kogel-treffers) → naar de **EXTRACTIE**-markering rechts → zone rein.

## 🎁 Pickups (per level: 3 stuks)

- **Medkit** (groen, `+`): +30 HP
- **Munitie** (geel, `A`): ammo-vol
- **Granaat** (blauw, `G`): +1 granaat (max 6)

## ⚡ Stream-events (toets 1 / 2 / 3)

Voor Stream Deck of chat-moderators, cooldown 4 sec:

| Toets | Event | Effect |
|---|---|---|
| **1** | `!mine` | Spawn een mijn 280px vóór Jimmy |
| **2** | `!nuke` | Granatenregen op de dichtstbijzijnde enemy |
| **3** | `!heal` | +30 HP voor Jimmy |

## 🏆 Highscores & NEW GAME+

- **Top 5 scores** worden bewaard in de browser (localStorage) en staan in het menu.
- Na **MISSIE VOLTOOID**: druk op spatie voor **NEW GAME+** — vijanden +1 HP, tank +1 HP en sneller schieten, Jimmy's schade blijft hetzelfde. Score telt mee over cycli heen.

## 🖥 Stream-setup (OBS)

1. **Bron → Browser** → pad naar `jimmy-ops.html` (1280×720, perfect voor OBS)
2. of: speelscherm捕获 via display-capture + game in fullscreen (F11)
3. Chat-interactie: noem in OBS-toolbar "Jimmy Ops" — viewers zien de HUD (HP, ammo, score, level)

## 🧪 Testen

```
node smoke_test.js
```
Headless test: menu → start → run/spring/schiet → pickup → !nuke → win → NEW GAME+ → val-test → highscore.

## 🎨 Aanpassen

Alle tuning zit bovenin `jimmy-ops.html`:
- `LEVELS` array → platforms, mijnen, pickups, enemies, tank-positie per level
- `GRAV`, `MOVE`, `JUMP` → physics-feel
- `drawSoldier` / `drawMonster` / `drawTank` → visuals
- Teksten in `render()` → menu/scherm-teksten

## 💡 Ideën voor uitbreiding (later)

- Jimmy's gezichts-tint op de sprite (helm + camo al klaar)
- Echte Twitch-chat-koppeling: !mine/!nuke/!heal via chat-event-bron i.p.v. toetsen
- Geluid: WebAudio al klaar (shot/boom/hit/jump/pickup/clear/defuse/reload/event), alleen nuances toevoegen
- Multiplayer-coop of endless survival-mode