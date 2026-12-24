# WireFrame user guide

## 1. Hosting it (pick either)

### GitHub Pages (free)
1. On GitHub create a new repository, e.g. `WireFrame` (public). Don't reuse `Ed13S/page` or `Ed13S/Course` unless you want it inside them.
2. Upload everything inside the `schematic` folder (`index.html`, `*.js`, `style.css`, `lib/`, etc. must be at the repo's top level). Easiest: on the repo page choose **Add file → Upload files** and drag the contents in, or use git:
   `git init && git add . && git commit -m "WireFrame" && git branch -M main && git remote add origin https://github.com/Ed13S/WireFrame.git && git push -u origin main`
3. **Settings → Pages → Build and deployment**: Source "Deploy from a branch", Branch `main`, folder `/ (root)`, Save.
4. After a minute it's live at `https://ed13s.github.io/WireFrame/`. Give students that link.

### Render (free static site)
1. Push the same repo to GitHub.
2. Render dashboard → **New → Static Site** → pick the repo.
3. Build command: leave empty. Publish directory: `.` → Create. You get a `https://wireframe-xxxx.onrender.com` link.

Either works. GitHub Pages is simplest. Use Render only if you also want the AI proxy (below).

### Installing like an app
Open the live link in Chrome/Edge/Safari and use **Install app / Add to Dock / Add to Home Screen**. It then works offline.

### Mac app: step by step

**Option A: install from the browser (easiest, no download)**
1. Open your live WireFrame link in **Chrome** or **Edge** on the Mac.
2. Click the small install icon at the right end of the address bar, then **Install**. (In Safari 17+: **File → Add to Dock**.)
3. WireFrame now has its own window and Dock icon, and works offline.

**Option B: download the Mac app (.dmg) from GitHub**
1. Go to github.com/Ed13S/WireFrame and open the **Actions** tab.
2. Click **Build Mac app** in the left list, then **Run workflow → Run workflow** (green button). Wait about 3 to 5 minutes for the green tick.
3. Click the finished run, scroll to **Artifacts** at the bottom, and click **WireFrame-mac** to download a zip.
4. Double-click the zip to unzip it, then open the `.dmg` inside.
5. Drag **WireFrame** onto the **Applications** folder.
6. The app is unsigned, so macOS may block it. After dragging it into Applications, open Terminal and run `xattr -cr /Applications/WireFrame.app` (this removes the download quarantine flag that causes "Apple could not verify…"), then open WireFrame. Alternatively **right-click WireFrame in Applications, choose Open, then Open**. If macOS still blocks it: **System Settings → Privacy & Security → scroll down → Open Anyway**. You only do this once.

**Option C: run it from source**
1. Install Node.js from nodejs.org.
2. Open Terminal, go into the project's `electron` folder, run `npm install`, then `npm start`.
3. `npm run dist` builds the `.dmg` into `electron/dist`.

### If the Mac says "WireFrame is damaged and can't be opened"
The app is not signed with a paid Apple certificate, so macOS blocks the downloaded copy. It is not actually damaged. Drag it to Applications, then open Terminal and run:

`xattr -cr /Applications/WireFrame.app`

Then open it again (or right-click, Open, Open). Newer builds also carry a free ad-hoc signature, which helps on Apple Silicon.

If you see "Apple could not verify WireFrame is free of malware": open **System Settings, Privacy & Security**, scroll down to the message about WireFrame, click **Open Anyway** and enter your password. You only do this once. Removing the warning for good needs a paid Apple Developer ID.

### Does the Mac app update itself?
No. The Mac app is a snapshot made when you ran the build, so changing the repo does not change an installed copy. To update, run the **Build Mac app** workflow again and reinstall. The web version at your GitHub Pages address always updates when you push, so it is the easier one for students.

## 2. AI with your API key (the key never goes in the web page)
Get a key at **openrouter.ai/keys** (it starts with `sk-or-`). Never paste it into `config.js`, `index.html` or anything on GitHub.

**Students on the website: use a Render proxy (key stays on Render)**
1. Go to render.com, sign in with GitHub, then **New → Web Service** and pick the WireFrame repo.
2. Set **Root Directory** to `proxy`, **Build Command** to `npm install`, **Start Command** to `npm start`, and the free instance type.
3. Open **Environment** and add `OPENROUTER_API_KEY` = your key. Also add `ALLOWED_ORIGIN` = `https://ed13s.github.io` (your site address, no path). Optional: `MODEL` (default `anthropic/claude-sonnet-4.5`; any model OpenRouter lists works, including free ones).
4. Click **Create Web Service** and wait for it to say Live. Copy the URL at the top, e.g. `https://wireframe-ai.onrender.com`.
5. In the repo edit `config.js` so it reads `window.AI_PROXY_URL = "https://wireframe-ai.onrender.com/api/ai";` (your URL plus `/api/ai`) and commit.
6. After a minute reload WireFrame, open **AI Assistant**, and it works with no key box. The free Render plan sleeps when idle, so the first request after a break can take about 30 seconds. Each visitor is limited to 20 requests per 10 minutes.

**Just you, in the Mac app**
A Mac app opened from the Dock doesn't see keys set in Terminal, so start it from Terminal:
1. Open Terminal.
2. Run: `OPENROUTER_API_KEY=sk-or-your-key /Applications/WireFrame.app/Contents/MacOS/WireFrame` (use your real key).
3. AI Assistant now works inside that window. Closing Terminal closes the app, and you repeat the command next time.
4. Running from source, use `OPENROUTER_API_KEY=sk-or-your-key npm start` in the `electron` folder instead.

**No key at all:** AI Assistant always works by copy and paste. It writes a prompt, you paste it into any AI chat, then paste the reply back.

## 3. Using WireFrame
**Start:** click **Lessons** and pick one. A step-by-step coach darkens nothing but draws glowing rings and arrows on the real screen: which part to pick in the list, where to click on the sheet, which two pins to wire. It moves on by itself when you do each step, and has Skip, Show me this step and Exit. Wires are auto-routed around parts while you follow a lesson. **Check my work** compares your circuit with the answer.

**Place parts:** search or browse the left panel, click a part, click the sheet. Press `R` to rotate, `M` to mirror, `Del` to delete. **KiCad library** holds thousands more symbols. **+ New part** makes your own (pins and box, or advanced JSON); you can import `.kicad_sym` files too.

**Wire:** press `W`, click a pin, click where to bend, double-click or click another pin to finish. Pins touching or wires crossing a wire end connect. **Label** (`L`) joins nets by name without drawing wires; power symbols (GND, +5V, +9V…) join automatically.

**Move/edit:** drag parts (wires follow), drag a box to select several, Ctrl/Cmd+C/V/D copy, paste, duplicate, Ctrl/Cmd+Z undo. Click a part to edit its reference and value (e.g. `10k`, `100u`).

**View:** scroll or pinch to zoom, hold Space or middle/right mouse to pan, **Fit** to see everything.

**Simulate:** **Play** starts it. Click switches and buttons. Blue→red wire colours show voltage, moving dots show current, LEDs glow (and burn out with no resistor!), voltmeters and ammeters show readings. Edit while running and it updates. **Reset** restarts, **Stop** ends.

**Check:** finds unconnected pins and shorts.

**AI:** Make a circuit, Make a part, or Ask about this circuit.

**Save and share:** File menu → Save `.json` (reopen with Open or drag onto the page). Export PNG/SVG/PDF, **Copy diagram only** or **Copy diagram with info box**, Copy SVG, netlist. Fill in Title, Author, Date in Properties; exports carry a KiCad-style title block ending "©WireFrame EDA 2.1.3".

**Theme button (top right):** cycles dark (black and acid green), light (KiCad-style with light-blue symbols) and auto. The sheet is cream in dark mode.

**Keyboard shortcuts (KiCad style):** `A` add part, `W` wire, `L` label, `P` power symbol, `T` note, `R` rotate, `X`/`Y` mirror, `M` move, `G` drag, `C` copy, `Del` delete, `Esc` cancel, Ctrl/Cmd+Z undo, Ctrl/Cmd+C/V/D copy, paste, duplicate. File menu → **Keyboard shortcuts** shows the full list.

**Projects:** the folder button next to the logo keeps several circuits (new, open, rename, duplicate, delete). They are stored in your browser, so also use File → Save `.json` as a backup.

**Title block:** double-click the block at the bottom right of the sheet to edit title, company, date, revision and sheet. Exports carry it.

**PCB view:** the **PCB** tab turns your circuit into a through-hole circuit board. Parts are laid out for you; drag to move them (R turns one). Yellow dashed lines show connections still to route.
- **Route:** click a pad, click to bend the track (it keeps to 45° angles), then click a pad on the same net to finish. L swaps between the top (red) and bottom (blue) copper layer. While routing, V adds a via and swaps layer.
- **Auto-route** draws every track for you on both layers. **Width for amps…** works out how wide a track must be for a current.
- **Check (DRC)** looks for tracks too close together, short circuits, copper near the board edge, overlapping parts and unrouted connections.
- **Export Gerber (.zip)** saves the copper, solder mask, silkscreen outline, board outline and drill files a board maker needs. Silkscreen has part outlines and a pin-1 mark but no text yet.
Moving or turning a part deletes the tracks that were attached to it.

**Analysis tools (File menu):**
- **AC sweep (Bode plot):** needs an AC source. Pick the output, set the frequency range and press Run. You get gain and phase plotted against frequency, and the −3 dB cut-off point of a filter. You can download the numbers as a .csv.
- **Tolerance runs (Monte Carlo):** builds your circuit many times with resistor, capacitor and inductor values nudged within their tolerance (for example 5% for resistors). It shows how much the output moves, what share of runs stay inside limits you set, and which part matters most.
- **Version history:** save named snapshots, compare one with the circuit now (parts added or removed, values changed, connections changed) and restore an old one. Versions stay in your browser.
- **Copy share link:** copies a link that contains the whole circuit. Whoever opens it gets their own copy; their changes do not touch yours. Very large circuits make very long links.

**3D view:** the **3D** tab at the top sits next to Schematic and Build. Build stays the flat 2D breadboard; 3D shows the same circuit as a real 3D model, and edits in either view show up in the other. Drag to turn it, right-drag or Shift-drag to move, scroll or pinch to zoom, and use the Angled / Top / Front / Back buttons for quick views. You can place parts, move them, select wires and draw wires in 3D: drag from one hole to another. Wires arch over parts, so a wire can cross a row that has a part in it, and tilting the board lets you reach holes beside tall parts. The 3D export (GLB, OBJ, STL) uses the same model, so what you see is what you save.

**Build view (breadboard):** click **Build** at the top. Parts sit on a breadboard like Tinkercad. Pick a part on the left, click to place, drag from any hole to run a jumper wire, `R` rotates. Schematic and Build stay in step: edit either and the other updates. **Play** runs the simulation here too (LED glow, motors, meters). Arduino and ESP32 boards show their real pins and indicator LEDs (L, TX, RX, ON).

**Code and Serial (microcontrollers):** put an Arduino or ESP32 part on the sheet, open **Code & Serial** at the bottom, write a sketch (`pinMode`, `digitalWrite`, `digitalRead`, `analogWrite`, `analogRead`, `delay`, `tone`, `Serial.println`) and press Play. Output appears in the Serial Monitor. Not supported: Servo, Wire/I2C, WiFi and other libraries.

**3D export:** in Build view use File → Export 3D model as **GLB** (metres, for viewers and Blender), **OBJ** or **STL** (millimetres, import straight into Fusion 360, Tinkercad or a slicer).

**KiCad and other tools:** File → Import KiCad (`.kicad_sch`, `.kicad_sym`), Export KiCad schematic, netlist, SPICE and BOM. Note: the exports follow KiCad 8's format but have not been checked in every KiCad version, so open them once before relying on them.

**Moving a sheet between devices:** File → Save (`.wire`) makes WireFrame's own file (the sheet, Build layout, title block and your custom parts). Open it on another computer or in the Mac app with File → Open, or drag it onto the page. In the Mac app, double-clicking a `.wire` file opens it. Older `.json` saves still open.

**Footprints:** in a part's Info panel, **Browse library…** searches all ~12,000 KiCad footprints by name (e.g. `SOIC-16`, `0805`, `PinHeader 1x04`). The KiCad netlist (`.net`) and the BOM now include each part's footprint.

**Right-click menu:** bring to front, send to back, forward/backward, and in Build view **Tidy wires**.

**Bendable jumpers (Build view):** select a wire and drag the orange dots to bend it. A cross appears at a 90° corner and a dashed line at a straight 180°. Double-click a corner to remove it. Info panel buttons: Straight, Auto-route (goes around parts), Arc. New wires route around parts automatically.

**Errors and no-connects:** click an error in Check to jump to it. **Auto no-connect** (or Shift+Q) flags every unconnected pin for you.

**Your own parts:** + New part has an **Inside (simulation)** tab to build a part from other parts, and a footprint field. The AI sets a footprint on parts it makes; **Not sure? Ask AI** in the Info panel suggests one and explains the choice. The footprint decides the 3D body (DIP, TO-220, TO-92, pin header).

**AC source:** type the value as `12V 50Hz` (also `5V 1kHz`).

**Copy and paste between the app and the website:** Ctrl/Cmd+C copies circuits to the system clipboard, so Ctrl/Cmd+V works in another window or the other app (the browser may ask permission to read the clipboard).

**Copy to Word/Docs:** Copy diagram (only) and PNG/SVG exports have a transparent background so they take on the page colour.

## 4. Tips for class
Set a lesson, have students open a Lesson, predict the voltage, then press Play to check. Delete the LED resistor to see burnout. Students can save their `.json` and hand it in.

## 5. Known limits
Negative supply rails (e.g. -12 V) in Build view, and wire-current animation in Build view are untested. No Servo/I2C/WiFi sketch libraries. A simplified kids' mode is not built yet.


### Quick placing (schematic)
**Shift+G** places a GND symbol, **Shift+V** a VCC symbol, **Shift+R** a resistor (plain G, V and R already mean grab, edit value and rotate, as in KiCad).

### Check results
In **Check**, press **Copy all** to copy every error and warning as plain text, ready to paste into an AI chat.

### Where the Mac app keeps your AI key
The key is encrypted with a secret called **WireFrame Safe Storage** in your **login keychain** (open the *Keychain Access* app, not Passwords, and search "WireFrame"). The encrypted key file is `~/Library/Application Support/WireFrame/ai-key.bin`. To change or remove it, use **Change or remove** in the AI box, or delete the Keychain item (the app then asks for a new key).

### Break a wire / insert a part
Right-click a straight wire: **Break wire here** leaves a gap; **Insert part in this wire…** lets you pick a two-pin part (for example an ammeter) that is dropped into the wire and joined to it. Undo works.

### Title block
The title block is only as tall as it needs to be: comment, name, company and project rows appear only when filled in.

### Auto-route
Press **Shift+W**, click a pin, then click the pin (or spot) where the wire should end: it is routed with as few bends as possible and stays out of parts. Right-click a wire and choose **Auto-route this wire** to tidy an existing one. Press **W** to go back to normal wires. Build view has Auto-route in the Info panel for jumper wires.

### Transformer
Select a transformer and set Primary/Secondary turns, voltage, current and inductance in Info. Editing one value updates the others (Vs = Vp·Ns/Np, Is = Ip·Np/Ns). The simulator now runs it as two coupled inductors, so it only passes AC.

### Instruments
The top bar has Voltmeter, Ammeter, Multimeter and Scope buttons (hidden while simulating): drag one onto the sheet or breadboard. The multimeter has a mode (DC/AC volts, DC/AC amps, ohms) in Info. Press Play and every placed scope opens its own window with Time/div and Volts/div, an Auto button, Vpp and frequency readouts. An **Inverter (DC to AC)** part in Source turns a DC supply into a 50 Hz (editable in its value) sine.

## Live shared circuits
File > Live shared circuit… Start a session to get a short code, or enter a friend's code to join. Everyone edits the same circuit and changes appear on each other's screens within a moment (latest edit wins). Your own circuit is saved as a version before you join. Tabs on one computer always connect; other computers need an internet connection that allows direct links.

## Automatic versions
Version history now saves itself at milestones: opening a circuit, before Play, before replacing a circuit, before auto-route or rearranging the PCB, after many edits, every few minutes while you work, and when you leave the page. Automatic entries are tagged "auto"; the newest 15 are kept.

## 3D view
Use the view cube (top right) to jump to Top, Front, Back, Left or Right, or drag it to turn the board. Parts show a translucent copy of their real shape while you place them.

## PCB export extras
Silkscreen now includes each part's name (R1, C2…) in the Gerber files. "Export KiCad (.kicad_pcb)" saves the board with footprints, tracks, vias and outline so you can finish it in KiCad.

## PCB: pours, shove and surface-mount
- **Copper pour…** fills a layer with copper joined to a net (usually GND), with a gap around everything else, thermal spokes on its own pads, and no stray islands. Pads in the pour count as connected.
- **Shove: on** lets a new track push other tracks aside with 45° jogs (orange preview). Turn it off to get a plain red "too close" warning.
- **Package:** select a part in Move mode and pick THT, 0603, 0805, 1206 (two-pin parts), SOT-23 (three-pin) or SOIC (8+ pins in two rows) from the dropdown. Surface-mount pads sit on the top layer only; the Gerber zip gains a paste layer.

## Schematic extras
- **File > Annotate parts…** numbers parts (R1, R2, C1…) in reading order; only the ones still marked R? or every part.
- **File > Bill of materials…** groups parts, lets you add manufacturer and supplier numbers and prices (saved with the circuit), shows the total, links to LCSC, Mouser, DigiKey and Octopart searches, and exports a full CSV or a JLCPCB-style BOM.
- **File > Assembly variants…** tick "Don't fit" per variant; the BOM and paste layer follow the active variant and the schematic shows DNP.
- **Sheets:** use the "+ Sheet" button at the bottom of the schematic. Sheets are pages side by side; a label with the same name on two sheets joins them.
- More checks: unnumbered parts, two outputs joined, parts outside the sheet frame. About 18 new library parts (TL072, LM317, ADS1115, A4988, WS2812B, rotary encoder and others).

## More PCB and lessons
- **Design check** now also lists amber warnings: parts closer than 0.5 mm, parts within 1 mm of the board edge, very thin tracks.
- **3D view** button in the PCB toolbar shows the board with pads, tracks, pours, silkscreen and parts (turn it with the mouse; PCB tab goes back).
- The KiCad export no longer refers to a "WireFrame" footprint library, so KiCad stops warning about a missing library.
- The lesson guide has a **‹ Back** button; a step you went back to stays put until you press Next.
- Mac app: run the "Build Mac app" workflow by hand and choose patch, minor or major. It bumps the version, builds, tags and publishes a new release.
