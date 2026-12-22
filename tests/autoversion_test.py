from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///home/claude/wireframe/index.html'); pg.wait_for_timeout(1200)
    pg.evaluate("localStorage.removeItem('wf_versions')")
    pg.evaluate("async()=>{const l=LESSONS[3];await App.buildFromSpec(JSON.parse(JSON.stringify(l.spec)),{replace:true})}")
    pg.evaluate("async()=>{const l=LESSONS[5];await App.buildFromSpec(JSON.parse(JSON.stringify(l.spec)),{replace:true})}")
    pg.click('#bPlay'); pg.wait_for_timeout(400)
    print([ (v['label'],v['auto']) for v in pg.evaluate("JSON.parse(localStorage.wf_versions)")])
    print(pg.evaluate("App.autoVersion('x')"),'dup skipped'); print(errs); b.close()
