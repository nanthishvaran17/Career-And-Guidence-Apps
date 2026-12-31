"""Run from the repository root with Playwright and Chromium installed."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import shutil
import zipfile
import mimetypes

with zipfile.ZipFile('android/KalviNext-2.1.apk') as apk:
    assets = {n[7:]: apk.read(n) for n in apk.namelist() if n.startswith('assets/')}
    for file in Path('frontend/public/guide').iterdir():
        assert assets[file.name] == file.read_bytes()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox','--disable-dev-shm-usage'])
    errors=[]
    for width in [360,390,768]:
        p=browser.new_page(viewport={'width':width,'height':844}, reduced_motion='reduce')
        p.set_default_timeout(8000)
        p.on('pageerror',lambda err:(print(err,flush=True),errors.append(str(err))))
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
        if width==390:
            p.evaluate("go('item/c1334')")
            snap('college-detail')
            tap('#back')
            p.wait_for_selector('.cat')
        assert p.locator('.cat').count()==4,errors
        tap('a[href="#colleges"]')
        p.select_option('#district',label='Erode')
        p.select_option('#course',label='CSE · Cyber Security')
        p.fill('#query','Nandha')
        snap('colleges')
        tap('a[href="#item/c2715"]')
        assert 'Cyber Security' in p.inner_text('main')
        snap('nandha')
        tap('#star')
        tap('#pairAdd')
        tap('a[href="#track/c2715"]')
        p.fill('[name=due]','2027-06-02')
        p.fill('[name=notes]','Demo & <notes>')
        tap('form button')
        p.reload()
        assert '2027-06-02' in p.inner_text('main')
        snap('tracker')
        tap('a[href="#track/c2715"]')
        assert p.input_value('[name=notes]')=='Demo & <notes>'
        with p.expect_download() as download:
            tap('#calendar')
        assert '20270602T090000' in Path(download.value.path()).read_text()
        p.select_option('select',label='Applied')
        tap('form button')
        p.wait_for_selector('main[data-page=tracker]')
        assert 'Applied' in p.inner_text('main')
        def home():tap('nav a[href="#home"]')
        home()
        tap('a[href="#colleges"]')
        tap('#clearFilter')
        p.fill('#query','Kongu Engineering')
        tap('#hits a')
        tap('#pairAdd')
        assert 'Compare options' in p.inner_text('h1')
        snap('versus')
        tap('[data-drop]')
        home()
        tap('a[href="#schools"]')
        p.select_option('#district',label='Dharmapuri')
        snap('schools')
        tap('#hits a')
        assert 'UDISE' in p.inner_text('main')
        tap('#star')
        home()
        tap('a[href="#funding"]')
        p.select_option('#kind',label='Technical')
        assert p.locator('#hits a').count()==3
        snap('funding')
        tap('#hits a')
        tap('#star')
        home()
        tap('a[href="#jobs"]')
        assert p.locator('#hits a').count()==25
        snap('jobs')
        tap('#fetchJobs')
        p.wait_for_selector('#fetchJobs:enabled')
        assert 'Could not refresh' in p.inner_text('main')
        assert p.locator('#hits a').count()==25
        p.select_option('#course',label='Bengaluru')
        assert p.locator('#hits a').count()>0
        p.fill('#query','xyzunmatchedzz')
        assert 'No matches' in p.inner_text('#hits')
        tap('#clearFilter')
        tap('#hits a')
        tap('#star')
        tap('nav a[href="#saved"]')
        assert p.locator('a[href^="#item/"]').count()==4
        home()
        tap('a[href="#cutoff"]')
        for j,v in enumerate(['90','80','70']):p.fill('[name=m%d]'%j,v)
        tap('form button')
        assert '165 / 200' in p.inner_text('#total')
        snap('cutoff')
        tap('#clearMarks')
        assert p.inner_text('#total')=='' and p.input_value('[name=m0]')==''
        p.fill('[name=m0]','101')
        assert not p.eval_on_selector('#calc','f=>f.checkValidity()')
        for value,score in [('0','0'),('100','200'),('45.25','90.5')]:
            for j in range(3):p.fill(f'[name=m{j}]',value)
            tap('form button')
            assert p.inner_text('#total h2')==score+' / 200'
        home()
        tap('.searchbox')
        p.fill('#query','2715')
        assert p.locator('a[href="#item/c2715"]').count()==1
        home()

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
        tap('a[href^="#role/"]')
        tap('[data-save]')
        tap('a[href^="#compare"]')
        p.locator('select').first.select_option('6')
        snap('compare')
        tap('nav a[href="#explore"]')
        p.fill('input','cyber')
        assert p.locator('#list .tile').count()==1
        tap('#list .tile')
        tap('#back')
        p.wait_for_selector('#list')
        assert p.input_value('main input')=='cyber'
        tap('#profile')
        p.select_option('#stage',label='College')
        p.fill('[name=name]','Test')
        tap('form button')
        tap('a[href="#resume"]')
        p.fill('[name="4"]','<demo>')
        tap('form button')
        assert '<demo>' in p.inner_text('pre')
        if width==390:
            p.emulate_media(media='print')
            assert p.locator('pre').is_visible() and not p.locator('nav').is_visible()
            p.emulate_media(media='screen')
        tap('#shareCV')
        tap('nav a[href="#tools"]')
        tap('a[href="#practice"]')
        tap('[name=q0][value="1"]')
        snap('practice')
        p.reload()
        assert p.locator('[name=q0][value="1"]').is_checked()
        assert p.inner_text('#test strong')=='1 of 5 answered'
        assert not p.eval_on_selector('#test','f=>f.checkValidity()')
        for j,v in enumerate([1,0,2,1,0]):tap(f'[name=q{j}][value="{v}"]')
        tap('form button')
        assert '5 / 5' in p.inner_text('h1')
        tap('#profile')
        tap('a[href="#reset"]')
        tap('#erase')
        assert p.evaluate("JSON.parse(localStorage['trustpath.guide.v1']).saved.length")==0
        assert p.evaluate("Object.keys(JSON.parse(localStorage['trustpath.guide.v1']).tasks).length")==0
        print(width,'passed',flush=True)
        p.close()
    assert not errors,errors
    browser.close()
