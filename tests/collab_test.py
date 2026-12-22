from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(); errs=[]
    a=ctx.new_page(); c=ctx.new_page()
    for pg in (a,c):
        pg.on('pageerror',lambda e:errs.append(str(e))); pg.goto('file:///home/claude/wireframe/index.html'); pg.wait_for_timeout(1200)
    a.evaluate("async()=>{await App.buildFromSpec(JSON.parse(JSON.stringify(LESSONS[3].spec)),{replace:true})}")
    n=a.evaluate("App.doc.parts.length"); print('host parts',n)
    code=a.evaluate("(App.collab.open('TEST42',true),'TEST42')")
    c.evaluate("App.collab.open('TEST42',false)"); c.wait_for_timeout(800)
    print('joiner parts',c.evaluate("App.doc.parts.length"), c.evaluate("App.collab.state()"))
    c.evaluate("App.placePart('R',50,50,0,0);App.commit()"); c.wait_for_timeout(900)
    print('host after joiner add',a.evaluate("App.doc.parts.length"))
    a.evaluate("App.doc.parts.pop();App.commit()"); a.wait_for_timeout(900)
    print('joiner after host delete',c.evaluate("App.doc.parts.length"))
    a.evaluate("App.collab.dialog()"); print('dialog ok',a.evaluate("!!document.querySelector('#cbLeave')"))
    print(errs); b.close()
