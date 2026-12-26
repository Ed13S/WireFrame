"""Clean up (wires, no labels, circuit still works), 3D (switch, motor, own model), bottom view, admin, delete PCB.
python3 tests/features_test.py"""
import os, sys
from playwright.sync_api import sync_playwright
root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
fails = []
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files']); pg = b.new_page(viewport={'width': 1440, 'height': 900}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file://' + root + '/index.html'); pg.wait_for_timeout(1500)
    r = pg.evaluate("""async()=>{const lab=[],bad=[];const sig=()=>App.nets().filter(n=>n.pins.length>1).map(n=>n.pins.map(p=>p.inst.ref+'.'+p.n).sort().join()).sort().join(';');
      for(const l of LESSONS){await App.buildFromSpec(JSON.parse(JSON.stringify(l.spec)),{replace:true});const a=sig();await App.cleanUp(false);if(sig()!==a)bad.push(l.id);if(App.doc.labels.length)lab.push(l.id)}return {lab,bad}}""")
    print('clean up, lessons left with labels:', r['lab']);
    if r['bad']: fails.append('cleanup changed ' + str(r['bad']))
    # H-bridge on the breadboard: clean up, open 3D, run, press a switch
    pg.evaluate("""async()=>{const l=LESSONS.find(x=>x.id==='hbridge');App.projects.newProject('hb');await App.setMode('build');await App.coachBuildAuto(l);await App.cleanUp(false);await App.setMode('3d')}""")
    pg.wait_for_timeout(500); pg.click('#bPlay'); pg.wait_for_timeout(800)
    w = lambda: pg.evaluate("()=>(App.Sim.els.find(e=>e.t==='MOTOR')||{}).w||0")
    pg.evaluate("()=>{const s=App.doc.parts.find(p=>p.ref==='SW1');App.simPointer(s.id,'down')}"); pg.wait_for_timeout(2500)
    print('motor speed with SW1 on:', round(w(), 1))
    if abs(w()) < 1: fails.append('h-bridge motor does not turn')
    pg.click('#m3fan'); pg.wait_for_timeout(400); pg.screenshot(path='/tmp/wf_3d.png')
    open('/tmp/wf_cube.stl', 'w').write('solid a\nfacet normal 0 0 1\nouter loop\nvertex 0 0 0\nvertex 10 0 0\nvertex 0 10 10\nendloop\nendfacet\nendsolid a\n')
    pg.evaluate("()=>App.BV.sel.add(App.doc.parts.find(p=>p.ref==='M1').id)"); pg.click('#m3own'); pg.set_input_files('#mmF', '/tmp/wf_cube.stl'); pg.wait_for_timeout(600)
    if pg.locator('#mmF').count(): fails.append('stl upload: ' + pg.inner_text('#mmMsg'))
    pg.evaluate("()=>{App._3d.cam.pit=-1.5;App._3d.dirty()}"); pg.wait_for_timeout(200); pg.click('#bStop')
    # admin: unlock, auto-play, complete
    pg.evaluate("()=>App.setMode('sch')"); pg.click('#bExamples'); pg.fill('#aiLTopic', 'admin'); pg.click('#aiLGo')
    if not pg.is_visible('#adHead'): fails.append('admin not unlocked')
    else:
        pg.evaluate("()=>App.startLesson('led')"); pg.wait_for_timeout(1000); pg.click('#adHead'); pg.select_option('#adDelay', '200'); pg.click('#adAuto'); pg.wait_for_timeout(9000)
        left = pg.evaluate("()=>App.lessonCheck(LESSONS.find(l=>l.id==='led'))")
        if left: fails.append('auto-play ' + str(left))
        pg.click('#adDone'); pg.wait_for_timeout(800)
        if pg.evaluate("()=>App.lessonCheck(LESSONS.find(l=>l.id==='led'))"): fails.append('complete now')
    pg.evaluate("()=>App.setMode('pcb')"); pg.wait_for_timeout(500); pg.click('#bProj'); pg.wait_for_timeout(300)
    pg.on('dialog', lambda d: d.accept()); pg.locator('.pfile[data-kind=pcb]').first.click(); pg.click('#pjDelPcb'); pg.wait_for_timeout(500)
    if pg.evaluate("()=>App.doc.pcb && Object.keys(App.doc.pcb.fp||{}).length"): fails.append('pcb not deleted')
    b.close()
if errs: fails.append('script errors ' + str(errs[:3]))
print('\n'.join(fails) or 'features: all passed'); sys.exit(1 if fails else 0)
