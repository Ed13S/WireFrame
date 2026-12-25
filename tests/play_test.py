"""Every lesson is played (simulated) and its voltages / LEDs checked, from the schematic and again from the breadboard guide.
python3 tests/play_test.py"""
import os, sys, json
from playwright.sync_api import sync_playwright
root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
# Each step: (switches to set, expectations). Expectation: 'R1.2' = pin voltage (lo, hi) averaged; '~R1.2' = peak-to-peak; 'D1' = LED/lamp brightness.
ON, OFF = (0.3, 9), (-0.01, 0.05)
E = {
 'led': [({}, {'D1': OFF}), ({'SW1': 1}, {'D1': ON})], 'pushled': [({}, {'D1': OFF}), ({'SW1': 1}, {'D1': ON}), ({'SW1': 0}, {'D1': OFF})],
 'series': [({}, {'R1.2': (4.4, 4.6), 'VM2.1': (8.9, 9.1)})], 'ohm': [({}, {'AM1': (0.0088, 0.0092)})], 'parres': [({}, {'AM1': (0.0088, 0.0092), 'AM2': (0.0043, 0.0047)})],
 'parled': [({}, {'D1': ON, 'D2': ON})], 'ledser': [({}, {'D1': ON, 'D2': ON})], 'spdt': [({}, {'D1': ON, 'D2': OFF}), ({'SW1': ('pos', 1)}, {'D1': OFF, 'D2': ON})],
 'fuse': [({}, {'LP1': ON})], 'divider': [({}, {'R1.2': (4.4, 4.6)})], 'rc': [({}, {'C1.1': (-0.1, 0.1)}), ({'SW1': 1}, {'C1.1': (2.5, 5.1)})],
 'dimmer': [({}, {'D1': (0.05, 1)})], 'seg7': [({}, {'R1.2': (1.6, 2.2), 'R5.2': (1.6, 2.2)})], 'rectifier': [({}, {'~D1.2': (5, 7)})],
 'ldrdiv': [({}, {'R1.2': (7.5, 9)})], 'ntc': [({}, {'R1.2': (4.3, 4.7)})], 'capled': [({}, {'D1': OFF}), ({'SW1': 1}, {'D1': ON}), ({'SW1': 0}, {'C1.1': (0.5, 7)})],
 'lowpass': [({}, {'~R1.2': (10, 14.5)})], 'revprot': [({}, {'D2': ON})], 'speaker': [({}, {'~R1.2': (0.3, 1)})], 'highpass': [({}, {'~C1.2': (0.4, 1.2)})],
 'transistor': [({}, {'D1': OFF}), ({'SW1': 1}, {'D1': ON})], 'flasher': [({}, {'~U1.3': (5, 9)})], 'opamp': [({}, {'VM1.1': (1.9, 2.1)})],
 'nightlight': [({}, {'D1': ON})], 'motor': [({}, {'M1.2': (8.5, 9.1)}), ({'SW1': 1}, {'M1.2': (0, 6)})], 'relay': [({}, {'LP1': OFF}), ({'SW1': 1}, {'LP1': ON})],
 'buzzer': [({}, {'~U1.3': (3, 9)})], 'comparator': [({}, {'D1': ON})], 'latch': [({'SET': 1}, {}), ({'SET': 0}, {'D1': ON}), ({'RST': 1}, {}), ({'RST': 0}, {'D1': OFF})],
 'halfwave': [({}, {'~D1.2': (14, 17.5)})], 'bridge': [({}, {'R1.1': (13, 16)})], 'transformer': [({}, {'~R1.1': (30, 36)})], 'inverter': [({}, {'~T1.3': (5, 40)})],
 'zener': [({}, {'VM1.1': (4.9, 5.3)})], 'psu': [({}, {'VM1.1': (4.9, 5.4)})], 'pnp': [({}, {'D1': OFF}), ({'SW1': 1}, {'D1': ON})],
 'mosfet': [({}, {'LP1': OFF}), ({'SW1': 1}, {'LP1': ON})], 'darl': [({}, {'D1': OFF}), ({'SW1': 1}, {'D1': ON})], 'follower': [({}, {'R1.1': (3.4, 4.1)})],
 'reg7805': [({}, {'VM1.1': (4.9, 5.1)})], 'opto': [({}, {'D1': OFF}), ({'SW1': 1}, {'D1': ON})], 'scr': [({}, {'LP1': OFF}), ({'SW1': 1}, {'LP1': ON}), ({'SW1': 0}, {'LP1': ON})],
 'and': [({}, {'D1': OFF}), ({'SW1': 1}, {'D1': OFF}), ({'SW2': 1}, {'D1': ON})], 'or': [({}, {'D1': OFF}), ({'SW1': 1}, {'D1': ON})],
 'nand': [({}, {'D1': ON}), ({'SW1': 1, 'SW2': 1}, {'D1': OFF})], 'xor': [({}, {'D1': OFF}), ({'SW1': 1}, {'D1': ON}), ({'SW2': 1}, {'D1': OFF})],
 'notgate': [({}, {'D1': ON}), ({'SW1': 1}, {'D1': OFF})], 'schmittosc': [({}, {'~U1.2': (3, 5.2), '~C1.1': (0.8, 3)})],
 'thermo': [({'RT1': ('temp', 0.3)}, {'D1': OFF}), ({'RT1': ('temp', 0.8)}, {'D1': ON})], 'mono': [({}, {'D1': OFF}), ({'SW1': 1}, {'D1': ON}), ({'SW1': 0}, {'D1': OFF})],
 'halfadder': [({'SW1': 1}, {'D1': ON, 'D2': OFF}), ({'SW2': 1}, {'D1': OFF, 'D2': ON})],
 'srlatch': [({'SW1': 1}, {}), ({'SW1': 0}, {'D1': ON}), ({'SW2': 1}, {}), ({'SW2': 0}, {'D1': OFF})],
 'lm317': [({}, {'VM1.1': (3.6, 4.1)})], 'chaser': [({}, {'~U2.2': (5, 9.5), '~U2.7': (5, 9.5)})], 'noninv': [({}, {'VM1.1': (1.9, 2.1)})],
 'hbridge': [({'SW1': 1}, {'M1.1': (2.5, 5), 'M1.2': (-0.1, 1.2)}), ({'SW1': 0, 'SW2': 1}, {'M1.2': (2.5, 5), 'M1.1': (-0.1, 1.2)})],
 'ceamp': [({}, {'~C2.2': (0.6, 1.6)})], 'rlc': [({}, {'~C1.2': (4, 16)})],
}
JS = """async([view,E])=>{const out=[];for(const l of LESSONS){if(l.code)continue;const steps=E[l.id];if(!steps){out.push([l.id,'no expectation']);continue}
 try{if(view==='sch')await App.buildFromSpec(JSON.parse(JSON.stringify(l.spec)),{replace:true});
 else{App.doc=App.newDoc();await App.coachBuildAuto(l);await App.schFromBuild();}
 const S=App.Sim,P=()=>App.doc.parts,M=App.lessonMap(l);S.build();let t0=0;
 const bad=[];let k=0;for(const [sw,want] of steps){k++;for(const r in sw){const p=M[r];p.sim=p.sim||{};if(Array.isArray(sw[r]))p.sim[sw[r][0]]=sw[r][1];else p.sim.on=!!sw[r];}
  const T=(l.id==='schmittosc'||l.id==='chaser')?7:l.id==='rc'?3:(l.id==='capled'&&k===3?0.2:1.5),n=Math.round(T/0.00513),acc={};
  for(let i=0;i<n;i++){S.run(0.00513);if(i<n/2)continue;for(const key in want){const ac=key[0]==='~',[ref,pin]=key.replace('~','').split('.');const inst=M[ref];let x;
     if(pin)x=S.nodeV(inst.id+':'+pin);else{const el=S.els.find(e=>e.inst===inst);x=el.t==='AM'?Math.abs(S.nodeV(inst.id+':1')-S.nodeV(inst.id+':2'))/el.r:(el.lum||0)}
     (acc[key]=acc[key]||[]).push(x)}}
  for(const key in want){const a=acc[key],v=key[0]==='~'?Math.max(...a)-Math.min(...a):key.includes('.')||/^AM/.test(key)?a.reduce((s,x)=>s+x,0)/a.length:Math.max(...a);const [lo,hi]=want[key];if(!(v>=lo&&v<=hi))bad.push('step '+k+' '+key+'='+v.toFixed(4)+' want '+lo+'..'+hi)}}
 if(bad.length)out.push([l.id,bad.join('; ')])}catch(e){out.push([l.id,'ERR '+e.message])}}return out}"""
fails = 0
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file://' + root + '/index.html'); pg.wait_for_timeout(1500)
    for view in ('sch', 'build'):
        res = pg.evaluate(JS, [view, E])
        for i, why in res: print('FAIL', view, i, why)
        fails += len(res); print(view, 'done,', len(res), 'failed')
    b.close()
if errs: print('SCRIPT ERRORS', errs); fails += 1
sys.exit(1 if fails else 0)
