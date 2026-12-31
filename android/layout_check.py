"""Check packaged screens for overflow, collisions, missing labels and obstructed actions."""
from playwright.sync_api import sync_playwright
import shutil, zipfile, mimetypes
from pathlib import Path
with zipfile.ZipFile('android/KalviNext-2.1.apk') as archive:
    files={n[7:]:archive.read(n) for n in archive.namelist() if n.startswith('assets/')}
def respond(route):
    name=route.request.url.split('/')[-1]
    if name in files:
        route.fulfill(content_type=mimetypes.guess_type(name)[0]+'; charset=utf-8',body=files[name])
    else:
        route.abort()
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox','--disable-dev-shm-usage'])
    p=browser.new_page(viewport={'width':390,'height':844},reduced_motion='reduce')
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.route('**/*',respond)
    p.goto('https://guide.invalid/index.html')
    screens=p.evaluate("""() => {
      const school=SCHOOLS.reduce((a,b)=>a[4].length>b[4].length?a:b);
      const long=COLLEGES.reduce((a,b)=>a[4].length>b[4].length?a:b);
      Object.assign(s,{stage:'College',name:'Sample Student',pair:['c2715','c'+long[3]],stars:['c2715'],plan:1,
        tasks:{c2715:{name:'College application',status:'Applied',due:'2027-08-08',notes:'Notes'}},
        cv:{0:'Example',4:'Project'},score:[1,0,2,1,0],saved:[1,2],marks:[100,99,98]});
      return ['home','explore','role/1','compare','quiz','plan','practice','score','tools','resources',
        'profile','reset','resume','preview','search','schools','colleges','funding','jobs','boards',
        'item/c1334','item/c2715','item/c'+long[3],'item/s'+school[0],'item/f2','item/'+visibleJobs[0].id,
        'versus','saved','tracker','track/c2715','track/new','cutoff','results']
    }""")
    for width,height in [(320,640),(360,800),(384,853),(390,844),(412,915),(600,800),(768,1024),(844,390)]:
        p.set_viewport_size({'width':width,'height':height})
        issues=p.evaluate("""screens=>{
          let problems=[];
          for(const r of screens){
            s.answers=r==='results'?['0','4','2','0']:[];
            history.replaceState({},'','#'+r);render();
            const m=document.querySelector('main'),nav=document.querySelector('nav');
            const fail=(what)=>problems.push(r+' '+what);
            if(!m.innerText.trim()||!nav.querySelector('[aria-current]'))fail('missing content or selected tab');
            if(m.scrollWidth>m.clientWidth+1||document.documentElement.scrollWidth>innerWidth+1)fail('overflow');
            if(m.getBoundingClientRect().bottom>nav.getBoundingClientRect().top+1)fail('nav overlap');
            if(document.body.scrollHeight>innerHeight+1)fail('viewport spill');
            for(const el of document.querySelectorAll('h1,h2,h3,button,a,.box,.answer,input,select,textarea')){
              const b=el.getBoundingClientRect();
              if(b.width && (b.right>innerWidth+1||b.left < -1))fail('edge '+el.tagName);
              if(el.matches('button,.btn,.tile,.answer,.cat') && b.height<43)fail('small control '+el.className);
            }
            m.scrollTop=m.scrollHeight;
            const last=Array.from(m.querySelectorAll('button,a,input,select,textarea')).at(-1);
            if(last && last.getBoundingClientRect().bottom>nav.getBoundingClientRect().top+1)fail('blocked last control');
          }
          return problems
        }""",screens)
        print(width,height,len(screens),'screens',issues[:15],flush=True)
        errors+=issues
    browser.close()
    assert not errors,errors[:12]
