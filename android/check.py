"""Run from the repository root with Playwright and Chromium installed."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import shutil
import zipfile
import mimetypes

with zipfile.ZipFile('android/TrustPath-1.0.apk') as apk:
    assets = {n[7:]: apk.read(n) for n in apk.namelist() if n.startswith('assets/')}
    for file in Path('frontend/public/guide').iterdir():
        assert assets[file.name] == file.read_bytes()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox','--disable-dev-shm-usage'])
    errors=[]
    for width in [360,390,768]:
        p=browser.new_page(viewport={'width':width,'height':844}, reduced_motion='reduce')
        p.set_default_timeout(4000)
        p.on('pageerror',lambda err:errors.append(str(err)))
        def respond(route):
            name=route.request.url.split('/')[-1]
            if name in assets:
                route.fulfill(body=assets[name],content_type=mimetypes.guess_type(name)[0]+'; charset=utf-8')
            else:
                route.abort()
        p.route('**/*',respond)
        p.goto('https://guide.invalid/index.html')
        def snap(name):
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),(width,name)
            if width==390:p.screenshot(path='docs/'+name+'.png')
        def tap(q):p.locator(q).first.click()
        snap('home')
        tap('a[href="#quiz"]')
        snap('quiz')
        tap('[data-choice="0"]')
        p.reload()
        tap('#previous')
        for v in [0,4,2,0]:tap('[data-choice="%s"]'%v)
        snap('results')
        assert 'Cybersecurity analyst' in p.locator('.tile').first.inner_text()
        tap('.tile')
        tap('[data-save]')
        tap('[data-start]')
        tap('[data-step]')
        p.reload()
        assert p.locator('[data-step]').first.is_checked()
        snap('plan')
        tap('#sharePlan')
        assert 'Cybersecurity' in p.locator('textarea').input_value()
        tap('nav a[href="#saved"]')
        tap('.tile')
        tap('[data-save]')
        tap('a[href^="#compare"]')
        p.locator('select').first.select_option('6')
        snap('compare')
        tap('nav a[href="#explore"]')
        p.fill('input','cyber')
        assert p.locator('.tile').count()==1
        tap('#profile')
        p.fill('[name=name]','Test')
        tap('form button')
        tap('a[href="#resume"]')
        p.fill('[name="4"]','<demo>')
        tap('form button')
        assert '<demo>' in p.inner_text('pre')
        tap('#shareCV')
        tap('nav a[href="#tools"]')
        tap('a[href="#practice"]')
        for j,v in enumerate([1,0,2,1,0]):tap(f'[name=q{j}][value="{v}"]')
        tap('form button')
        assert '5 / 5' in p.inner_text('h1')
        tap('#profile')
        tap('a[href="#reset"]')
        tap('#erase')
        assert p.evaluate("JSON.parse(localStorage['trustpath.guide.v1']).saved.length")==0
        print(width,'passed',flush=True)
        p.close()
    assert not errors,errors
    browser.close()
