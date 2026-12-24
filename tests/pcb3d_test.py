from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); pg=b.new_page(viewport={'width':1400,'height':850}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.goto('file:///home/claude/wireframe/index.html'); pg.wait_for_timeout(1200)
    pg.evaluate("async()=>{await App.buildFromSpec(JSON.parse(JSON.stringify(LESSONS[5].spec)),{replace:true});await App.setMode('pcb');const P=App.doc.pcb;App.pcb.geoms().forEach(g=>{const o=App.pcb.smdOptions(App.def(g.p.def));if(o.length&&/^R/.test(g.p.ref))P.fp[g.p.id].pkg=o[1]});App.commit();await App.pcb.autoRoute();}")
    pg.evaluate("App.doc.pcb.zones=[{id:'z9',l:'F',net:App.nets().findIndex(n=>n.name==='GND'),clr:.3}];App.commit()")
    pg.click('#p3d'); pg.wait_for_timeout(1500); print('is3d',pg.evaluate("document.body.classList.contains('is3d')"), pg.evaluate("A=App;App._3dSrc"))
    pg.screenshot(path='/tmp/p3d.png')
    pg.click('#pcb') if False else pg.click('button[data-mode=pcb]'); pg.wait_for_timeout(500); print('back is3d',pg.evaluate("document.body.classList.contains('is3d')"), pg.evaluate("App.mode"))
    pg.click('#pDrc'); print(pg.evaluate("document.querySelector('.modal .mb').textContent.slice(0,260)"))
    print(pg.evaluate("App.pcb.kicad().includes('WireFrame:')")); print(errs); b.close()
