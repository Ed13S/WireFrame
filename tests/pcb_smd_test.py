from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1400,'height':850}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.goto('file:///home/claude/wireframe/index.html'); pg.wait_for_timeout(1200)
    pg.evaluate("async()=>{await App.buildFromSpec(JSON.parse(JSON.stringify(LESSONS[5].spec)),{replace:true});await App.setMode('pcb')}"); pg.wait_for_timeout(500)
    n=pg.evaluate("""()=>{const P=App.doc.pcb;let c=0;App.pcb.geoms().forEach(g=>{const o=App.pcb.smdOptions(g.p.def?App.def(g.p.def):null);if(o.length){P.fp[g.p.id].pkg=o[0];c++}});App.commit();return c}""")
    print('smd parts',n); pg.evaluate("App.pcb.autoArrange&&App.pcb.autoArrange()"); pg.wait_for_timeout(300)
    print(pg.evaluate("async()=>JSON.stringify(await App.pcb.autoRoute())"))
    pg.click('#pDrc'); print(pg.evaluate("document.querySelector('.modal .mb').textContent.slice(0,140)")); pg.keyboard.press('Escape')
    names=pg.evaluate("App.pcb.gerbers().map(f=>f.name)"); print(names); assert any('Paste' in x for x in names)
    k=pg.evaluate("App.pcb.kicad()"); print('smd pads in kicad',k.count(' smd roundrect'))
    pg.evaluate("document.querySelector('#modalHost').innerHTML=''"); pg.evaluate("App.pcb.fit&&App.pcb.fit()"); pg.wait_for_timeout(300); pg.screenshot(path='/tmp/smd.png'); print(errs); b.close()
