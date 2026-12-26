# Plaidoirie : huit bougies, une par minute
from playwright.sync_api import sync_playwright
import _ok
import sys,os,re
U=sys.argv[1];R=[]
def ok(n,c,i=''):R.append(bool(c));print(('OK  ' if c else 'KO  ')+n+('' if c else '  → '+str(i)[:300]),flush=True)
with sync_playwright() as p:
    kw={'proxy':{'server':os.environ['HTTPS_PROXY']}} if U.startswith('https') else {}
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'],**kw);E=[]
    def tel():
        c=b.new_context(viewport={'width':390,'height':800},has_touch=True,is_mobile=True);g=c.new_page();g.set_default_timeout(15000);g.on('pageerror',lambda e:E.append(str(e)));return g
    # une vraie table à 5, menée par l'API ; deux téléphones regardent
    import json,uuid
    g=tel();g.goto(U);api=lambda k,op,v,room,step:g.evaluate("async a=>(await fetch('/api/game',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(a)})).json()",{'key':k,'op':op,'value':v,'room':room,'step':step,'demo':False,'mask':4,'places':5})
    K=[str(uuid.uuid4()) for _ in range(5)];N=['Léa','Tom','Zoé','Max','Inès'];r=api(K[0],'join','Léa','',0);room=r['room']
    for i in range(1,5):r=api(K[i],'join',N[i],room,r['step'])
    for i in range(5):r=api(K[i],'place',str(i+1),room,r['step'])
    for i in range(5):r=api(K[i],'ready',r['layout'],room,r['step'])
    def V(i):return api(K[i],'','',room,0)
    for _ in range(3):
        for i in range(5):
            v=V(i)
            if v['phase']!='Nuit':break
            if v['choices']:api(K[i],'select',','.join(map(str,v['choices'][:v['needed']])),room,v['step'])
            elif not v['me']['rode']:api(K[i],'suspect',f"{v['turn']}:{(i+1)%5}",room,v['step'])
    for ph in ('Réveil','Discussion'):
        s=V(0)['step']
        for i in range(5):api(K[i],'pass' if ph=='Réveil' else 'whisper','yes' if ph=='Réveil' else str((i+1)%5),room,s)
    v=V(2);print('    phase',v['phase']);r=api(K[2],'nom','3',room,v['step']);ok('Défense en cours',r['phase']=='Défense',r['phase'])
    H=[]
    for i in (3,0):
        h=tel();h.add_init_script(f"localStorage.botcKey='{K[i]}';localStorage.botcRoom='{room}'");h.goto(U);h.wait_for_selector('.plea');H.append(h)
    sec=lambda h:(lambda x:int(x.split(':')[0])*60+int(x.split(':')[1]))(h.inner_text('.plea strong'))
    ok('Huit bougies, même temps sur les deux téléphones',H[0].locator('.candles svg').count()==8 and abs(sec(H[0])-sec(H[1]))<=1,(sec(H[0]),sec(H[1])))
    ok('Chacun sa phrase','C’est à toi' in H[0].inner_text('.plea') and 'La parole est à Max' in H[1].inner_text('.plea'),H[1].inner_text('.plea'))
    y=H[1].locator('.advance button').bounding_box();d=H[1].locator('.cardDock').bounding_box();ok('« Passer au vote » reste visible',y['y']+y['height']<d['y'],(y,d))
    bas=lambda h,i:h.locator('.candles .melt').nth(i).evaluate("e=>new DOMMatrix(getComputedStyle(e).transform).f")
    a=bas(H[1],0);H[1].wait_for_timeout(4000);b1=bas(H[1],0);ok('La première fond en continu, les autres attendent',3<b1-a<5 and bas(H[1],1)==0,(a,b1,bas(H[1],1)))
    H[1].wait_for_timeout(max(0,(24-sec(H[1]))*1000));H[1].screenshot(path='/tmp/mystique/g0.png')
    H[1].wait_for_timeout(max(0,(61-sec(H[1]))*1000)+300);H[1].screenshot(path='/tmp/mystique/g1.png');ok('Après une minute : 1 consumée, la 2e brûle',H[1].locator('.candles .burnt').count()==1 and H[1].locator('.candles .burning').count()==1 and bas(H[1],0)>57,(H[1].locator('.candles .burnt').count(),bas(H[1],0)))
    ok('Rien ne se lance',V(0)['phase']=='Défense');H[1].reload();H[1].wait_for_selector('.candles');H[1].wait_for_timeout(600);ok('Rechargement : on reprend au bon endroit',H[1].locator('.candles .burnt').count()==1 and abs(sec(H[1])-sec(H[0]))<=1)
    ok('Aucune erreur',not E,E);b.close()
print(sum(R),'/',len(R))
