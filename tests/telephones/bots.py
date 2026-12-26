# Bêta : deux humains et trois bots, du salon jusqu'à la fin
from playwright.sync_api import sync_playwright
import _ok
import sys,os,random,time
U=sys.argv[1];R=[]
def ok(n,c,i=''):R.append(bool(c));print(('OK  ' if c else 'KO  ')+n+('' if c else '  → '+str(i)[:400]),flush=True)
with sync_playwright() as p:
    kw={'proxy':{'server':os.environ['HTTPS_PROXY']}} if U.startswith('https') else {}
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'],**kw);E=[]
    def tel():
        c=b.new_context(viewport={'width':390,'height':800},has_touch=True,is_mobile=True,reduced_motion='reduce');g=c.new_page();g.set_default_timeout(8000);g.on('pageerror',lambda e:E.append(str(e)));g.goto(U);g.wait_for_timeout(700);return g
    def photo(h,n):h.screenshot(path=f'/tmp/mystique/bot{n}.png',full_page=True)
    g=tel();g.tap('text=Ouvrir une séance')
    while g.locator('.count output').inner_text()!='5':g.tap('[aria-label="Un joueur de moins"]')
    g.fill('input[placeholder="Ton prénom"]','David');g.tap('button:text-is("Créer la table")');g.wait_for_selector('.invite .qr');room=g.evaluate('localStorage.botcRoom')
    ok('Seul à la table : 4 bots proposés','Compléter avec 4 bots' in g.inner_text('.fillBots'),g.inner_text('.invite'))
    h=tel();h.goto(U+'?table='+room);h.wait_for_timeout(500);h.fill('input[placeholder="Ton prénom"]','Iris');h.tap('button:text-is("Rejoindre la table")');h.wait_for_selector('.placement');g.wait_for_timeout(2500)
    ok('Une deuxième personne arrive : 3 bots','Compléter avec 3 bots' in g.inner_text('.fillBots'),g.inner_text('.fillBots'));ok('Seul l’hôte peut lancer',h.locator('.fillBots').count()==0)
    g.tap('.invite button.go');g.tap('.chair >> nth=1');g.wait_for_timeout(600);photo(g,0);g.tap('.fillBots button');g.wait_for_timeout(200);photo(g,1)
    ok('Une confirmation avant de fermer la table','plus personne ne pourra rejoindre' in g.inner_text('.fillBots').replace('\n',' '),g.inner_text('.fillBots'));g.tap('.fillBots >> text=Lancer la partie')
    P=[g,h]
    for x in P:x.wait_for_selector('.stageTitle')
    T=lambda x:x.locator('.stageTitle strong').inner_text() if x.locator('.stageTitle strong').count() else '';ok('Partie lancée à 5 chez les deux',all(T(x)=='Nuit 1' and '5 / 5' in x.inner_text('.stageTitle') for x in P),[x.inner_text('.stageTitle') for x in P])
    def ouvre(x):
        if x.locator('.cardSheet').count()==0:x.focus('.holdCard');x.keyboard.press('Enter');x.wait_for_timeout(400)
    def ferme(x):
        if x.locator('.sheetTools >> text=Masquer').count():x.locator('.sheetTools >> text=Masquer').tap();x.wait_for_timeout(350)
    vus={};debut=time.time();fin=False
    def joue(x):
        if x.locator('.tally').count():x.locator('.tally').tap();x.wait_for_timeout(250)
        t=T(x)
        if t.startswith('Nuit'):
            if x.locator('.nightPick').count()==0:
                if x.locator('text=Je me suis trompé').count():return
                ouvre(x)
                if x.locator('.sheetTools >> text=Faire mon choix').count():x.locator('.sheetTools >> text=Faire mon choix').tap();x.wait_for_timeout(300)
                else:ferme(x)
                return
            B=x.locator('.nightPick .submit')
            if B.inner_text().startswith('Choisis'):
                q=x.locator('.nightPick select')
                if q.count() and q.input_value()=='':q.select_option(index=1)
                n=x.locator('.nightPick .targets button:not([disabled]):not([aria-pressed=true])')
                if not x.locator('.nightPick .targets [aria-pressed=true]').count() and n.count():n.nth(random.randrange(n.count())).tap()
            elif B.is_enabled():B.tap()
        elif t.startswith('Réveil'):
            if x.locator('text=C’est noté').count():return
            if x.locator('.advance button').is_enabled():x.locator('.advance button').tap()
            elif 'Ouvre' in x.inner_text('.advance'):ouvre(x);ferme(x)
        elif t.startswith('Jour'):
            if x.locator('.choiceBox').count():
                n=x.locator('.choiceBox .targets button:not([disabled])')
                if x.locator('.choiceBox .submit').is_enabled():x.tap('.choiceBox .submit')
                elif n.count():n.nth(random.randrange(n.count())).tap()
                return
            if 'jour' not in vus:
                x.wait_for_timeout(1000);vus['jour']=x.inner_text('.botTalk') if x.locator('.botTalk').count() else '';photo(x,2);x.wait_for_function("document.querySelectorAll('.botTalk article').length===3&&!document.querySelector('.botTalk .quiet')",timeout=40000);vus['dit']=x.inner_text('.botTalk');photo(x,3);vus['autre']=[y.inner_text('.botTalk') for y in P]
            if x.locator('.advance button').count() and 'noté' not in x.inner_text('.advance button'):x.locator('.advance button').tap()
        elif t=='Nominations':
            if 'noms' not in vus:vus['noms']=x.inner_text('.phaseContent')
            if 'noté' not in x.inner_text('.advance button'):x.locator('.advance button').tap()
        elif t=='Défense':
            if x.locator('.botTalk').count() and 'defense' not in vus:vus['defense']=x.inner_text('.botTalk');photo(x,4)
            a=next((l for l in x.inner_text('.phaseContent').split('\n') if ' nomme ' in l),'');vus.setdefault('accuse',[]).append(a)
            if 'noté' not in x.inner_text('.advance button'):x.locator('.advance button').tap()
        elif t=='Vote':
            vus.setdefault('mains',set()).add(x.locator('.phaseContent').inner_text().count('Main levée'))
            if 'vote' not in vus:vus['vote']=1;x.wait_for_timeout(5000);photo(x,5)
            z=x.locator('.phaseContent button:text-is("Lever la main"), .phaseContent button:text-is("Utiliser mon vote de fantôme")')
            if z.count() and z.is_enabled() and random.random()<.3:z.tap()
    while time.time()-debut<float(os.environ.get('DUREE','420')):
        for x in P:
            if T(x)=='Épilogue':fin=True;break
            try:joue(x)
            except Exception as e:
                # L'écran a pu changer pendant le geste.
                vus['rate']=vus.get('rate',0)+1;dernier=str(e)[:200]
                if vus['rate']>12:raise
        if fin:break
        g.wait_for_timeout(300)
    ok('Le jour, les bots prennent la parole l’un après l’autre','réfléchit' in vus.get('jour',''),vus.get('jour'));ok('Les trois ont parlé, pareil sur les deux téléphones',vus.get('dit','').count('«')>=3 and len(set(vus.get('autre',[0,1])))==1,vus.get('autre'));print('     ',vus.get('dit','').replace('\n',' | '))
    ok('Partie jouée jusqu’au bout',fin,[T(x) for x in P])
    if fin:
        g.wait_for_timeout(2500);ok('Fin sur les deux téléphones, bots signalés',all(T(x)=='Épilogue' and x.inner_text('.revealed').count('· bot')==3 for x in P),[x.inner_text('.phaseContent')[:200] for x in P]);photo(g,6)
    print('     ',round(time.time()-debut),'s · accusations',len(set(vus.get('accuse',[]))),'· gestes manqués',vus.get('rate',0));ok('Aucune erreur',not E,E);print(sum(R),'/',len(R));b.close()
