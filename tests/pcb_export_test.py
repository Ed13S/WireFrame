from playwright.sync_api import sync_playwright
import zipfile,io
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.goto('file:///home/claude/wireframe/index.html'); pg.wait_for_timeout(1200)
    pg.evaluate("async()=>{await App.buildFromSpec(JSON.parse(JSON.stringify(LESSONS[5].spec)),{replace:true});await App.setMode('pcb')}"); pg.wait_for_timeout(500)
    pg.evaluate("App.pcb.autoRoute()"); pg.wait_for_timeout(1500)
    k=pg.evaluate("App.pcb.kicad()"); print(k[:300]); print('opens',k.count('('),'closes',k.count(')'),'fps',k.count('(footprint'),'seg',k.count('(segment'))
    g=pg.evaluate("App.pcb.gerbers().find(f=>/Silk/.test(f.name)).data"); print('silk lines',g.count('D01'),len(g))
    print(errs); b.close()
