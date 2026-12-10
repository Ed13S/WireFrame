# WireFrame

A free circuit editor for students. Draw a schematic the way KiCad does, then switch to **Build** and see the same circuit on a breadboard like Tinkercad. Press **Play** to simulate it.

- Schematic and breadboard views stay in sync
- Live simulator: LEDs glow, meters read, switches and buttons work, AC sources, microcontroller sketches with a Serial Monitor
- Thousands of parts (built in plus the KiCad symbol libraries), and a part creator, including parts built from other parts
- Footprints: browse about 12,000 KiCad footprints
- Optional AI helper that can make parts and whole circuits
- Import and export KiCad files, netlists, SPICE, parts lists, PNG/SVG and 3D models (GLB, OBJ, STL)
- Free. No account, no ads, no API key needed to use it

## Get it

**In the browser (easiest):** open the [WireFrame website](https://ed13s.github.io/WireFrame/). In Chrome or Edge you can install it as an app from the address bar, and it then works offline.

**Mac app:** download **WireFrame.dmg** (File menu → *Download Mac app*, or from this repo), open it and drag WireFrame into Applications, then run `xattr -cr /Applications/WireFrame.app` in Terminal (removes the "Apple could not verify…" quarantine flag) and open it. If you prefer, open it and then go to System Settings → Privacy & Security → scroll down → **Open Anyway**. Step by step with pictures-in-words is in [GUIDE.md](GUIDE.md).

## Your files
Save sheets as **`.wire`** files (File → Save). They carry everything: the schematic, the breadboard layout, the title block and any parts you made. Open them on any computer, or in the Mac app, with File → Open or by dragging the file onto the page.

## Learn it
Start with **Lessons** (guided, step-by-step) in the app, then read [GUIDE.md](GUIDE.md). Press `Ctrl/Cmd+F1` in the app for the keyboard shortcuts.

## Import from MakeSpec

[MakeSpec](https://github.com/Ed13S/MakeSpec) turns a project idea into a build spec that includes a wiring diagram. Its **Open in WireFrame** button sends that circuit here as a new project (nothing you have open is overwritten). Parts are matched to the library by name (resistors, LEDs, ESP32 DevKit, ...), pins by number, name or common alias, and anything unknown becomes a generic box with the pins MakeSpec listed. Pins MakeSpec left unconnected are marked no-connect.

You can also paste the circuit JSON from MakeSpec's **Copy for WireFrame** button into AI Assistant > Make a circuit > reply box. The format is `{ "format": "makespec-circuit", "version": 1, components, connections }`; see `makespec.js`.

<!-- more-tools:start -->
## More free tools

Everything below runs in your browser with nothing to install. My main site is <https://ed13s.github.io/>.

| Tool | What it does |
|---|---|
| [MakeSpec](https://ed13s.github.io/MakeSpec/) | Turn a project idea into a build plan, 3D model, circuit and code |
| [WireFrame](https://ed13s.github.io/WireFrame/) | Circuit editor with a breadboard view and simulator |
| [ONYX](https://ed13s.github.io/ONYX/) | Study vault with notes, equations, mind maps and an AI tutor |
| [Monash Prep Course](https://ed13s.github.io/Course/) | Free maths and physics course for first-year engineering and CS |
| [Study Guide](https://ed13s.github.io/WB/) | Interactive Systems Engineering and Physics 3&4 revision (needs the access phrase) |
| [MathQuest](https://ed13s.github.io/RS/) | 30-module maths catch-up course |
| [Circular Functions Course](https://ed13s.github.io/page/) | Methods revision on circular functions |
| [CAS-OS](https://ed13s.github.io/cas-os/) | TI-Nspire-style calculator in the browser |
| [Nspire Web CAS](https://ed13s.github.io/nspire-web/) | Notes and CAS console with .tns files |
| [Parts Generator](https://ed13s.github.io/Parts-Generator/) | Make Fritzing and KiCad parts from a description |
| [Part Doctor](https://ed13s.github.io/doc/) | Check and repair Fritzing parts |
| [Enclosure Generator](https://ed13s.github.io/Enclosure-Generator/) | AI-made 3D-printable cases |
| [Exam Timer](https://ed13s.github.io/Exam-Timer/) | Reading and writing time countdown |
| [Invoice Generator](https://ed13s.github.io/INV/) | Build invoices from items and saved clients |
| [Invoice Creator](https://ed13s.github.io/invoice/) | Turn trip messages into invoice lines |
| [Temp Mail](https://ed13s.github.io/tempmail/) | Disposable email inbox |
<!-- more-tools:end -->

## Suggestions and licence
WireFrame is free to use on its website (and in the Mac app), but it is **not open source**: you may not copy, download, modify, host or reuse it. Suggestions are welcome as issues or pull requests, and only the owner merges them; see `LICENSE` and `CONTRIBUTING.md`. KiCad libraries: see `lib/LICENSE-KiCad-libraries.md`. Other credits: `THIRD_PARTY.md`.
