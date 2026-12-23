# Une table à 5 téléphones : mêmes gestes, même moment, rumeur, smileys
from playwright.sync_api import sync_playwright
import sys,os,re,time
U=sys.argv[1];R=[]
def ok(n,c,i=''):R.append(bool(c));print(('OK  ' if c else 'KO  ')+n+('' if c else '  → '+str(i)[:400]),flush=True)
with sync_playwright() as p:
    kw={'proxy':{'server':os.environ['HTTPS_PROXY']}} if U.startswith('https') else {}
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'],**kw);E=[];P=[]
    def tel():
        c=b.new_context(viewport={'width':390,'height':800},has_touch=True,is_mobile=True,reduced_motion='reduce');g=c.new_page();g.set_default_timeout(15000);g.on('pageerror',lambda e:E.append(str(e)));g.goto(U);g.wait_for_timeout(700);return g
    N=['Eva','Zoé','Tom','Léa','Max'];g=tel();P.append(g);g.tap('text=Ouvrir une séance')
    while g.locator('.count output').inner_text()!='5':g.tap('[aria-label="Un joueur de moins"]')
    g.fill('input[placeholder="Ton prénom"]','Eva');g.tap('button:text-is("Créer la table")');g.wait_for_selector('.invite .qr');room=g.evaluate('localStorage.botcRoom');g.tap('.invite button.go')
    for n in N[1:]:
        h=tel();h.goto(U+'?table='+room);h.wait_for_timeout(500);h.fill('input[placeholder="Ton prénom"]',n);h.tap('button:text-is("Rejoindre la table")');h.wait_for_selector('.placement');P.append(h)
    for i,h in enumerate(P):h.tap(f'.chair >> nth={i}');h.wait_for_timeout(500)
    g.wait_for_timeout(2300)
    for h in P:h.locator('button:text-is("C’est bon pour moi")').tap();h.wait_for_timeout(400)
    for h in P:h.wait_for_selector('.stageTitle')
    T=lambda h:h.locator('.stageTitle strong').inner_text();debut=time.time()
    ok('Nuit 1 partout',all(T(h)=='Nuit 1' for h in P),[T(h) for h in P])
    def ouvre(h):h.focus('.holdCard');h.keyboard.press('Enter');h.wait_for_timeout(350)
    def ferme(h):
        if h.locator('.sheetTools >> text=Masquer').count():h.locator('.sheetTools >> text=Masquer').tap();h.wait_for_timeout(350)
    F=[];Q=[]
    for i,h in enumerate(P):
        ouvre(h);
        if i==0:ok('La nuit aussi, les smileys sont là',h.locator('.smileyBar').count()==1)
        h.locator('.sheetTools >> text=Faire mon choix').tap();h.wait_for_timeout(300)
        F.append(h.evaluate("[...document.querySelectorAll('.nightPick button,.nightPick select,.nightPick .cells')].map(e=>{const r=e.getBoundingClientRect();return [e.className.replace('targets',''),r.x|0,r.y|0,r.width|0,r.height|0].join()})"));Q.append(h.locator('.nightPick strong').first.inner_text())
        if i<2:h.screenshot(path=f'/tmp/mystique/p{i}.png')
    ok('Même panneau au pixel près chez les cinq',all(f==F[0] for f in F),[[a for a,b in zip(f,F[0]) if a!=b] for f in F]);print('    ',Q)
    S=lambda h:h.locator('.nightPick .submit')
    for i,h in enumerate(P):
        k=0
        while S(h).inner_text().startswith('Choisis') and k<6:
            c=h.locator('.nightPick .targets button:not([disabled]):not([aria-pressed=true])').first;c.tap();k+=1;h.wait_for_timeout(120)
        if i==0:h.wait_for_timeout(500);h.screenshot(path='/tmp/mystique/p2.png')
        ok(f'{N[i]} : deux touches, puis on attend',k==2 and S(h).is_disabled() and 'On attend' in S(h).inner_text(),(k,S(h).inner_text()))
        if i<4:h.wait_for_timeout(300)
    allume={}
    while len(allume)<5 and time.time()-debut<60:
        for i,h in enumerate(P):
            if i not in allume and S(h).is_enabled():allume[i]=time.time()
        P[0].wait_for_timeout(60)
    ok('« Valider » s’allume partout presque ensemble (écart ≤ 2,5 s)',len(allume)==5 and max(allume.values())-min(allume.values())<=2.5,round(max(allume.values())-min(allume.values()),2) if allume else '');print('     écart',round(max(allume.values())-min(allume.values()),2),'s · délai',round(min(allume.values())-debut,1),'s');P[0].screenshot(path='/tmp/mystique/p3.png')
    # Se tromper : une croix par case, puis « refaire mon choix » après avoir validé
    h=P[1];C=h.locator('.nightPick .cells button');nom=C.nth(1).inner_text();C.first.tap();h.wait_for_timeout(250)
    ok('La croix n’efface que sa case',C.first.is_disabled() and C.nth(1).inner_text()==nom,C.all_inner_texts());h.locator('.nightPick .targets button:not([disabled]):not([aria-pressed=true])').last.tap();h.wait_for_timeout(250);ok('… et on peut revalider sans attendre les autres',S(h).is_enabled())
    D=[]
    for i,h in enumerate(P):
        S(h).tap();h.wait_for_timeout(500)
        if i<4:
            ferme(h);u=h.locator('button:has-text("Je me suis trompé")');ok(f'{N[i]} : « Je me suis trompé » proposé',u.count()==1);D.append(h.evaluate("(()=>{const r=[...document.querySelectorAll('button')].find(b=>b.innerText.includes('trompé')).getBoundingClientRect();return [r.x|0,r.width|0,r.height|0].join()})()"))
        if i==2:
            h.screenshot(path='/tmp/mystique/p9.png');u.tap();h.wait_for_selector('.nightPick');h.wait_for_timeout(400);ok('Annulé : cases vides, à refaire',all(x.endswith('…') for x in h.locator('.cells button').all_inner_texts()) and u.count()==0 and P[0].locator('.nightPick').count()==0,h.locator('.cells button').all_inner_texts());h.screenshot(path='/tmp/mystique/p10.png')
            for _ in range(2):h.locator('.nightPick .targets button:not([disabled]):not([aria-pressed=true])').last.tap();h.wait_for_timeout(150)
            S(h).tap();h.wait_for_timeout(500);ferme(h)
        if i<4:ok('… la nuit attend la dernière validation',T(h)=='Nuit 1')
    for _ in range(12):
        P[0].wait_for_timeout(600)
        if all(T(h)=='Réveil 1' for h in P):break
    ok('« Je me suis trompé » : même bouton pour tous',len(set(D))==1,D);ok('Réveil partout',all(T(h)=='Réveil 1' for h in P),[T(h) for h in P]);A=lambda h:h.locator('.advance button')
    ok('Réveil : il faut d’abord ouvrir sa carte',all(A(h).is_disabled() and 'Ouvre d’abord' in A(h).inner_text() for h in P),[A(h).inner_text() for h in P])
    for i,h in enumerate(P):
        ouvre(h);h.wait_for_timeout(300);ferme(h)
        if i==3:ok('Réveil : on attend le dernier',A(P[0]).is_disabled() and 'On attend' in A(P[0]).inner_text(),A(P[0]).inner_text())
    for h in P:h.wait_for_selector('.advance button:not([disabled])')
    ok('« Passer au jour » s’allume chez tous',all(A(h).inner_text()=='Passer au jour' for h in P),[A(h).inner_text() for h in P])
    for h in P:A(h).tap();h.wait_for_timeout(300)
    for _ in range(10):
        P[0].wait_for_timeout(600)
        if all(T(h)=='Jour 1' for h in P):break
    ok('Jour 1 partout',all(T(h)=='Jour 1' for h in P),[T(h) for h in P]);P[0].screenshot(path='/tmp/mystique/p4.png')
    h=P[2];ouvre(h);h.wait_for_timeout(300);h.screenshot(path='/tmp/mystique/p5.png');h.locator('.smileyBar button >> nth=3').tap();h.wait_for_timeout(300);ok('Un smiley, puis pause',h.locator('.smileyBar button >> nth=0').is_disabled() and h.locator('.cardSheet').count()==1)
    h.wait_for_timeout(6500);ok('Carte ouverte : aucun smiley par-dessus',h.locator('.smileySky b').count()==0);ferme(h);h.wait_for_timeout(250);seul=0
    for _ in range(12):seul=max(seul,h.locator('.smileySky b').count());h.wait_for_timeout(80)
    ok('Carte refermée : il s’envole',seul==1,seul);ouvre(h);h.locator('.smileyBar button >> nth=1').tap();h.wait_for_timeout(200);ferme(h)
    vu=set();t0=time.time()
    while len(vu)<5 and time.time()-t0<12:
        for i,q in enumerate(P):
            if i not in vu and q.locator('.smileySky b').count():vu.add(i);(i==0 and q.screenshot(path='/tmp/mystique/p6.png'))
        P[0].wait_for_timeout(60)
    ok('Le smiley s’envole sur les cinq téléphones',len(vu)==5,vu);ferme(h)
    for i,h in enumerate(P):
        A(h).tap();h.wait_for_selector('.choiceBox');
        if i==0:h.screenshot(path='/tmp/mystique/p7.png')
        cible='Max' if i<3 else ('Eva' if i==3 else 'Zoé');h.locator('.choiceBox .targets button').filter(has_text=cible).tap();h.locator('.choiceBox .submit').tap();h.wait_for_timeout(500)
        if i<4:ok(f'{N[i]} : c’est noté, rien n’est dit','C’est noté' in A(h).inner_text() and 'louche' not in h.locator('body').inner_text(),A(h).inner_text())
    P[0].wait_for_timeout(2600);txt=[h.locator('.phaseContent').inner_text() for h in P]
    ok('Nominations : la rumeur tombe partout, sans chiffre',all(re.search(r'Les bruits de couloir disent que\s+Max\s+est louche',t) for t in txt),txt[0]);P[0].screenshot(path='/tmp/mystique/p8.png')
    ok('Aucune erreur',not E,E);b.close()
print(sum(R),'/',len(R))
