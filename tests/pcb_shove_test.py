from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1400,'height':850}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.goto('file:///home/claude/wireframe/index.html'); pg.wait_for_timeout(1200)
    pg.evaluate("async()=>{await App.buildFromSpec(JSON.parse(JSON.stringify(LESSONS[5].spec)),{replace:true});await App.setMode('pcb')}"); pg.wait_for_timeout(500)
    r=pg.evaluate("""()=>{const P=App.doc.pcb,X=App.pcb;P.tracks=[{id:'a',l:'F',w:.4,pts:[[10,3],[30,3]]}];X.st.base=X.problems();
      const R={pts:[[14,3.45]],l:'F',net:99};const prev=[[26,3.45]];const before=JSON.stringify(P.tracks);
      P.tracks.push({id:'tmp',l:'F',w:.4,pts:[[14,3.45],[26,3.45]]});const bad=X.problems()>X.st.base;P.tracks.pop();
      const ok=X.shove(R,prev);return {bad,ok,after:JSON.stringify(P.tracks)}}""")
    print(r); assert r['bad'] and r['ok'] and r['after'].count('[')>4
    print(errs); b.close()
