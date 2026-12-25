"""Guided coach: finishes a lesson with "Show me", goes back when a part or wire is deleted, and explains how to remove a wrong wire.
python3 tests/guide_test.py"""
import os, sys
from playwright.sync_api import sync_playwright
root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
fails = []
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1400, 'height': 900}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file://' + root + '/index.html'); pg.wait_for_timeout(1500)
    title = lambda: pg.evaluate("()=>document.querySelector('#coachCard .ct').textContent")
    step = lambda: pg.evaluate("()=>+document.querySelector('#coachCard .ch span').textContent.split(' ')[1]")
    def drive(until='Press Play'):
        for _ in range(90):
            if title() == until or title() in ('Well done!', "Let’s fix it", "Let's fix it"): return
            if pg.query_selector('#cShow'): pg.click('#cShow')
            elif pg.query_selector('#cNext'): pg.click('#cNext')
            pg.wait_for_timeout(450)
    for view in ('sch', 'build'):
        for lid in ('led', 'zener'):
            pg.evaluate("async([i,v])=>{App.coachStop();App.doc=App.newDoc();App.emit('load');await App.coachStart(LESSONS.find(l=>l.id===i),{view:v})}", [lid, view])
            pg.wait_for_timeout(600); drive()
            if title() != 'Press Play': fails.append(f'{view} {lid}: stuck at {title()}'); continue
            end = step()
            # delete a part: the guide must go back
            pg.evaluate("()=>{const i=App.doc.parts.findIndex(p=>p.ref==='R1');App.doc.parts.splice(i,1);App.commit();App.render();App.mode==='build'&&App.B.render()}"); pg.wait_for_timeout(700)
            if not step() < end: fails.append(f'{view} {lid}: did not go back after delete ({step()})')
            if not title().startswith(('Add a', 'Place a')): fails.append(f'{view} {lid}: went to {title()}')
            drive()
            if title() != 'Press Play': fails.append(f'{view} {lid}: could not recover, at {title()}'); continue
            # a wrong wire across the resistor's two ends, then ask the guide at the end
            pg.evaluate("""()=>{const r=App.doc.parts.find(p=>p.ref==='D1');if(App.mode==='build'){const L=App.B.legPos(r);App.doc.bw.push({id:'bad',a:[L[0].x,L[0].y+1],b:[L[1].x,L[1].y+1],color:'#000'})}
              else{const P=App.pinsOf(r);App.doc.wires.push({id:'bad',p:[P[0].x,P[0].y,P[1].x,P[1].y]})}App.commit()}""")
            pg.wait_for_timeout(500); pg.click('#cSkip'); pg.wait_for_timeout(600)
            txt = pg.evaluate("()=>document.querySelector('#coachCard .cb').textContent")
            if 'Delete' not in txt: fails.append(f'{view} {lid}: no fix guidance: {txt[:120]}')
            pg.evaluate("()=>{const k=App.mode==='build'?'bw':'wires';App.doc[k]=App.doc[k].filter(w=>w.id!=='bad');App.commit()}"); pg.wait_for_timeout(600)
            txt = pg.evaluate("()=>document.querySelector('#coachCard .cb').textContent")
            if '✅' not in txt: fails.append(f'{view} {lid}: not fixed: {txt[:120]}')
    b.close()
if errs: fails.append('script errors ' + str(errs[:3]))
print('\n'.join(fails) or 'guide: all passed'); sys.exit(1 if fails else 0)
