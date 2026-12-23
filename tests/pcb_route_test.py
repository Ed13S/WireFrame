from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1400,'height':850}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.goto('file:///home/claude/wireframe/index.html'); pg.wait_for_timeout(1200)
    pg.evaluate("async()=>{await App.buildFromSpec(JSON.parse(JSON.stringify(LESSONS[5].spec)),{replace:true});await App.setMode('pcb')}"); pg.wait_for_timeout(600)
    pg.screenshot(path='/tmp/q0.png')
    # find a rat line: use first connection
    r=pg.evaluate("""()=>{const g=App.pcb.geoms?App.pcb.geoms():null;return g?1:0}""")
    pad=pg.evaluate("""()=>{const s=document.getElementById('psvg');return [...s.querySelectorAll('[data-pad]')].map(e=>{const c=e.querySelector('circle,rect').getBoundingClientRect();return [e.dataset.pad,c.x+c.width/2,c.y+c.height/2]})}""")
    print(len(pad), pad[:3])
    pg.click('button[data-t=route]')
    # rat lines: pick first two pads of same net via text
    import json
    nets=pg.evaluate("""()=>{const m={};document.querySelectorAll('#psvg [data-pad]').forEach(e=>{const t=e.querySelector('title').textContent.split(' · ')[1];if(t){const c=e.querySelector('circle').getBoundingClientRect();(m[t]=m[t]||[]).push([c.x+c.width/2,c.y+c.height/2])}});return m}""")
    pair=[v for v in nets.values() if len(v)>=2][0]; a,c=pair[0],pair[1]
    pg.mouse.click(*a); pg.mouse.move((a[0]+c[0])/2,(a[1]+c[1])/2,steps=4); pg.mouse.move(*c,steps=4); pg.wait_for_timeout(200); pg.screenshot(path='/tmp/q1.png')
    pg.keyboard.press('Space'); pg.wait_for_timeout(100); pg.screenshot(path='/tmp/q2.png')
    pg.mouse.click(*c); pg.wait_for_timeout(300); print('tracks',pg.evaluate("App.doc.pcb.tracks.map(t=>t.pts)")); pg.screenshot(path='/tmp/q3.png')
    print(errs); b.close()
