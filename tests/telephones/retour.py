# Bouton retour : go_back() du navigateur = popstate, comme la touche Android
from playwright.sync_api import sync_playwright
import _ok
import sys,os
U=sys.argv[1];R=[]
def ok(n,c,i=''):R.append(bool(c));print(('OK  ' if c else 'KO  ')+n+('' if c else '  → '+str(i)[:300]),flush=True)
with sync_playwright() as p:
    kw={'proxy':{'server':os.environ['HTTPS_PROXY']}} if U.startswith('https') else {}
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'],**kw);E=[]
    def tel(u=U):
        c=b.new_context(viewport={'width':390,'height':800},has_touch=True,is_mobile=True,reduced_motion='reduce');g=c.new_page();g.set_default_timeout(9000);g.on('pageerror',lambda e:E.append(str(e)));g.goto('data:text/html,<p>AVANT</p>');g.goto(u);g.wait_for_timeout(900);g.evaluate('window.__vie=1');return g
    dos=lambda g:(g.evaluate('setTimeout(()=>history.back(),0)'),g.wait_for_timeout(500));dehors=lambda g:g.url.startswith('data:');vie=lambda g:not dehors(g) and g.evaluate('window.__vie===1');box=lambda g:g.locator('.leaveBox').count()
    g=tel();g.tap('text=Rejoindre une séance');dos(g);ok('Rejoindre → retour : accueil',g.locator('text=Ouvrir une séance').count()==1 and vie(g))
    g.wait_for_timeout(400);dos(g);ok('Accueil → retour : quitte directement',dehors(g),g.url)
    g=tel();g.tap('text=Ouvrir une séance');g.fill('input[placeholder="Ton prénom"]','Eva');g.tap('button:text-is("Créer la table")');g.wait_for_selector('.invite .qr');room=g.evaluate('localStorage.botcRoom');g.tap('.invite button.go');H=lambda:g.locator('main h2').first.inner_text()
    dos(g);a=H();dos(g);ok('Salon : recule d’un écran à chaque appui',(a,H())==('Invite ta table','Réglages de la table') and vie(g),(a,H()))
    h=tel(U+'?table='+room);h.fill('input[placeholder="Ton prénom"]','Lou');h.tap('button:text-is("Rejoindre la table")');h.wait_for_selector('.placement');h.wait_for_timeout(2300)
    h.tap('.chair >> nth=3');h.wait_for_timeout(500);dos(h);ok('Invité : question au milieu',box(h)==1 and 'sera libérée' in h.locator('.leaveBox').inner_text() and vie(h));h.screenshot(path='/tmp/mystique/b0.png');h.tap('.leaveBox >> text=Rester');h.wait_for_timeout(300);ok('Rester : toujours à table',box(h)==0 and h.locator('.placement').count()==1)
    dos(h);dos(h);ok('Deux retours de suite : quitte vraiment',dehors(h),h.url)
    s=tel();s.tap('text=Essayer en solo');s.tap('button:text-is("Commencer")');s.wait_for_selector('.stageTitle');s.wait_for_timeout(300)
    s.focus('.holdCard');s.keyboard.press('Enter');s.wait_for_timeout(500);s.tap('.secretScroll h3');dos(s);ok('Carte ouverte → retour : elle se ferme',s.locator('.cardSheet').count()==0 and box(s)==0 and vie(s))
    s.tap('[aria-label=Menu]');dos(s);ok('Menu ouvert → retour : il se ferme',s.locator('section.drawer').count()==0 and box(s)==0)
    s.tap('.miniTable');s.wait_for_timeout(300);dos(s);ok('Grande table → retour : elle se range',s.locator('.salon.tucked').count()==1 and box(s)==0)
    s.tap('.stageTitle');dos(s);ok('Rien d’ouvert → retour : question',box(s)==1 and 'Ta place est gardée' in s.locator('.leaveBox').inner_text());s.screenshot(path='/tmp/mystique/b1.png');s.tap('.leaveBox >> text=Continuer');s.wait_for_timeout(300);dos(s);ok('Continuer puis retour : la question revient, on ne sort pas',box(s)==1 and vie(s))
    s.tap('.leaveBox button:text-is("Faire une pause")');s.wait_for_timeout(700);ok('Pause : accueil, avec « Reprendre la partie »',s.locator('text=Reprendre la partie').count()==1 and vie(s));s.tap('text=Reprendre la partie');s.wait_for_selector('.stageTitle');ok('… et la partie reprend',True)
    s.tap('.stageTitle');dos(s);dos(s);ok('En partie, deux retours : quitte vraiment',dehors(s),s.url)
    s.goto(U);s.wait_for_selector('.stageTitle');ok('Revenir sur le site : directement dans la partie',True)
    # Nominations : « Passer » visible sans défiler, même après un vote
    import re,json;Q={q[2]:q for q in json.load(open('/home/claude/botc/public/gazette.json'))};T=lambda:s.locator('.stageTitle strong').inner_text();voted=False
    for k in range(60):
        t=T()
        if t.startswith('Nuit') or t.startswith('Réveil'):
            if s.locator('.advance button').count() and s.locator('.advance button').is_enabled():s.click('.advance button');s.wait_for_timeout(500);continue
            s.focus('.holdCard');s.keyboard.press('Enter');s.wait_for_timeout(350);q=s.locator('.sheetTools >> text=Faire mon choix')
            if q.count():
                q.click();s.wait_for_timeout(200);m=s.locator('.choiceBox .submit');j=0
                if not globals().get('vu1'):
                    globals()['vu1']=1;s.go_back();s.wait_for_timeout(300);ok('Retour : le panneau de la nuit se ferme',s.locator('.choiceBox').count()==0 and s.locator('.leaveBox').count()==0)
                    s.focus('.holdCard');s.keyboard.press('Enter');s.wait_for_timeout(350);s.mouse.click(5,400);q.click();s.wait_for_timeout(200)
                while s.locator('.nightPick').count() and j<8:
                    s.locator('.choiceBox .targets button:not([disabled]):not([aria-pressed=true])').first.click();j+=1;s.wait_for_timeout(150);m.click();s.wait_for_timeout(500)
            z='.cardSheet .gazette' if t.startswith('Réveil') else '.phaseContent .gazette'
            if t.startswith('Nuit') and s.locator('.sheetTools >> text=Masquer').count():s.locator('.sheetTools >> text=Masquer').click();s.wait_for_timeout(300)
            if s.locator(z+' .ask').count():
                q=s.locator(z+' .ask').inner_text();s.locator(z+' .answers button').filter(has_text=re.compile('^'+re.escape(Q[q][3])+'$')).click();s.wait_for_timeout(500)
            if s.locator('.sheetTools >> text=Masquer').count():s.locator('.sheetTools >> text=Masquer').click()
        elif t=='Nominations':
            if s.locator('.voteMap').count():voted=True;break
            if s.locator('text=Nommer une personne').count():s.click('text=Nommer une personne');s.click('.targets button >> nth=4');s.click('.submit')
            else:s.click('.advance button')
        elif t.startswith('Jour'):
            s.click('.advance button');s.wait_for_selector('.choiceBox')
            if not globals().get('vu2'):
                globals()['vu2']=1;s.go_back();s.wait_for_timeout(300);ok('Retour : le panneau de la rumeur se ferme',s.locator('.choiceBox').count()==0 and s.locator('.leaveBox').count()==0);s.click('.advance button')
            s.locator('.choiceBox .targets button:not([disabled])').first.click();s.click('.choiceBox .submit')
        else:s.locator('.advance button:not(.dark),button:has-text("Voter pour"),button:has-text("Utiliser mon vote"),button:has-text("Voir le résultat")').first.click()
        s.wait_for_timeout(500)
    ok('Après le vote : la table s’ouvre avec les flèches',s.locator('.tally').count()==1);s.go_back();s.wait_for_timeout(300);ok('Retour : la table se referme',s.locator('.tally').count()==0)
    s.evaluate('scrollTo(0,0)');s.wait_for_timeout(300);s.screenshot(path='/tmp/mystique/b2.png')
    y=s.locator('button:text-is("Passer sans nommer")').first.bounding_box();d=s.locator('.cardDock').bounding_box();v=s.locator('.voteMap').bounding_box();ok('Nominations après un vote : « Passer sans nommer » visible, au-dessus du schéma',voted and y['y']+y['height']<d['y'] and y['y']<v['y'],(voted,y,d,v))
    ok('Aucune erreur',not E,E);b.close()
print(sum(R),'/',len(R))
