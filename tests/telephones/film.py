# Une partie complète dans le Test PC, photographiée étape par étape
from playwright.sync_api import sync_playwright
import sys,random
U=sys.argv[1];random.seed(4)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=b.new_page(viewport={'width':1720,'height':860},reduced_motion='reduce');g.set_default_timeout(7000);E=[];g.on('pageerror',lambda e:E.append(str(e)));B=lambda i:g.locator('.board').nth(i);T=lambda:g.locator('.stageTitle strong').first.inner_text();n=0
    def photo(nom):g.wait_for_timeout(250);g.screenshot(path=f'/tmp/mystique/f_{nom}.png')
    g.goto(U+'?test=5&mask=4');g.evaluate("sessionStorage.clear()");g.reload();g.wait_for_selector('.board');g.wait_for_timeout(300);fait=set()
    for tour in range(60):
        if g.locator('.story').count():break
        t=T();k=t.split()[0]
        if g.locator('.tally').count():
            if 'tally' not in fait:fait.add('tally');photo('fleches')
            for i in range(5):
                if B(i).locator('.tally').count():B(i).locator('.tally').click(position={'x':20,'y':20});g.wait_for_timeout(40)
            if 'apres' not in fait:fait.add('apres');photo('nominations2')
        if k=='Nuit':
            if t!='Nuit 1' and 'nuit' not in fait:fait.add('nuit');photo('nuit')
            if g.locator('text=Afficher les rôles').count():g.click('text=Afficher les rôles');g.wait_for_timeout(500)
            for i in range(5):B(i).locator('.sheetTools >> text=Faire mon choix').click();g.wait_for_timeout(50)
            for i in range(5):
                for _ in range(2):c=B(i).locator('.nightPick .targets button:not([disabled]):not([aria-pressed=true])');c.nth(random.randrange(c.count())).click();g.wait_for_timeout(40)
            g.wait_for_timeout(200)
            if 'choix' not in fait:fait.add('choix')
            for i in range(5):B(i).locator('.nightPick .submit').click();g.wait_for_timeout(60)
            if t!='Nuit 1' and g.locator('.stageTitle').count():photo('reveil')
        elif k=='Jour':
            if 'jour'+t not in fait:fait.add('jour'+t);photo('jour')
            for i in range(5):
                B(i).locator('.advance button').click();g.wait_for_timeout(60);c=B(i).locator('.choiceBox .targets button:not([disabled])');c.nth(random.randrange(c.count())).click();B(i).locator('.choiceBox .submit').click();g.wait_for_timeout(60)
        elif k=='Nominations':
            v=[i for i in range(5) if B(i).locator('button:text-is("Nommer une personne")').count()]
            cle='nom'+str(tour)
            if v and random.random()<.75:
                i=random.choice(v);B(i).locator('button:text-is("Nommer une personne")').click();c=B(i).locator('.phaseContent .targets button:not([disabled])');c.nth(random.randrange(c.count())).click();B(i).locator('.phaseContent .submit').click()
            else:g.locator('.labbar button').filter(has_text='Tous passent').click()
        elif k=='Défense':
            if 'def' not in fait:fait.add('def');photo('defense')
            g.locator('.labbar button').filter(has_text='confirme').click()
        elif k=='Vote':
            if 'vote' not in fait:fait.add('vote');photo('vote')
            for i in range(5):
                x=B(i).locator('button:text-is("Lever la main"),button:text-is("Utiliser mon dernier vote")' if random.random()<.7 else 'button:text-is("M’abstenir")')
                if x.count() and x.first.is_enabled():x.first.click();g.wait_for_timeout(50)
            if T()=='Vote':g.locator('.labbar button').filter(has_text='Compter').click()
        else:g.locator('.labbar button').filter(has_text='confirme').click()
        g.wait_for_timeout(250)
    print(tour,T() if g.locator('.stageTitle').count() else '',E)
    for i in range(5):B(i).locator('.screen .story').first.evaluate("e=>e.scrollIntoView({block:'start'})")
    photo('fin');h=B(0).locator('.story').evaluate('e=>e.innerText');print(h);b.close()
