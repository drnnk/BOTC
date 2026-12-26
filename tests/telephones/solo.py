# Une partie solo entière, de l'accueil à la fin, sur un seul téléphone
from playwright.sync_api import sync_playwright
import _ok
import sys,os,re
U=sys.argv[1];R=[]
def ok(n,c,i=''):R.append(bool(c));print(('OK  ' if c else 'KO  ')+n+('' if c else '  → '+str(i)[:300]),flush=True)
with sync_playwright() as p:
    kw={'proxy':{'server':os.environ['HTTPS_PROXY']}} if U.startswith('https') else {}
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'],**kw);E=[]
    g=b.new_context(viewport={'width':390,'height':770},has_touch=True,is_mobile=True,reduced_motion='reduce').new_page();g.set_default_timeout(12000);g.on('pageerror',lambda e:E.append(str(e)))
    g.goto(U);g.tap('text=Essayer en solo');g.tap('button:text-is("Commencer")');g.wait_for_selector('.stage')
    T=lambda:g.locator('.stageTitle strong').inner_text();vus=[]
    libre=lambda s:g.locator(s).count() and g.locator(s).first.is_visible() and g.locator(s).first.is_enabled()
    for tour in range(140):
        t=T()
        if t=='Épilogue':break
        if not vus or vus[-1]!=t:
            vus.append(t)
            if t=='Jour 1':
                g.wait_for_timeout(600);g.screenshot(path='/tmp/mystique/solo-jour.png');x=g.inner_text('.phaseContent')
                ok('Jour : des bougies, comme en vrai',g.locator('.candles svg').count()>0);ok('Jour : on ne me dit pas d’aller parler à des robots','Levez-vous' not in x and 'passe aux nominations' in x,x[:120])
                y=g.locator('.advance button').bounding_box();d=g.locator('.cardDock').bounding_box();ok('Le bouton reste visible sans défiler',y['y']+y['height']<d['y'],(y,d))
            if t=='Défense' and 'Défense' not in vus[:-1]:g.wait_for_timeout(400);g.screenshot(path='/tmp/mystique/solo-defense.png');ok('Défense : l’aide parle de la vraie partie','passe au vote' in g.inner_text('.coach'),g.inner_text('.coach'))
        if g.locator('.choiceBox').count():
            for k in range(4):
                if libre('.choiceBox .submit'):break
                n=g.locator('.choiceBox .targets button:not([disabled]):not([aria-pressed=true])')
                if n.count():n.nth(k%n.count()).tap();g.wait_for_timeout(120)
                s=g.locator('.choiceBox select')
                if s.count() and not s.first.input_value():s.first.select_option(index=1)
            if libre('.choiceBox .submit'):g.tap('.choiceBox .submit');g.wait_for_timeout(500)
            continue
        if t.startswith('Nuit') or t.startswith('Réveil') and 'Ouvre d’abord' in g.inner_text('.phaseContent'):
            if not g.locator('.cardSheet').count():g.focus('.holdCard');g.keyboard.press('Enter');g.wait_for_timeout(300)
            f=g.locator('.sheetTools >> text=Faire mon choix')
            if f.count():f.tap()
            elif g.locator('.sheetTools .dark').count():g.tap('.sheetTools .dark')
            g.wait_for_timeout(500);continue
        for s in ('button:has-text("Laisser un bot accuser")','button:text-is("Passer sans nommer")','button:has-text("Voter pour")','button:has-text("Utiliser mon vote")','button:text-is("Voir le résultat")','.advance button'):
            if libre(s):g.locator(s).first.tap();break
        g.wait_for_timeout(450)
        if g.locator('.tally').count():g.tap('.tally');g.wait_for_timeout(150)
    ok('La partie va jusqu’au bout',T()=='Épilogue',(T(),vus[-8:]));ok('Nuit, réveil, jour, nominations, défense et vote sont passés',all(any(v.startswith(k) for v in vus) for k in ('Nuit','Réveil','Jour','Nominations','Défense','Vote')),vus)
    g.wait_for_timeout(900);J=g.locator('.revealed > details > summary');ok('Fin : tous les joueurs se touchent',J.count()==7 and not g.locator('.revealed .bio').first.is_visible(),J.count());g.screenshot(path='/tmp/mystique/fin1.png')
    J.nth(2).tap();g.wait_for_timeout(500);ouvert=g.locator('.revealed > details[open] .bio');role=J.nth(2).locator('strong').inner_text();ok('… et son pouvoir s’explique',ouvert.count()==1 and role in ouvert.inner_text() and len(ouvert.inner_text())>60,role);J.nth(2).scroll_into_view_if_needed();g.screenshot(path='/tmp/mystique/fin2.png')
    J.nth(4).tap();g.wait_for_timeout(400);ok('Une seule carte ouverte à la fois',g.locator('.revealed > details[open]').count()==1)
    ok('Aucune erreur',not E,E);print(sum(R),'/',len(R));b.close()
