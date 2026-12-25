"""Export menu, Clean up (every lesson keeps its connections), Projects screen, report dialog and cloud merge.
python3 tests/ui_test.py"""
import os, sys
from playwright.sync_api import sync_playwright
root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
fails = []
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1440, 'height': 900}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file://' + root + '/index.html'); pg.wait_for_timeout(1500)
    res = pg.evaluate("""async()=>{const bad=[],kept=[];const sig=()=>App.nets().filter(n=>n.pins.length>1).map(n=>n.pins.map(p=>p.inst.ref+'.'+p.n).sort().join()).sort().join(';');
      for(const l of LESSONS){try{await App.buildFromSpec(JSON.parse(JSON.stringify(l.spec)),{replace:true});const a=sig(),w=JSON.stringify(App.doc.parts.map(p=>p.id));await App.cleanUp();if(sig()!==a)bad.push(l.id);
        if(/without changing/.test(document.getElementById('toast').textContent))kept.push(l.id)}catch(e){bad.push(l.id+' '+e.message)}}return {bad,kept}}""")
    if res['bad']: fails.append('cleanup changed ' + str(res['bad']))
    print('cleanup left as is:', res['kept'])
    pg.click('#bExport'); 
    if not pg.is_visible('#expMenu [data-act=copysvg]'): fails.append('export menu')
    pg.click('#bFile'); pg.click('#fileMenu .subhead')
    if not pg.is_visible('#fileMenu [data-act=acsweep]'): fails.append('submenu')
    box = pg.query_selector('#fileMenu').bounding_box()
    if box['y'] + box['height'] > 900: fails.append('file menu off screen')
    pg.screenshot(path='/tmp/wf_menu.png'); pg.click('#svg', position={'x': 20, 'y': 20})
    pg.click('#bProj'); pg.wait_for_timeout(300); pg.screenshot(path='/tmp/wf_proj.png')
    pg.click('#pjToPcb'); pg.wait_for_timeout(500); pg.click('#bProj'); pg.wait_for_timeout(300)
    if pg.locator('.pfile[data-kind=pcb]').count() < 1: fails.append('no pcb file listed')
    pg.click('#pjX'); pg.evaluate("()=>App.setMode('sch')")
    pg.click('#bReport'); pg.wait_for_selector('#rpGo', timeout=20000); pg.click('#rpX')
    m = pg.evaluate("""()=>{const P=App.projects,n=P.list().length;const r=App.cloudMerge({projects:[{id:'pz',name:'Remote',updated:Date.now(),doc:{parts:[],wires:[]}}]});P.remove('pz');const r2=App.cloudMerge(r);return [r.projects.length-n,r2.projects.some(x=>x.id==='pz')]}""")
    if m != [1, False]: fails.append('cloud merge ' + str(m))
    b.close()
if errs: fails.append('script errors ' + str(errs[:3]))
print('\n'.join(fails) or 'ui: all passed'); sys.exit(1 if fails else 0)
