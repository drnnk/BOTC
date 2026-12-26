# Le tiroir de la carte : swipes vers le haut et vers le bas, courts, lents, au milieu ou au bord
from playwright.sync_api import sync_playwright
import _ok
import sys,os,time
U=sys.argv[1];R=[]
def ok(n,c,i=''):R.append(bool(c));print(('OK  ' if c else 'KO  ')+n+('' if c else '  → '+str(i)[:300]),flush=True)
with sync_playwright() as p:
    kw={'proxy':{'server':os.environ['HTTPS_PROXY']}} if U.startswith('https') else {}
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'],**kw);c=b.new_context(viewport={'width':390,'height':800},has_touch=True,is_mobile=True);g=c.new_page();g.set_default_timeout(8000);E=[];g.on('pageerror',lambda e:E.append(str(e)));g.goto(U);g.wait_for_timeout(900);g.tap('text=Essayer en solo');g.tap('button:text-is("Commencer")');g.wait_for_selector('.holdCard');g.wait_for_timeout(600);d=c.new_cdp_session(g)
    T=lambda t,x=195,y=None:d.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[] if y is None else [{'x':x,'y':y}]})
    def glisse(y0,y1,x=195,n=8,ms=14):
        T('touchStart',x,y0)
        for i in range(1,n+1):T('touchMove',x,y0+(y1-y0)*i/n);time.sleep(ms/1000)
        T('touchEnd');g.wait_for_timeout(1500)
    ouverte=lambda:g.locator('.cardSheet').count()==1 and g.evaluate("(()=>{const r=document.querySelector('.cardSheet').getBoundingClientRect();return r.top<5})()");haut=lambda:g.evaluate("document.querySelector('.secretScroll')?.scrollTop")
    def ouvre():glisse(770,690,n=5);ok('  (carte ouverte d’un coup de pouce)',ouverte())
    ouvre();glisse(300,480);ok('Swipe vers le bas au milieu de la carte : elle descend',g.locator('.cardSheet').count()==0)
    ouvre();glisse(600,700,x=40,n=5);ok('Swipe court, en bas à gauche : elle descend',g.locator('.cardSheet').count()==0)
    ouvre();glisse(250,290,n=10,ms=45);ok('Petit geste lent : elle remonte',ouverte())
    glisse(600,250);s=haut();ok('Vers le haut : le texte défile, la carte reste',ouverte() and s>50,s)
    glisse(300,420,n=10,ms=30);ok('Texte défilé, vers le bas : le texte remonte d’abord',ouverte() and haut()<s,(s,haut()))
    g.evaluate("document.querySelector('.secretScroll').scrollTop=0");glisse(300,480);ok('De nouveau en haut : elle descend',g.locator('.cardSheet').count()==0)
    ouvre();pass
    g.evaluate("document.querySelector('.secretScroll').scrollTop=300");y=g.locator('.sheetTools button').first.bounding_box();print('   depart',round(y['y']+2));glisse(y['y']+2,min(796,y['y']+47),n=6,ms=45);ok('Depuis les boutons du bas, même texte défilé : elle descend',g.locator('.cardSheet').count()==0)
    ouvre();g.locator('.sheetTools >> text=Faire mon choix').tap();g.wait_for_timeout(400);ok('Un simple appui marche toujours',g.locator('.choiceBox').count()==1);ok('Aucune erreur',not E,E);b.close()
print(sum(R),'/',len(R))
