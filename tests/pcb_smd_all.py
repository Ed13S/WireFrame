from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1400,'height':850}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.goto('file:///home/claude/wireframe/index.html'); pg.wait_for_timeout(1200)
    n=pg.evaluate("LESSONS.length"); bad=[]; kinds=set()
    for i in range(n):
        r=pg.evaluate("""async(i)=>{await App.buildFromSpec(JSON.parse(JSON.stringify(LESSONS[i].spec)),{replace:true});await App.setMode('pcb');const P=App.doc.pcb;const ks=[];
          App.pcb.geoms().forEach(g=>{const o=App.pcb.smdOptions(App.def(g.p.def));if(o.length){P.fp[g.p.id].pkg=o[o.length-1];ks.push(o[o.length-1])}});
          App.pcb.autoArrange&&App.pcb.autoArrange();const r=await App.pcb.autoRoute();return {ks,fail:r.fail,drc:App.pcb.drc().length}}""",i)
        kinds.update(r['ks'])
        if r['fail'] or r['drc']: bad.append((i,r['fail'],r['drc']))
    print('lessons',n,'bad',bad,'pkgs',kinds,errs); b.close()
