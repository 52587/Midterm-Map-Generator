# Procedural Map Generator

A browser-based tool that generates top-down sci-fi style dungeon maps. Each generation creates a new layout with a start room, connected rooms/hallways, doors, and an objective room.

## Play Online

Live demo: **(add your GitHub Pages URL here after publishing)**

Example format: `https://YOUR_USERNAME.github.io/YOUR_REPO_NAME/`

## What This Tool Generates

This tool generates playable-looking mission maps made of:

- A **Core (Start)** room
- Additional **Rooms**
- Connecting **Hallways**
- **Doors** between connected spaces
- One **Objective** room at the far end of generation

Every click of **Generate Map** creates a different map layout.

## How To Run Locally

### Option A (quickest)
1. Download or clone this repository.
2. Open `index.html` in a web browser.
3. Use the controls on the left and click **Generate Map**.

### Option B (recommended for class demo)
1. Open the folder in VS Code.
2. Start a local web server (for example, Live Server extension).
3. Open the served page.
4. Use **Export as PNG** to save output examples.

## Controls / Parameters

The generator exposes 3 meaningful parameters:

1. **Room Count** (`5` to `50`)
   - Higher values attempt to place more rooms.
   - Lower values produce shorter, simpler maps.

2. **Hallway Chance** (`0%` to `100%`)
   - Higher values create more long corridor segments.
   - Lower values create denser room-to-room layouts.

3. **Theme (Visual)**
   - `Military Outpost`
   - `Research Lab`
   - `Ruined Bunker`
   - Changes the color palette and overall visual style.

## Example Outputs

This repo includes generated examples in `screenshots/`.

- Required example set included:
   - `screenshots/example_01_military_r8_h10.png`
   - `screenshots/example_02_military_r12_h50.png`
   - `screenshots/example_03_military_r16_h90.png`
   - ...
   - `screenshots/example_20_ruins_r32_h70.png`

These 20 examples were captured with different combinations of:
- room count
- hallway chance
- theme

Additional manual exports are also present as `screenshots/map_*.png`.

## External Usage / Playtesting Evidence

External feedback has been documented in `PLAYTEST_EVIDENCE.md`.

Summary of recorded tester session:

- **Tester:** H.D.
- **Date:** Feb 10, 2026
- **Time spent:** 5 minutes
- **What they tried:** Switched through all themes and adjusted Room Count + Hallway Chance.
- **What worked well:** Interface felt intuitive and easy to use.
- **Issue noticed:** Objective color in the legend does not currently update per theme.
- **Suggestions:** Improve legend color sync, and clarify hallway purpose in relation to doors.

This submission uses notes-based external feedback documentation in `PLAYTEST_EVIDENCE.md`.
If you later add an image proof, place it in `screenshots/` and record the filename there.

## Known Limitations

- Generation can stop early if many placement attempts fail in crowded maps.
- Layouts are not guaranteed to be gameplay-balanced (difficulty/path length can vary).
- Theme only changes visuals; it does not change generation rules.
- No enemy, loot, or mission logic is generated—this is a layout generator only.

## Public Access Publishing (GitHub Pages)

1. Push this project to a public GitHub repository.
2. Open **Repository Settings → Pages**.
3. Under **Build and deployment**, choose:
   - Source: **Deploy from a branch**
   - Branch: **main** (root)
4. Save and wait for deployment.
5. Copy the generated URL into the **Play Online** section above.

Current status: **pending repository publish + Pages URL**.

## Project Files

- `index.html` - UI and control panel
- `script.js` - generation and rendering logic
- `style.css` - styling
- `screenshots/` - output examples and playtest evidence