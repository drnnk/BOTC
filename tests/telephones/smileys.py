# Smileys de jour : refermer sa carte en envoie toujours un, celui qui était annoncé, et le choix du joueur le remplace
from playwright.sync_api import sync_playwright
import _ok
import sys,os,uuid,re
U=sys.argv[1];R=[];S=['🤨','🤥','😱','😂','👏','👻']
def ok(n,c,i=''):R.append(bool(c));print(('OK  ' if c else 'KO  ')+n+('' if c else '  → '+str(i)[:300]),flush=True)
with sync_playwright() as p:
    kw={'proxy':{'server':os.environ['HTTPS_PROXY']}} if U.startswith('https') else {}
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'],**kw);E=[]
    def tel():
        c=b.new_context(viewport={'width':390,'height':800},has_touch=True,is_mobile=True);g=c.new_page();g.set_default_timeout(15000);g.on('pageerror',lambda e:E.append(str(e)));return g
    g=tel();g.goto(U);api=lambda k,op,v,room,step:g.evaluate("async a=>(await fetch('/api/game',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(a)})).json()",{'key':k,'op':op,'value':v,'room':room,'step':step,'demo':False,'mask':4,'places':5})
    K=[str(uuid.uuid4()) for _ in range(5)];N=['Léa','Tom','Zoé','Max','Inès'];r=api(K[0],'join','Léa','',0);room=r['room']
    for i in range(1,5):r=api(K[i],'join',N[i],room,r['step'])
    for i in range(5):r=api(K[i],'place',str(i+1),room,r['step'])
    for i in range(5):r=api(K[i],'ready',r['layout'],room,r['step'])
    H=[]
    for i in (3,4):
        h=tel();h.add_init_script(f"localStorage.botcKey='{K[i]}';localStorage.botcRoom='{room}';window.__vus=[];new MutationObserver(l=>l.forEach(m=>m.addedNodes.forEach(n=>{{if(n.tagName==='B'&&n.closest('.smileySky'))__vus.push(n.textContent)}}))).observe(document,{{childList:true,subtree:true}})");h.goto(U);h.wait_for_selector('.holdCard');H.append(h)
    A,B=H
    def ouvre(h):h.focus('.holdCard');h.keyboard.press('Enter');h.wait_for_selector('.sheetTools');h.wait_for_timeout(700)
    def ferme(h):h.locator('.sheetTools .dark').tap();h.wait_for_timeout(1200)
    phrase=lambda h:h.inner_text('.smileyBar small')
    ouvre(A);ok('La nuit : aucun smiley annoncé',A.locator('.smileyBar [aria-pressed=true]').count()==0 and 'sans ton nom' in phrase(A),phrase(A));ferme(A);A.wait_for_timeout(5500);ok('La nuit : refermer n’envoie rien',B.evaluate('__vus.length')==0,B.evaluate('__vus'))
    V=lambda i:api(K[i],'','',room,0)
    for _ in range(3):
        for i in range(5):
            v=V(i)
            if v['phase']!='Nuit':break
            if v['choices']:api(K[i],'select',','.join(map(str,v['choices'][:v['needed']])),room,v['step'])
            elif not v['me']['rode']:api(K[i],'suspect',f"{v['turn']}:{(i+1)%5}",room,v['step'])
    s=V(0)['step']
    for i in range(5):api(K[i],'pass','yes',room,s)
    for h in H:h.wait_for_selector('.candles')
    ouvre(A);t=phrase(A);prevu=A.locator('.smileyBar [aria-pressed=true]').inner_text();ok('Le jour : le smiley qui va partir est annoncé',prevu in S and prevu in t,(prevu,t));A.screenshot(path='/tmp/mystique/smiley-jour.png')
    ok('La phrase tient en deux lignes',A.locator('.smileyBar small').bounding_box()['height']<=33,A.locator('.smileyBar small').bounding_box())
    ferme(A);B.wait_for_timeout(6500);vu=B.evaluate('__vus');ok('Refermée sans rien toucher : ce smiley-là s’envole chez les autres',prevu in vu,(prevu,vu));ok('Et chez lui aussi, pour savoir quoi répondre',prevu in A.evaluate('__vus'),A.evaluate('__vus'))
    B.evaluate('__vus.length=0');ouvre(A);prevu=A.locator('.smileyBar [aria-pressed=true]').inner_text();autre=next(x for x in S if x!=prevu);A.locator('.smileyBar button',has_text=autre).tap();A.wait_for_timeout(300);ok('Un autre touché : plus rien d’annoncé',A.locator('.smileyBar [aria-pressed=true]').count()==0);ferme(A);B.wait_for_timeout(6500);vu=B.evaluate('__vus');ok('Seul le smiley choisi est parti (un fantôme peut s’y ajouter)',autre in vu and len(vu)<=2,(autre,prevu,vu))
    r=V(3);ok('Rien ne dit d’où viennent les smileys',all(set(e)=={'n','i','wait'} for e in r['smileys']) and r['ghosts']==0 and all(not q['smiles'] for q in r['roster']))
    A.wait_for_timeout(5000)
    def rafale():
        for k in range(5):A.locator('.smileyBar button').nth(k).tap();A.wait_for_timeout(120)
        A.wait_for_timeout(200)
    ouvre(A);rafale();ok('Cinq d’affilée : une petite pause','Belle rafale' in phrase(A) and A.locator('.smileyBar button').first.is_disabled(),phrase(A));A.wait_for_timeout(6500)
    rafale();ok('Deuxième rafale dans la foulée : la remarque','TDAH' in phrase(A),phrase(A));ok('Elle tient en deux lignes',A.locator('.smileyBar small').bounding_box()['height']<=41);A.screenshot(path='/tmp/mystique/smiley-tdah.png');ferme(A)
    ok('Aucune erreur',not E,E);print(sum(R),'/',len(R));b.close()
