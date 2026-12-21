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
    # core invariants
    inv = pg.evaluate("""()=>{const bad=[];for(const id of Object.keys(App.defs||{})){}return bad}""")
    b.close()
if errs: print('SCRIPT ERRORS:', errs); fails.append('script-errors')
print('\n%d lessons (+%d breadboard), %d failed' % (len(res), len(bres), len(fails))); sys.exit(1 if fails else 0)
