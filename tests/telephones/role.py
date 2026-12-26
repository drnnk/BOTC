# Toucher un rôle dans un indice : sa carte s'ouvre par-dessus, sans quitter la sienne
from playwright.sync_api import sync_playwright
import _ok
import sys,os
U=sys.argv[1];R=[]
def ok(n,c,i=''):R.append(bool(c));print(('OK  ' if c else 'KO  ')+n+('' if c else '  → '+str(i)[:400]),flush=True)
with sync_playwright() as p:
    kw={'proxy':{'server':os.environ['HTTPS_PROXY']}} if U.startswith('https') else {}
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'],**kw);E=[]
    g=b.new_context(viewport={'width':390,'height':800},has_touch=True,is_mobile=True,reduced_motion='reduce').new_page();g.set_default_timeout(12000);g.on('pageerror',lambda e:E.append(str(e)))
    g.goto(U);g.wait_for_timeout(800);g.tap('text=Essayer en solo');g.wait_for_selector('select');v=[x for x in g.locator('select option').all_inner_texts() if x.startswith('Porte-Étoile')][0];g.select_option('select',label=v);g.wait_for_timeout(500);g.tap('button:text-is("Commencer")');g.wait_for_selector('.stage');g.wait_for_timeout(700)
    def carte():g.focus('.holdCard');g.keyboard.press('Enter');g.wait_for_timeout(600)
    carte();g.tap('.sheetTools >> text=Faire mon choix')
    k=0
    while g.locator('.nightPick').count() and k<8:
        s=g.locator('.nightPick select')
        if s.count() and s.is_enabled() and s.input_value()=='':s.select_option(index=1)
        if not g.locator('.nightPick .targets [aria-pressed=true]').count():g.locator('.nightPick .targets button:not([disabled]):not([aria-pressed=true])').first.tap()
        g.wait_for_timeout(250);k+=1
        if g.locator('.nightPick .submit').is_enabled():g.locator('.nightPick .submit').tap();g.wait_for_timeout(500)
    g.wait_for_selector('text=/^Réveil/');g.wait_for_timeout(500);carte()
    L=g.locator('.clue .roleLink');role=L.first.inner_text();h=L.first.bounding_box()['height'];g.screenshot(path='/tmp/mystique/ro0.png')
    ok('Le rôle de l’indice se touche, et c’est écrit',L.count()==1 and h>=48 and 'Touche un rôle pour voir sa carte' in g.inner_text('.cardSheet'),(L.count(),h))
    L.first.tap();g.wait_for_timeout(500);D=g.locator('dialog.roleCard[open]');t=D.inner_text();g.screenshot(path='/tmp/mystique/ro1.png');ok('Sa carte s’ouvre avec le pouvoir et l’exemple',role in t and 'Exemple' in t and len(t)>120,t)
    D.locator('button:text-is("Fermer")').tap();g.wait_for_timeout(300);ok('Fermer : retour sur ma carte',D.count()==0 and g.locator('.cardSheet').count()==1)
    L.first.tap();g.wait_for_timeout(400);g.go_back(wait_until='commit') if False else g.evaluate('history.back()');g.wait_for_timeout(600);ok('Bouton retour : même chose',D.count()==0 and g.locator('.cardSheet').count()==1 and g.locator('.leaveBox').count()==0,(D.count(),g.locator('.cardSheet').count()))
    L.first.tap();g.wait_for_timeout(400);g.touchscreen.tap(195,8);g.wait_for_timeout(300);ok('Toucher à côté la ferme aussi',D.count()==0 and g.locator('.cardSheet').count()==1)
    if not g.locator('.cardSheet').count():carte()
    n=g.locator('.secretScroll .fiction .roleLink').count();ok('Dans l’exemple et les explications aussi',n>=1 and g.locator('.secretScroll .lexicon .roleLink').count()>=2,n)
    g.locator('.secretScroll .fiction .roleLink').first.tap();g.wait_for_timeout(400);x=g.locator('dialog.roleCard[open] .roleLink')
    if x.count():
        x.first.tap();g.wait_for_timeout(400);ok('Une carte ouverte depuis une autre',g.locator('dialog.roleCard[open]').count()==2);g.evaluate('history.back()');g.wait_for_timeout(500);ok('Retour : celle du dessus seulement',g.locator('dialog.roleCard[open]').count()==1)
    g.locator('dialog.roleCard[open] button:text-is("Fermer")').last.tap();g.wait_for_timeout(300)
    def avant(route):
        r=route.fetch();j=r.json()
        if j.get('me'):j['turn']=2;j['step']=j['step']+50;j['me']['scene']='Réveil2'
        route.fulfill(response=r,json=j)
    g.route('**/api/game*',avant);g.wait_for_timeout(2600)
    if not g.locator('.cardSheet').count():carte()
    z=g.locator('.oldClues .roleLink');ok('Nuits d’avant : le rôle se touche encore',z.count()>=1,g.inner_text('.cardSheet')[:300]);z.first.scroll_into_view_if_needed();g.screenshot(path='/tmp/mystique/ro-avant.png');z.first.tap();g.wait_for_timeout(400);ok('… et ouvre sa carte',g.locator('dialog.roleCard[open]').count()==1)
    ok('Aucune erreur',not E,E);print(sum(R),'/',len(R));b.close()
