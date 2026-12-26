# Discussion : bougies, signal à chaque personne prête, compte à rebours, retour à table
from playwright.sync_api import sync_playwright
import _ok
import sys,os,uuid,re
U=sys.argv[1];R=[]
def ok(n,c,i=''):R.append(bool(c));print(('OK  ' if c else 'KO  ')+n+('' if c else '  → '+str(i)[:300]),flush=True)
with sync_playwright() as p:
    kw={'proxy':{'server':os.environ['HTTPS_PROXY']}} if U.startswith('https') else {}
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'],**kw);E=[]
    def tel():
        c=b.new_context(viewport={'width':390,'height':800},has_touch=True,is_mobile=True);g=c.new_page();g.set_default_timeout(15000);g.on('pageerror',lambda e:E.append(str(e)));return g
    g=tel();g.goto(U);api=lambda k,op,v,room,step:g.evaluate("async a=>(await fetch('/api/game',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(a)})).json()",{'key':k,'op':op,'value':v,'room':room,'step':step,'demo':False,'mask':4,'places':5})
    K=[str(uuid.uuid4()) for _ in range(5)];N=['Léa','Tom','Zoé','Max','Inès'];r=api(K[0],'join','Léa','',0);room=r['room']
    for i in range(1,5):r=api(K[i],'join',N[i],room,r['step'])
    for i in range(5):r=api(K[i],'place',str(i+1),room,r['step'])
    for i in range(5):r=api(K[i],'ready',r['layout'],room,r['step'])
    V=lambda i:api(K[i],'','',room,0)
    for _ in range(3):
        for i in range(5):
            v=V(i)
            if v['phase']!='Nuit':break
            if v['choices']:api(K[i],'select',','.join(map(str,v['choices'][:v['needed']])),room,v['step'])
            elif not v['me']['rode']:api(K[i],'suspect',f"{v['turn']}:{(i+1)%5}",room,v['step'])
    s=V(0)['step']
    for i in range(5):api(K[i],'pass','yes',room,s)
    H=[]
    for i in (3,4):
        h=tel();h.add_init_script(f"localStorage.botcKey='{K[i]}';localStorage.botcRoom='{room}';window.__v=[];navigator.vibrate=x=>{{__v.push(x);return true}}");h.goto(U);h.wait_for_selector('.candles');H.append(h)
    A,B=H;ok('Trois bougies à cinq vivants',A.locator('.candles svg').count()==3,A.locator('.candles svg').count());ok('« Levez-vous »','Levez-vous' in A.inner_text('.phaseContent'));A.wait_for_timeout(2500);A.screenshot(path='/tmp/mystique/a0.png')
    y=A.locator('.advance button').bounding_box();d=A.locator('.cardDock').bounding_box();z=A.locator('.alliesLine').bounding_box();ok('Rappel du Mal visible le jour 1',z['y']+z['height']<=d['y'],(z,d['y']));ok('Le bouton reste visible',y['y']+y['height']<d['y'],(y,d))
    s=V(0)['step'];api(K[0],'whisper','3',room,s);A.wait_for_selector('.callToast');t=A.inner_text('.callToast');ok('1 personne prête : signalé, sans prénom',t=='1 personne attend les nominations' and not any(n in t for n in N),t);A.screenshot(path='/tmp/mystique/a1.png');ok('Vibration',A.evaluate('__v.length')==1,A.evaluate('__v'))
    A.wait_for_timeout(5000);api(K[1],'whisper','3',room,s);A.wait_for_selector('.callToast');ok('2 personnes : signalé','2 personnes' in A.inner_text('.callToast'));ok('Pas encore de compte à rebours',A.locator('.gather').count()==0)
    A.wait_for_timeout(5000);api(K[2],'whisper','3',room,s);A.wait_for_selector('.gather');B.wait_for_selector('.gather');A.wait_for_timeout(300);sec=lambda h:int(h.inner_text('.gather strong').split(':')[0])*60+int(h.inner_text('.gather strong').split(':')[1]);ok('3 sur 5 : une minute lancée partout',sec(A)>54 and abs(sec(A)-sec(B))<=1,(sec(A),sec(B)));ok('Rappel','Retour à la table' in A.inner_text('.callToast'));A.screenshot(path='/tmp/mystique/a2.png')
    A.wait_for_timeout((sec(A)-8)*1000);A.screenshot(path='/tmp/mystique/a3.png');ok('Avant zéro, toujours la discussion','Jour' in A.inner_text('.stageTitle strong'))
    A.wait_for_timeout(10500);ok('À zéro : nominations partout',A.inner_text('.stageTitle strong')=='Nominations' and B.inner_text('.stageTitle strong')=='Nominations',A.inner_text('.stageTitle strong'));x=A.inner_text('.phaseContent');ok('« À vos places », puis la rumeur','À vos places' in x and re.search(r'disent que\s+Max\s+est louche',x),x);A.screenshot(path='/tmp/mystique/a4.png')
    ok('Aucune erreur',not E,E);b.close()
print(sum(R),'/',len(R))
