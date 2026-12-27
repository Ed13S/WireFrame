# WireFrame

A free circuit editor for students. Draw a schematic the way KiCad does, then switch to **Build** and see the same circuit on a breadboard like Tinkercad. Press **Play** to simulate it.

- Schematic and breadboard views stay in sync
- Live simulator: LEDs glow, meters read, switches and buttons work, AC sources, microcontroller sketches with a Serial Monitor
- Thousands of parts (built in plus the KiCad symbol libraries), and a part creator, including parts built from other parts
- Footprints: browse about 12,000 KiCad footprints
- **3D view:** turn the breadboard around, place parts and run wires in 3D
- **PCB view:** lay out a board, route it by hand or automatically, check it, and export Gerber, drill and KiCad board files
- **Analysis:** AC sweep (Bode plot) and tolerance (Monte Carlo) runs
- **More than 40 guided lessons**, from Start to Advanced
- Multiple sheets, assembly variants, and parts lists with supplier links and JLCPCB export
- **Version history:** save snapshots and compare changes
- **Share:** copy a share link or start a live shared circuit
- Part ratings with live overload warnings
- Export the whole sheet as PDF
- Optional AI helper that can make parts and whole circuits
- Import and export KiCad files, netlists, SPICE, parts lists, PNG/SVG and 3D models (GLB, OBJ, STL)
- **Apps** for Apple Silicon Macs, Intel Macs and Windows, from the File menu
- **Clean up** tidies a messy circuit in one click
- **3D view** you can play with: click switches, watch motors spin (add a fan), and load your own STEP, STL or OBJ part models
- **Projects** screen for all your schematics and boards, with optional Google sign-in to keep them in your own Google Drive
- **Report** button to tell us about a problem, with a screenshot
- Free. No ads, no account or API key needed to use it

## Get it

**In the browser (easiest):** open the [WireFrame website](https://ed13s.github.io/WireFrame/). In Chrome or Edge you can install it as an app from the address bar, and it then works offline.

**Mac app:** [download WireFrame for Mac](https://github.com/Ed13S/WireFrame/releases/latest/download/WireFrame.dmg), open it and drag WireFrame into Applications, then run `xattr -cr /Applications/WireFrame.app` in Terminal once (the app is not signed by Apple) and open it.

## Your files
Save sheets as **`.wire`** files (File → Save). They carry everything: the schematic, the breadboard layout, the title block and any parts you made. Open them on any computer, or in the Mac app, with File → Open or by dragging the file onto the page.

## Learn it
Start with **Lessons** (guided, step-by-step) in the app. Press `Ctrl/Cmd+F1` for the keyboard shortcuts.

## Import from MakeSpec

[MakeSpec](https://github.com/Ed13S/MakeSpec) turns a project idea into a build spec that includes a wiring diagram. Its **Open in WireFrame** button sends that circuit here as a new project (nothing you have open is overwritten). Parts are matched to the library by name (resistors, LEDs, ESP32 DevKit, ...), pins by number, name or common alias, and anything unknown becomes a generic box with the pins MakeSpec listed. Pins MakeSpec left unconnected are marked no-connect.

You can also use MakeSpec's **Copy for WireFrame** button and paste into the AI Assistant.

<!-- more-tools:start -->
## More free tools

Everything below runs in your browser with nothing to install. My main site is <https://ed13s.github.io/>.

| Tool | What it does |
|---|---|
| [MakeSpec](https://ed13s.github.io/MakeSpec/) | Turn a project idea into a build plan, 3D model, circuit and code |
| [WireFrame](https://ed13s.github.io/WireFrame/) | Circuit editor with a breadboard view and simulator |
| [ONYX](https://ed13s.github.io/ONYX/) | Study vault with notes, equations, mind maps and an AI tutor |
| [CAS-OS](https://ed13s.github.io/cas-os/) | TI-Nspire-style calculator in the browser |
| [Parts Generator](https://ed13s.github.io/Parts-Generator/) | Make Fritzing and KiCad parts from a description |
| [Part Doctor](https://ed13s.github.io/doc/) | Check and repair Fritzing parts |
| [Enclosure Generator](https://ed13s.github.io/Enclosure-Generator/) | AI-made 3D-printable cases |
| [Exam Timer](https://ed13s.github.io/Exam-Timer/) | Reading and writing time countdown |
| [Part Finder](https://ed13s.github.io/Part-Finder/) | Find and price the parts for your build |
<!-- more-tools:end -->

## Suggestions and licence
WireFrame is free to use on its website (and in the Mac app), but it is **not open source**: you may not copy, download, modify, host or reuse it. Suggestions are welcome as issues or pull requests, and only the owner merges them; see `LICENSE` and `CONTRIBUTING.md`. KiCad libraries: see `lib/LICENSE-KiCad-libraries.md`. Other credits: `THIRD_PARTY.md`.
