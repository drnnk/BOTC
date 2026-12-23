# Test PC : cinq téléphones côte à côte
from playwright.sync_api import sync_playwright
import sys,os
U=sys.argv[1];R=[]
def ok(n,c,i=''):R.append(bool(c));print(('OK  ' if c else 'KO  ')+n+('' if c else '  → '+str(i)[:400]),flush=True)
with sync_playwright() as p:
    kw={'proxy':{'server':os.environ['HTTPS_PROXY']}} if U.startswith('https') else {}
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'],**kw);g=b.new_page(viewport={'width':1720,'height':1000});g.set_default_timeout(9000);E=[];g.on('pageerror',lambda e:E.append(str(e)));g.goto(U+'?test=5&mask=4');g.wait_for_selector('.board');g.wait_for_timeout(800)
    B=lambda i:g.locator('.board').nth(i);T=lambda:g.locator('.stageTitle strong').first.inner_text()
    ok('« À toi » chez les cinq',g.locator('.seatTitle >> text=À toi').count()==5)
    g.click('text=Afficher les rôles');g.wait_for_timeout(1500);n=g.locator('.sheetTools >> text=Faire mon choix').count();ok('« Faire mon choix » chez les cinq',n==5,n);g.screenshot(path='/tmp/mystique/c0.png')
    for i in range(5):B(i).locator('.sheetTools >> text=Faire mon choix').click();g.wait_for_timeout(250)
    ok('Cinq panneaux ouverts en même temps',g.locator('.nightPick').count()==5,g.locator('.nightPick').count())
    F=g.evaluate("[...document.querySelectorAll('.board')].map(b=>{const o=b.getBoundingClientRect();return [...b.querySelectorAll('.nightPick button,.nightPick .cells')].map(e=>{const r=e.getBoundingClientRect();return [Math.round(r.x-o.x),Math.round(r.y-o.y),Math.round(r.width),Math.round(r.height)].join()}).join('|')})")
    ok('Panneaux identiques au pixel près',len(set(F))==1,F);g.screenshot(path='/tmp/mystique/c1.png')
    for i in range(5):
        for k in range(2):B(i).locator('.nightPick .targets button:not([disabled]):not([aria-pressed=true])').first.click();g.wait_for_timeout(120)
        if i==3:ok('4 prêts : « Valider » éteint partout',all(B(j).locator('.nightPick .submit').is_disabled() for j in range(5)),B(0).locator('.nightPick .submit').inner_text())
    g.wait_for_timeout(400);ok('5 prêts : « Valider » allumé partout',all(B(j).locator('.nightPick .submit').is_enabled() for j in range(5)),[B(j).locator('.nightPick .submit').inner_text() for j in range(5)]);g.screenshot(path='/tmp/mystique/c2.png')
    for i in range(5):B(i).locator('.nightPick .submit').click();g.wait_for_timeout(250)
    g.wait_for_timeout(600);ok('Réveil',T()=='Réveil 1',T())
    for i in range(5):
        if B(i).locator('.cardSheet').count()==0:B(i).locator('.holdCard').focus();g.keyboard.press('Enter');g.wait_for_timeout(300)
        B(i).locator('.sheetTools >> text=Masquer').click();g.wait_for_timeout(700)
    A=[B(i).locator('.advance button').inner_text() for i in range(5)];ok('Cartes lues : « Passer au jour » partout',A==['Passer au jour']*5,A)
    for i in range(5):B(i).locator('.advance button').click();g.wait_for_timeout(200)
    g.wait_for_timeout(500);ok('Jour',T()=='Jour 1',T())
    if B(1).locator('.cardSheet').count()==0:B(1).locator('.holdCard').focus();g.keyboard.press('Enter');g.wait_for_timeout(400)
    for i in range(5):
        if i!=1 and B(i).locator('.cardSheet').count():B(i).locator('.sheetTools >> text=Masquer').click();g.wait_for_timeout(500)
    B(1).locator('.smileyBar button >> nth=3').click();g.wait_for_timeout(200);B(1).locator('.sheetTools >> text=Masquer').click();vu=0
    for _ in range(80):
        vu=max(vu,g.locator('.phoneGlass .smileySky b').count())
        if vu>=5:break
        g.wait_for_timeout(100)
    g.wait_for_timeout(900);g.screenshot(path='/tmp/mystique/c3.png');ok('Smiley sur les cinq téléphones',vu==5,vu)
    if B(1).locator('.cardSheet').count():B(1).locator('.sheetTools >> text=Masquer').click();g.wait_for_timeout(700)
    for i in range(5):
        B(i).locator('.advance button').click();g.wait_for_timeout(200);B(i).locator('.choiceBox .targets button:not([disabled])').nth(0 if i else 1).click();B(i).locator('.choiceBox .submit').click();g.wait_for_timeout(250)
    g.wait_for_timeout(500);ok('Nominations, avec la rumeur',T()=='Nominations' and g.locator('.headline',has_text='bruits de couloir').count()==5,(T(),g.locator('.headline').all_inner_texts()));g.screenshot(path='/tmp/mystique/c4.png')
    ok('Aucune erreur',not E,E);b.close()
print(sum(R),'/',len(R))
