# Le prénom est retenu par le téléphone, d'une table à l'autre
from playwright.sync_api import sync_playwright
import _ok
import sys,os
U=sys.argv[1];R=[]
def ok(n,c,i=''):R.append(bool(c));print(('OK  ' if c else 'KO  ')+n+('' if c else '  → '+str(i)[:300]),flush=True)
with sync_playwright() as p:
    kw={'proxy':{'server':os.environ['HTTPS_PROXY']}} if U.startswith('https') else {}
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'],**kw);E=[]
    c=b.new_context(viewport={'width':390,'height':800},has_touch=True,is_mobile=True);g=c.new_page();g.set_default_timeout(12000);g.on('pageerror',lambda e:E.append(str(e)))
    champ='input[placeholder="Ton prénom"]'
    def accueil():g.evaluate("localStorage.removeItem('botcRoom');localStorage.removeItem('botcLast')");g.goto(U);g.wait_for_selector('text=Ouvrir une séance')
    def cree():g.tap('button:text-is("Créer la table")');g.wait_for_selector('.invite .qr')
    g.goto(U);g.tap('text=Ouvrir une séance');ok('Première fois : vide',g.input_value(champ)=='');g.fill(champ,'Dave');cree()
    accueil();g.tap('text=Ouvrir une séance');ok('Table suivante : Dave est déjà là',g.input_value(champ)=='Dave',g.input_value(champ));cree();code=g.evaluate('localStorage.botcRoom')
    accueil();g.tap('text=Essayer en solo');g.tap('button:text-is("Commencer")');g.wait_for_selector('.stage')
    accueil();g.tap('text=Rejoindre une séance');ok('La démo solo ne change rien, et rejoindre le propose aussi',g.input_value(champ)=='Dave',g.input_value(champ))
    accueil();g.tap('text=Ouvrir une séance');g.fill(champ,'David');cree();accueil();g.tap('text=Ouvrir une séance');ok('Changé à la main : le nouveau est retenu',g.input_value(champ)=='David',g.input_value(champ))
    g.goto(U+'?table='+code);g.evaluate("localStorage.removeItem('botcRoom')");g.goto(U+'?table='+code);g.wait_for_selector(champ);ok('Par QR code aussi',g.input_value(champ)=='David',g.input_value(champ))
    ok('Aucune erreur',not E,E);b.close()
print(sum(R),'/',len(R))
