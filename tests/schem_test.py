from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1400,'height':850}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.goto('file:///home/claude/wireframe/index.html'); pg.wait_for_timeout(1200)
    print('parts',pg.evaluate("Object.keys(App.LIB).length"), pg.evaluate("!!App.LIB.TL072 && !!App.LIB.WS2812B"))
    pg.evaluate("async()=>{await App.buildFromSpec(JSON.parse(JSON.stringify(LESSONS[5].spec)),{replace:true})}")
    # unannotate then annotate
    pg.evaluate("App.doc.parts.forEach(p=>{if(/^[RC]\\d/.test(p.ref))p.ref=p.ref[0]+'?'})"); 
    print('erc warns',[m['text'][:40] for m in pg.evaluate("App.erc()") if 'reference number' in m['text']][:2])
    n=pg.evaluate("App.annotate({all:false,dir:'h'})"); print('annotated',n,pg.evaluate("App.doc.parts.map(p=>p.ref).filter(r=>/^[RC]/.test(r))"))
    # variants + bom
    pg.evaluate("const r=App.doc.parts.find(p=>/^R/.test(p.ref));r.dnp={Default:true};App.commit()")
    pg.evaluate("App.bomDialog()"); pg.wait_for_timeout(200); print('bom rows',pg.evaluate("document.querySelectorAll('.bomt tbody tr').length"), pg.evaluate("document.querySelectorAll('.bomt tbody tr[style*=opacity]').length"),'dnp rows')
    pg.fill('input[data-k=mpn]','TEST-MPN'); pg.dispatch_event('input[data-k=mpn]','change'); pg.wait_for_timeout(200)
    print('csv head',pg.evaluate("App.bomFull().split('\\n').slice(0,2)"),'jlc',pg.evaluate("App.bomJLC().split('\\n')[0]"))
    pg.evaluate("document.querySelector('#modalHost').innerHTML=''")
    # sheets
    pg.evaluate("App.sheets.add()"); pg.wait_for_timeout(300); print('sheets',pg.evaluate("App.doc.sheets.length"), pg.evaluate("document.querySelectorAll('#sheetbar [data-i]').length"))
    pg.screenshot(path='/tmp/sch.png')
    # variants persists through snapshot restore
    snap=pg.evaluate("JSON.stringify(App.exportDoc()).includes('sheets')"); print('exported sheets',snap)
    print(errs); b.close()
