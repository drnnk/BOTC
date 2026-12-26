# Dans les tests, le bandeau de changement de phase se referme tout seul, comme si on touchait OK.
from playwright.sync_api import Browser,BrowserContext
OK="setInterval(()=>document.querySelectorAll('.curtain:not(.leaving) button').forEach(b=>b.click()),50)"
for C in (Browser,BrowserContext):
    def poser(C=C,vrai=C.new_page):
        def new_page(self,*a,**k):g=vrai(self,*a,**k);g.add_init_script(OK);return g
        C.new_page=new_page
    poser()
