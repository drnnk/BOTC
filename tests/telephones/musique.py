# (la sonnette « À vos places ! » a son propre son : on ne compte ici que la musique)
# Le bouton « couper la musique » : sur tous les écrans du téléphone qui la diffuse, et nulle part ailleurs
from playwright.sync_api import sync_playwright
import _ok
import sys,os
U=sys.argv[1];R=[]
def ok(n,c,i=''):R.append(bool(c));print(('OK  ' if c else 'KO  ')+n+('' if c else '  → '+str(i)[:400]),flush=True)
SON="(()=>{const A=window.AudioContext;window.sons=[];window.AudioContext=class extends A{constructor(...a){super(...a);if(a[0]&&a[0].latencyHint==='playback')window.sons.push(this)}}})()"
with sync_playwright() as p:
    kw={'proxy':{'server':os.environ['HTTPS_PROXY']}} if U.startswith('https') else {}
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=user-gesture-required'],**kw);E=[]
    def tel(w=390,h=800):
        c=b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,reduced_motion='reduce');c.add_init_script(SON);g=c.new_page();g.set_default_timeout(15000);g.on('pageerror',lambda e:E.append(str(e)));g.goto(U);g.wait_for_timeout(800);return g
    joue=lambda h:h.evaluate("sons.filter(c=>c.state==='running').length")
    # Le bouton est là, visible, au moins 44 px, et rien ne passe devant.
    libre=lambda h,o='':h.evaluate("o=>{const e=[...document.querySelectorAll(o+' .musicToggle')].pop();if(!e)return 'absent';const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;return r.width>=44&&r.height>=44&&r.x>=0&&r.right<=innerWidth&&r.y>=0&&e.contains(document.elementFromPoint(x,y))?'ok':JSON.stringify([r.x,r.y,r.width,r.height,document.elementFromPoint(x,y)?.className])}",o)
    for w,hh in ((390,800),(320,568)):
        g=tel(w,hh);g.tap('text=Essayer en solo');g.wait_for_selector('select');g.wait_for_timeout(1500);ok(f'{w} px · salon : musique en route, bouton présent',joue(g)==1 and libre(g)=='ok',(joue(g),libre(g)))
        g.tap('button:text-is("Commencer")');g.wait_for_selector('.stage');g.wait_for_timeout(700);ok('Nuit',libre(g,'.stagebar')=='ok' and joue(g)==1,(libre(g,'.stagebar'),joue(g)));g.screenshot(path=f'/tmp/mystique/mu{w}a.png')
        g.focus('.holdCard');g.keyboard.press('Enter');g.wait_for_timeout(700);ok('Carte ouverte',libre(g,'.cardSheet')=='ok',libre(g,'.cardSheet'));g.screenshot(path=f'/tmp/mystique/mu{w}b.png')
        g.tap('.cardSheet .musicToggle');g.wait_for_timeout(900);ok('… une touche : silence, la carte reste ouverte',joue(g)==0 and g.locator('.cardSheet').count()==1,joue(g))
        g.tap('.sheetTools >> text=Faire mon choix');g.wait_for_timeout(500);ok('Fenêtre de choix',libre(g,'.choiceBox')=='ok',libre(g,'.choiceBox'));g.screenshot(path=f'/tmp/mystique/mu{w}c.png')
        g.tap('.choiceBox .musicToggle');g.wait_for_timeout(900);ok('… une touche : elle repart, la fenêtre reste ouverte',joue(g)==1 and g.locator('.nightPick').count()==1,joue(g));g.tap('.choiceBox .musicToggle');g.wait_for_timeout(700)
        k=0
        while g.locator('.nightPick').count() and k<8:
            s=g.locator('.nightPick select')
            if s.count() and s.is_enabled() and s.input_value()=='':s.select_option(index=1)
            if not g.locator('.nightPick .targets [aria-pressed=true]').count():g.locator('.nightPick .targets button:not([disabled]):not([aria-pressed=true])').first.tap()
            g.wait_for_timeout(250);k+=1
            if g.locator('.nightPick .submit').is_enabled():g.locator('.nightPick .submit').tap();g.wait_for_timeout(500)
        g.wait_for_timeout(1200);vus=[]
        # On avance jusqu'aux nominations : coupée elle reste coupée, et le bouton ne disparaît jamais.
        for _ in range(8):
            t=g.locator('.stageTitle strong').inner_text();ici='.choiceBox' if g.locator('dialog.choiceBox').count() else '.stagebar';vus.append((t,libre(g,ici),joue(g)))
            if t=='Nominations':break
            if g.locator('.sheetTools').count()==0 and 'Réveil' in t:
                g.focus('.holdCard');g.keyboard.press('Enter');g.wait_for_timeout(500);g.locator('.sheetTools >> text=Masquer').tap();g.wait_for_timeout(500)
            r=g.locator('dialog.choiceBox')
            if r.count():
                r.locator('.targets button:not([disabled])').first.tap();g.wait_for_timeout(300);r.locator('.submit').tap();g.wait_for_timeout(900);continue
            g.locator('.advance button, button.advance, .phaseContent button:not(.link):not([disabled])').last.tap();g.wait_for_timeout(900)
        ok('Coupée, elle reste coupée d’un écran à l’autre',len({v[0] for v in vus})>=3 and all(v[1]=='ok' and v[2]==0 for v in vus),vus);print('    ',[v[0] for v in vus]);g.screenshot(path=f'/tmp/mystique/mu{w}d.png')
        g.reload();g.wait_for_timeout(1500)
        if g.locator('text=Reprendre la partie').count():g.tap('text=Reprendre la partie');g.wait_for_timeout(1200)
        g.tap('.stageTitle');g.wait_for_timeout(700);ok('Page rechargée : toujours coupée',joue(g)==0,joue(g))
        if g.locator('.stagebar .musicToggle').count():g.tap('.stagebar .musicToggle');g.wait_for_timeout(1200);ok('Relancée d’une touche',joue(g)==1 and g.get_attribute('.stagebar .musicToggle','aria-label')=='Couper la musique',joue(g))
        else:ok('Relancée d’une touche',False,'bouton absent')
    # À plusieurs : seul le téléphone qui a ouvert la table a de la musique, donc le bouton.
    g=tel();g.tap('text=Ouvrir une séance');g.fill('input[placeholder="Ton prénom"]','Eva');g.tap('button:text-is("Créer la table")');g.wait_for_selector('.invite .qr');room=g.evaluate('localStorage.botcRoom')
    h=tel();h.goto(U+'?table='+room);h.wait_for_timeout(500);h.fill('input[placeholder="Ton prénom"]','Zoé');h.tap('button:text-is("Rejoindre la table")');h.wait_for_selector('.placement')
    ok('À plusieurs : le bouton est chez l’hôte seulement',libre(g)=='ok' and h.locator('.musicToggle').count()==0 and joue(h)==0,(libre(g),h.locator('.musicToggle').count()))
    ok('Aucune erreur',not E,E);print(sum(R),'/',len(R));b.close()
