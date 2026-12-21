/* Optional AI proxy.
   Leave empty to use copy/paste mode (no key, no server needed).
   To make the AI buttons work directly, deploy the small server in /proxy to Render
   (the ANTHROPIC_API_KEY stays on Render, never in this page) and paste its URL here, e.g.
   window.AI_PROXY_URL = "https://my-schematic-ai.onrender.com/api/ai";  */
window.AI_PROXY_URL = "https://wireframe-o8xv.onrender.com/api/ai";

/* "Download Mac app (.dmg)" points at the newest GitHub Release's WireFrame.dmg (the build names it WireFrame.dmg
   every version, so this link never needs editing and downloads straight away). */
window.RELEASES_API = "https://api.github.com/repos/Ed13S/WireFrame/releases/latest";
window.DMG_URL = "https://github.com/Ed13S/WireFrame/releases/latest/download/WireFrame.dmg";
