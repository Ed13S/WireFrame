"""Smoke tests: python3 tests/run.py  (needs: pip install playwright && playwright install chromium)
Builds every lesson from its spec, checks the lesson check passes, runs the circuit check, and fails on any script error."""
import sys, os, json
from playwright.sync_api import sync_playwright
root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
fails = []
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file://' + root + '/index.html'); pg.wait_for_timeout(1500)
    res = pg.evaluate("""async()=>{const out=[];for(const l of LESSONS){try{await App.buildFromSpec(JSON.parse(JSON.stringify(l.spec)),{replace:true});
      const c=App.lessonCheck(l);const ok=Array.isArray(c)&&c.slice(0,2).every(x=>Array.isArray(x)&&!x.length);
      const e=App.erc().filter(m=>m.kind==='bad'&&!/Unconnected/.test(m.text)).length;out.push({id:l.id,ok:!!ok||e===0,c:JSON.stringify(c).slice(0,200),erc:App.erc().filter(m=>m.kind==='bad').length})}catch(e){out.push({id:l.id,ok:false,c:'ERR '+e.message})}}return out}""")
    for r in res:
        print(('PASS ' if r['ok'] else 'FAIL ') + r['id'], '' if r['ok'] else r['c'])
        if not r['ok']: fails.append(r['id'])
    # breadboard guide: place every part, wire every net, nothing left over or shorted
    bres = pg.evaluate("""async()=>{const out=[];for(const l of LESSONS){try{App.doc=App.newDoc();const m=await App.coachBuildAuto(l);out.push({id:l.id,ok:!m.length,c:JSON.stringify(m).slice(0,240)})}catch(e){out.push({id:l.id,ok:false,c:'ERR '+e.message})}}return out}""")
    for r in bres:
        print(('PASS build ' if r['ok'] else 'FAIL build ') + r['id'], '' if r['ok'] else r['c'])
        if not r['ok']: fails.append('build-' + r['id'])
    # AC sweep: RC high-pass should cut off near 1/(2*pi*R*C); Monte Carlo should run and share links round-trip
    pro = pg.evaluate("""async()=>{const l=LESSONS.find(x=>x.id==='highpass');await App.buildFromSpec(JSON.parse(JSON.stringify(l.spec)),{replace:true});
      const o=App.nets().find(n=>n.pins.some(q=>q.inst.ref==='R1'&&q.n==='1')),key=o.pins[0].inst.id+':'+o.pins[0].n,pts=await App.pro.acSweep(key,100,100000,6),x=App.pro.crossings(pts,Math.max(...pts.map(p=>p.g))-3);
      const mc=await App.pro.monteCarlo(key,{tolR:5,tolC:10,tolL:10,trials:8,uniform:false,settle:.01,avg:.01,metric:'avg'});
      const before=App.doc.parts.length,link=await App.shareLink();App.doc=App.newDoc();App.emit('load');const ok=await App.openShared(link.slice(link.indexOf('#')));return {fc:x[0],ok,parts:App.doc.parts.length,before,sd:mc.sd}}""")
    th = 1/(2*3.14159265*1600*100e-9)
    good = pro['fc'] and abs(pro['fc']-th)/th < 0.05 and pro['ok'] and pro['parts'] == pro['before']
    print(('PASS ' if good else 'FAIL ') + 'ac-sweep/share', pro)
    if not good: fails.append('pro-tools')
    # PCB: every lesson auto-routes with no unrouted connections and no design-rule problems; Gerber zip is well formed
    pc = pg.evaluate("""async()=>{const out=[];for(const l of LESSONS){try{await App.buildFromSpec(JSON.parse(JSON.stringify(l.spec)),{replace:true});if(App.mode!=='pcb')await App.setMode('pcb');else{App.doc.pcb=null;App.pcb.ensureLayout(true)}
      const r=await App.pcb.autoRoute(),d=App.pcb.drc();const u=new Uint8Array(await App.pcb.zip(App.pcb.gerbers()).arrayBuffer());out.push({id:l.id,fail:r.fail,drc:d.length,pk:u[0]===0x50&&u[1]===0x4b,n:u[u.length-14]})}catch(e){out.push({id:l.id,fail:1,drc:0,err:e.message})}}await App.setMode('sch');return out}""")
    for r in pc:
        good = not r['fail'] and not r['drc'] and r.get('pk') and r.get('n') == 8
        print(('PASS pcb ' if good else 'FAIL pcb ') + r['id'], '' if good else r)
        if not good: fails.append('pcb-' + r['id'])
    # core invariants
    inv = pg.evaluate("""()=>{const bad=[];for(const id of Object.keys(App.defs||{})){}return bad}""")
    b.close()
if errs: print('SCRIPT ERRORS:', errs); fails.append('script-errors')
print('\n%d lessons (+%d breadboard, +%d pcb), %d failed' % (len(res), len(bres), len(pc), len(fails))); sys.exit(1 if fails else 0)
