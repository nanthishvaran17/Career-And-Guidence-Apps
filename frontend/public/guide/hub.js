'use strict';
const schemes=[
 ['Pragati','Technical','Women in technical diploma or degree programmes','Check the institution’s AICTE approval and your entry year.'],
 ['Saksham','Technical','Students with disabilities in technical education','Review the disability certificate requirements for your programme.'],
 ['Swanath','Technical','Students from eligible bereaved families and orphans','Read the supporting evidence rules for your circumstances.'],
 ['PM-USP Central Sector','College','Students continuing after Class XII','Review board percentile, family income and regular course requirements.'],
 ['National Means-cum-Merit','School','School students selected through the state exam','Ask your school about the Class VIII selection test and renewal rules.'],
 ['PM YASASVI · School','School','OBC, EBC and DNT students at eligible schools','Check the eligible school list and entry class for this year.'],
 ['PM YASASVI · College','College','OBC, EBC and DNT students at listed institutions','Check the current institution list and available slots.'],
 ['Top Class Education for SC Students','College','SC students studying at notified institutions','Verify the institution, course and current income ceiling.'],
 ['Top Class Education for Students with Disabilities','College','Students with disabilities in eligible higher education','Check the notified courses and disability documentation.'],
 ['Pre-Matric Disability Scholarship','School','Students with disabilities in eligible school classes','Check class, school recognition and documentation.'],
 ['Post-Matric Disability Scholarship','Post-matric','Students with disabilities studying after Class X','Review the recognised courses and renewal rules.'],
 ['Tamil Nadu BC & MBC welfare','Post-matric','Tamil Nadu students exploring community support','Ask your institution about the applicable scheme and certificate requirements.','https://www.bcw.tn.gov.in/sub_page/8']
];
const branches={CS:'Computer Science',IT:'Information Technology',SC:'CSE · Cyber Security',EC:'Electronics & Communication',CI:'CSE · Internet of Things',AD:'AI & Data Science',AM:'AI & Machine Learning',EE:'Electrical & Electronics',ME:'Mechanical',CE:'Civil',BM:'Biomedical',AG:'Agriculture',BT:'Biotechnology',CH:'Chemical',CB:'Computer Science & Business Systems',MZ:'Mechatronics',AU:'Automobile',EI:'Electronics & Instrumentation',RM:'Robotics & Automation'};
const portals=[
 ['National Career Service','Jobs','All India','Search jobs, career fairs and counselling services.','https://www.ncs.gov.in/'],
 ['AICTE Internship Portal','Internships','All India','Find internship opportunities by sector and location.','https://internship.aicte-india.org/'],
 ['TNPSC','Government','Tamil Nadu','Check recruitment notices, examination calendars and results.','https://www.tnpsc.gov.in/'],
 ['Staff Selection Commission','Government','All India','Explore central government examination notices.','https://ssc.gov.in/'],
 ['UPSC','Government','All India','Review examination notifications and recruitment advertisements.','https://upsc.gov.in/'],
 ['National Apprenticeship Training','Apprenticeships','All India','Explore training for graduates and diploma holders.','https://nats.education.gov.in/'],
 ['Apprenticeship India','Apprenticeships','All India','Browse apprenticeships by trade and region.','https://www.apprenticeshipindia.gov.in/'],
 ['Internshala','Internships','All India','Explore student internships by skill and city.','https://internshala.com/internships/'],
 ['LinkedIn Jobs','Jobs','All India','Search by job title and location.','https://www.linkedin.com/jobs/']
];
const categories={schools:['Schools','School','Higher secondary'],colleges:['Colleges','Study','Engineering & design'],funding:['Scholarships','Award','Student funding'],jobs:['Jobs & internships','Work','Jobs and training']};
const catalog={};
function record(id,group,name,area,type,detail,url,code='',courses=[]){
 const item={id,group,name,area,type,detail,url,code,courses};
 catalog[id]=item;return item
}
const schoolSource='https://www.bcmbcmw.tn.gov.in/pdf/topclass_12_2026_27.pdf';
for(const [id,d,grade,t,name] of SCHOOLS)record('s'+id,'schools',name,d,t,'Classes '+grade.replace('-',' – '),schoolSource,'UDISE '+id);
for(const [id,d,slug,code,name,br] of COLLEGES)record('c'+code,'colleges',name,d,/autonomous/i.test(name)?'Autonomous':/architecture/i.test(name)?'Architecture':'Other colleges','Exam code '+id,'https://www.annauniv.edu/cai/District%20wise/district/'+encodeURIComponent(slug)+'.php','TNEA '+code,br.filter(k=>branches[k]).map(k=>branches[k]));
schemes.forEach(([name,type,area,detail,url],i)=>record('f'+i,'funding',name,area,type,detail,url||'https://scholarships.gov.in/All-Scholarships'));
portals.forEach(([name,type,area,detail,url],i)=>record('p'+i,'jobs',name,area,type,detail,url));
const companies={stripe:'Stripe',mongodb:'MongoDB'};
const hosts={stripe:'stripe.com',mongodb:'www.mongodb.com'};
let loadingJobs=false,jobMessage='',visibleJobs=[];
const localDay=()=>{const now=new Date();return new Date(now-now.getTimezoneOffset()*60000).toISOString().slice(0,10)};
function restoreJobs(){
 visibleJobs=[];
 for(const id of Object.keys(catalog))if(id.startsWith("j"))delete catalog[id];
 for(const [org,items] of Object.entries(s.feeds||{})){
  if(!companies[org])continue;
  for(const [id,name,area,url] of items){
   if(!/^\d+$/.test(id)||!url.startsWith('https://'+hosts[org]+'/'))continue;
   visibleJobs.push(record('j'+org+id,'jobs',name,area,companies[org],'Read the employer’s posting for qualifications and availability.',url))
  }
 }
 for(const [id,row] of Object.entries(s.pinned||{}))if(!catalog[id]&&/^j(stripe|mongodb)\d+$/.test(id))catalog[id]=row
}
async function fetchBoard(org){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),18000);
 try{
  const api='https://boards-api.greenhouse.io/v1/boards/'+org+'/jobs';
  const res=await fetch(location.hostname==='guide.invalid'?'/feed/'+org:api,{signal:controller.signal,credentials:'omit',cache:'no-store'});
  if(!res.ok)throw Error('offline');
  const {jobs}=await res.json();
  if(!Array.isArray(jobs))throw Error('invalid');
  return jobs.filter(j=>/\b(India|Bengaluru|Bangalore|Chennai|Gurugram|Gurgaon|Mumbai|Hyderabad|Delhi|Noida|Pune|Kolkata)\b/i.test(j.location?.name)&&j.absolute_url?.startsWith('https://'+hosts[org]+'/')&&j.title).map(j=>[String(j.id),j.title,j.location.name,j.absolute_url])
 }finally{clearTimeout(timer)}
}
async function refreshJobs(){
 if(loadingJobs)return;
 const original=s;
 loadingJobs=true;jobMessage='Checking employer boards…';render();
 s.feeds??={};s.lastFetch??={};
 const failed=[];
 await Promise.all(Object.keys(companies).map(async org=>{
  try{const jobs=await fetchBoard(org);if(original!==s)return;s.feeds[org]=jobs;s.lastFetch[org]=localDay()}catch{failed.push(companies[org])}
 }));
 jobMessage=failed.length?'Could not refresh '+failed.join(' & ')+'. Previous results kept. Try again online.':'Refresh complete. Confirm availability on the employer page.';
 loadingJobs=false;if(original!==s)return;restoreJobs();save();if(location.hash==='#jobs')render()
}
const extraPaths={
 School:'M3 21V10L12 4L21 10V21ZM9 21V15H15V21M12 4V1H17V4ZM11 10H13',
 Work:'M3 7H21V21H3ZM8 7V3H16V7M3 12Q12 16 21 12M12 12V16',
 Award:'M19 9A7 7 0 1 1 5 9A7 7 0 1 1 19 9M8 15L6 22L12 19L18 22L16 15M9 9L11 11L15 7',
 Search:'M17 10A7 7 0 1 1 3 10A7 7 0 1 1 17 10M15 15L21 21',
 Clock:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M12 6V12L16 15',
 Calc:'M5 2H19V22H5ZM8 6H16M9 11H10M14 11H15M9 15H10M14 15H15M9 19H10M14 19H15'
};
function initHub(){
 Object.assign(paths,extraPaths);
 s.stars??=[];s.tasks??={};s.pinned??={};s.pair??=[];s.feeds??=JSON.parse(JSON.stringify(SNAPSHOT));s.lastFetch??={stripe:'2026-12-31',mongodb:'2026-12-31'};restoreJobs()
}
const pick=(to,i,t,d)=>tile(to,i,esc(t),esc(d));
const heading=(t,sub='')=>title(esc(t),esc(sub));
const overview=id=>{const x=catalog[id];return x?pick('item/'+id,categories[x.group][1],x.name,[x.type,x.area,x.code].filter(Boolean).join(' · ')):''};
const select=(id,label,values,value)=>`<select aria-label="${label}" id="${id}"><option value="">${label}</option>${values.map(v=>`<option ${v===value?'selected':''}>${esc(v)}</option>`).join('')}</select>`;
const trackCount=()=>Object.keys(s.tasks).length;
function dashboard(){
 return `<div class="eyebrow">${s.name?'Welcome, '+esc(s.name):'Your student dashboard'}</div>
 <a class="searchbox" href="#search">${icon('Search')}Search schools, colleges, jobs…</a>
 <section class="sky"><div class="planet"></div><div class="stars">✦　·　✦</div>
 <small>${ready()?'YOUR MATCHES':'CAREER QUIZ'}</small>
 <h1>${ready()?'Explore your results':'What suits you?'}</h1>
 <p>${ready()?'Compare your top paths.':'4 questions · 12 paths'}</p>
 ${ready()?link('results','See results'):link('quiz',s.draft.length?'Continue':'Start quiz')}</section>
 <div class="line"><h2>Discover</h2><a href="#resources">Portals ↗︎</a></div>
 <div class="discover">${Object.entries(categories).map(([k,[name,shape]],i)=>`<a href="#${k}" class="cat c${i}"><span>${icon(shape)}</span><b>${name}</b><small>${[SCHOOLS.length.toLocaleString('en-IN')+' schools',COLLEGES.length+' colleges',schemes.length+' schemes','India openings'][i]}</small></a>`).join('')}</div>
 ${suggestions()}<div class="line"><h2>My applications</h2><a href="#tracker">View all →</a></div>
 ${trackCount()?sortedTasks().slice(0,2).map(taskTile).join(''):pick('tracker','Clock','Track a deadline','Save dates, notes and status')}
 ${active()?pick('plan','Plan',roles[s.plan][0],count(s.plan)+' of 4 steps complete'):''}
 <h2>Student toolkit</h2>${pick('cutoff','Calc','Engineering cutoff','Calculate your score out of 200')}${pick('practice','Study','Aptitude practice','Five questions with explanations')}${pick('resume','Plan','Build a résumé','Edit, print and share')}${pick('compare','Compare','Compare careers','Find your next project')}`
}
const filters={};
const jobCity=x=>x.area.split(/[,;·]/)[0].trim().replace(/Bangalore/i,'Bengaluru');
const mainPortals=()=>portals.map((row,i)=>overview('p'+i)).join('');
function suggestions(){
 const target=s.stage;
 if(!target)return '';
 const next={
  School:['schools','School','Find a school','Search by district and classes'],
  'After Class XII':['colleges','Study','Plan your degree','Explore courses and counselling codes'],
  College:['funding','Award','Explore scholarships','Check college and technical schemes'],
  Graduate:['jobs','Work','Find your next role','Filter employers and locations']
 }[target];
 return next?pick(...next):''
}
const options=a=>[...new Set(a.filter(Boolean))].sort();
function directory(k){
 const f=filters[k]??={q:'',d:'',t:'',course:'',limit:25};
 const global=k==='search',local=k==='schools'||k==='colleges';
 const items=Object.values(catalog).filter(x=>(global||x.group===k)&&(!x.id.startsWith('j')||visibleJobs.includes(x)));
 const dates=Object.entries(s.lastFetch||{}).map(([org,date])=>companies[org]+' · '+date).join(' / ');
 const info={schools:'Selected higher secondary schools from the Tamil Nadu 2026–27 scheme list. Coverage is partial.',colleges:'Anna University directory with selected branch data from TNEA 2025. Check current admissions before applying.',funding:'Filter by study level. Check the current eligibility rules and application window with each provider.',jobs:'Browse portals offline or refresh India listings from Stripe and MongoDB via Greenhouse.',search:'Search by name, district, course or code.'};
 return heading(global?'Search everything':categories[k][0],info[k])+
 (k==='jobs'?`<button class="btn" id="fetchJobs" ${loadingJobs?'disabled':''}>${loadingJobs?'Refreshing…':'Refresh India jobs ↻'}</button><p role="status">${esc(jobMessage)}</p><small>${esc(dates)} ${dates?'· '+visibleJobs.length+' cached jobs':''}</small><a class="portals" href="#boards">Government jobs, internships & training →</a>`:'')+
 `<div class="filters"><input type="search" aria-label="Search directory" id="query" value="${esc(f.q)}" placeholder="${local?'Search name or code':'Search by keyword'}">
 <div class="row">${local?select('district','All districts',options(items.flatMap(x=>x.area.split(' / '))),f.d):''}
 ${select('kind',global?'All categories':k==='funding'?'All study levels':'All types',options(items.map(x=>global?categories[x.group][0]:x.type)),f.t)}</div>
 ${k==='colleges'?select('course','Any course',options(Object.values(branches)),f.course):''}
 ${k==='jobs'?select('course','All job locations',options(visibleJobs.map(jobCity)),f.course):''}
 ${k==='schools'?select('course','All class ranges',options(items.map(x=>x.detail)),f.course):''}</div>
 <div class="line"><strong id="found"></strong><button id="clearFilter">Reset filters</button></div>
 <div id="hits"></div>`
}
function bindDirectory(k){
 const f=filters[k];
 function list(){
  const words=f.q.trim().toLowerCase().split(/\s+/);
  const found=Object.values(catalog).filter(x=>{
   if(k!=='search'&&x.group!==k||x.id.startsWith('j')&&!visibleJobs.includes(x))return false;
   if(f.d&&!x.area.split(' / ').includes(f.d)||f.t&&f.t!==(k==='search'?categories[x.group][0]:x.type))return false;
   if(f.course&&!(x.courses.includes(f.course)||x.detail===f.course||k==='jobs'&&jobCity(x)===f.course))return false;
   const hay=[x.name,x.detail,x.area,x.type,x.code,...x.courses].join(' ').toLowerCase();
   return words.every(w=>hay.includes(w))
  }).sort((a,b)=>Number(b.id.startsWith('j'))-Number(a.id.startsWith('j')));
  $('#found').textContent=found.length+(found.length===1?' result':' results');
  $('#hits').innerHTML=found.slice(0,f.limit).map(x=>overview(x.id)).join('')+(found.length>f.limit?'<button id="more">Show more</button>':'')+(found.length?'':'<p>No matches. Try a shorter name or reset filters.</p>');
  if($('#more'))$('#more').onclick=()=>{f.limit+=25;list()}
 }
 for(const [id,name] of [['query','q'],['district','d'],['kind','t'],['course','course']]){
  const el=$('#'+id);if(el)el.oninput=()=>{f[name]=el.value;f.limit=25;list()}
 }
 $('#clearFilter').onclick=()=>{delete filters[k];render()};
 if($('#fetchJobs'))$('#fetchJobs').onclick=refreshJobs;
 list()
}
function itemPage(x){
 const {id,group,name,area,type,detail,url,code,courses}=x;
 const local=group==='schools'||group==='colleges';
 const saved=s.stars.includes(id);
 const compared=s.pair.includes(id);
 const label=local?'Directory source':group==='funding'?'Check scheme & apply':'Open provider';
 const facts=local?
  `<dl class="facts"><div><dt>${group==='schools'?'Management':'Institution'}</dt><dd>${esc(type==='Other colleges'?'College':type)}</dd></div>
  <div><dt>${group==='schools'?'Classes':'Exam code'}</dt><dd>${esc(detail.replace(/^(Classes|Exam code) /,''))}</dd></div>
  <div><dt>${group==='schools'?'UDISE':'TNEA'}</dt><dd>${esc(code.split(' ').pop())}</dd></div></dl>`:
  `<div class="box"><strong>${esc(type)}</strong><p>${esc(detail)}</p></div>`;
 const about=group==='colleges'?`<section class="box course">
  <h2>${courses.length?'Courses in the 2025 list':'Course information'}</h2>
  ${courses.length?'<div class="chips">'+courses.map(v=>'<span>'+esc(v)+'</span>').join('')+'</div><p>Selected TNEA government quota branches. Check current seats before applying.</p>':
  '<p>Our 2025 list has no course details for this college. Confirm the available branches with the admissions office.</p>'}
  <a class="soft" href="#cutoff">${icon('Calc')} Estimate cutoff <span>→</span></a></section>`:'';
 return `<div class="tag">${categories[group][0]}</div>${heading(name,area)}
 ${facts}
 <div class="row actions"><button id="star" aria-pressed="${saved}">${icon('Saved')}${saved?'Saved':'Save'}</button><button id="shareItem">Share <span>↗︎</span></button></div>
 ${about}
 <div class="actions links"><a class="btn" rel="noreferrer" href="${esc(url)}">${label} ↗︎</a>
 ${local?`<a class="soft" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(name+' '+area+' Tamil Nadu')}">Find on map ↗︎</a>`:''}</div>
 ${pick('track/'+id,'Clock',s.tasks[id]?'Update application':'Track application','Add notes, status and a deadline')}
 <button id="pairAdd">${compared?'Remove from comparison':'Add to comparison'}</button>
 ${s.pair.length===1&&compared?pick(group,'Compare','Choose another option','Open a second item and add it to compare'):''}
 ${s.pair.length?link('versus','Comparison ('+s.pair.length+'/2)'):''}
 <small>External links need internet. Application tracking is personal and does not submit an application.</small>`
}
function comparison(){
 const items=s.pair.map(id=>catalog[id]).filter(Boolean);
 if(!items.length)return heading('Compare options','Add two items from the same directory.')+link('search','Find options');
 const pair=items.map(x=>`<div class="box"><a href="#item/${x.id}"><b>${esc(x.name)} ↗︎</b></a><button data-drop="${x.id}">Remove</button></div>`).join('');
 const fields=[['Area or audience','area'],['Type','type'],['Details','detail'],['Code','code'],['Selected courses · 2025','courses']];
 return heading('Compare options')+`<div class="row vs">${pair}</div>`+(items.length===1?link(items[0].group,'Choose second item'):fields.filter(([_,k])=>items.some(x=>x[k].length)).map(([label,k])=>`<h2>${label}</h2><div class="row vs">${items.map(x=>`<div class="box">${esc((Array.isArray(x[k])?x[k].join(' • '):x[k])||'No record')}</div>`).join('')}</div>`).join(''))
}
function shortlist(){
 return heading('Saved','Your shortlist is stored on this device.')+link('tracker','Applications ('+trackCount()+')')+(s.pair.length?link('versus','Compare selected'):'')+
 s.stars.map(overview).join('')+(s.saved.length?'<h2>Careers</h2>'+s.saved.map(career).join(''):'')+
 (!s.saved.length&&!s.stars.length?pick('search','Search','Start a shortlist','Open any result and tap Save'):'')+link('explore','Browse careers')
}
const statuses=['Interested','Preparing','Applied','Interview','Selected','Closed'];
const sortedTasks=()=>Object.keys(s.tasks).sort((a,b)=>(s.tasks[a].due||'9999').localeCompare(s.tasks[b].due||'9999'));
function taskTile(id){
 const t=s.tasks[id],late=t.due&&t.due<localDay()&&statuses.indexOf(t.status)<2;
 return pick('track/'+id,'Clock',t.name,t.status+(t.due?' · '+(late?'Past due · ':'')+t.due:''))
}
function taskPage(id){
 const t=s.tasks[id]||{},x=catalog[id];
 return heading(t.name?'Update application':'New application','Use the date on the official notice.')+`<form id="trackForm">
 <label>Application name<input name="name" required maxlength="180" value="${esc(t.name||x?.name)}"></label>
 <label>Status<select name="status">${statuses.map(v=>`<option ${t.status===v?'selected':''}>${v}</option>`).join('')}</select></label>
 <label>Deadline<input type="date" name="due" value="${esc(t.due)}"></label>
 <label>Notes<textarea rows="4" maxlength="1500" name="notes" placeholder="Documents, next step or reference number">${esc(t.notes)}</textarea></label>
 <button class="btn">Save application</button></form>
 ${t.due?'<button id="calendar">Add saved deadline to calendar</button><small>Opens an event draft for 9 AM local time on '+esc(t.due)+'. Save the event in your calendar.</small>':''}${x?link('item/'+id,'View listing'):''}
 ${t.name?`<button class="danger" id="delTask">Delete application</button>`:''}`
}
function cutoff(){
 return heading('Engineering cutoff','Enter marks out of 100 for each subject.')+
 `<form id="calc" class="box">
 ${['Mathematics','Physics','Chemistry'].map((v,i)=>`<label><span>${v}<small>${i?'50% weight':'Full weight'}</small></span>
 <span class="mark"><input required type="number" inputmode="decimal" min="0" max="100" step="0.01" placeholder="0" name="m${i}" value="${s.marks?.[i]??''}"><span>/ 100</span></span></label>`).join('')}
 <div class="row actions"><button class="btn">Calculate score</button><button type="reset" id="clearMarks">Clear</button></div></form>
 <div id="total" role="status"></div>
 <section class="formula"><h3>How it works</h3><p>Maths + (Physics + Chemistry) ÷ 2</p><small>This estimate excludes board normalisation. It does not predict admission.</small></section>
 ${link('colleges','Browse colleges')}`
}
function hubPage(r,id){
 if(Object.prototype.hasOwnProperty.call(categories,r)||r==='search')return directory(r);
 switch(r){
 case 'home':return dashboard();
 case 'item':return catalog[id]?itemPage(catalog[id]):heading('Listing unavailable')+link('search','Search again');
 case 'versus':return comparison();
 case 'saved':return shortlist();
 case 'boards':return heading('Job portals','Open the provider to check deadlines and submit applications.')+mainPortals();
 case 'tracker':return heading('My applications','Sorted by deadline. Dates and notes stay on your device.')+link('track/new','Add application')+sortedTasks().map(taskTile).join('');
 case 'track':return taskPage(id);
 case 'cutoff':return cutoff();
 default:return null
 }
}
function bindHub(r,id){
 if($('#query'))bindDirectory(r);
 const x=catalog[id];
 const pin=()=>{if(x?.id.startsWith('j'))s.pinned[id]=x};
 if($('#star'))$('#star').onclick=()=>{pin();s.stars=toggle(s.stars,id);save();const y=$('main').scrollTop;render();$('main').scrollTop=y};
 if($('#shareItem'))$('#shareItem').onclick=()=>share([x.name,x.area,x.detail,x.code,x.url].filter(Boolean).join('\n'));
 if($('#pairAdd'))$('#pairAdd').onclick=()=>{
  if(!s.pair.includes(id)&&(s.pair.length>=2||s.pair.length&&catalog[s.pair[0]]?.group!==x.group)){
   if(!confirm('Start a new comparison? This clears the previous selection.'))return;
   s.pair=[]
  }
  pin();s.pair=toggle(s.pair,id);save();if(s.pair.length===2)go('versus');else{const y=$('main').scrollTop;render();$('main').scrollTop=y}
 };
 document.querySelectorAll('[data-drop]').forEach(b=>b.onclick=()=>{s.pair=s.pair.filter(k=>k!==b.dataset.drop);save();render()});
 if($('#trackForm'))$('#trackForm').onsubmit=e=>{
  e.preventDefault();const obj=Object.fromEntries(new FormData(e.target));obj.name=obj.name.trim();
  if(!obj.name){alert('Enter an application name');return}
  pin();const k=id==='new'?'u'+Date.now():id;
  if(!/^[a-z0-9]+$/i.test(k)||Object.prototype.hasOwnProperty.call(Object.prototype,k))return;
  s.tasks[k]=obj;save();if(history.state?.from==='#tracker')history.back();else{history.replaceState({guide:true},'','#tracker');render()}
 };
 if($('#calendar'))$('#calendar').onclick=()=>{
  const t=s.tasks[id],when=new Date(t.due+'T09:00:00');
  if(window.AndroidGuide)return AndroidGuide.calendar(t.name,when.getTime());
  const day=t.due.replaceAll('-','');
  const a=document.createElement('a');
  a.href='data:text/calendar;charset=utf-8,'+encodeURIComponent(['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//KalviNext//EN','BEGIN:VEVENT','UID:'+id+'@kalvinext','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z','DTSTART:'+day+'T090000','DTEND:'+day+'T093000','SUMMARY:'+t.name.replace(/[;,\\]/g,' '),'END:VEVENT','END:VCALENDAR',''].join('\r\n'));
  a.download='KalviNext.ics';a.click()
 };
 if($('#delTask'))$('#delTask').onclick=()=>{if(confirm('Delete this application and its notes?')){delete s.tasks[id];save();if(history.state?.from==='#tracker')history.back();else{history.replaceState({guide:true},'','#tracker');render()}}};
 if($('#calc')){
  const score=()=>{
   const [m,p,c]=s.marks;
   $('#total').innerHTML=`<small>Estimated cutoff</small><h2>${+(m+(p+c)/2).toFixed(3)} / 200</h2>`;
  };
  $('#calc').onreset=e=>{
   e.preventDefault();delete s.marks;save();
   $('#calc').querySelectorAll('input').forEach(el=>el.value='');
   $('#total').textContent='';
  };
  if(s.marks)score();
  $('#calc').oninput=()=>$('#total').textContent='';
  $('#calc').onsubmit=e=>{e.preventDefault();s.marks=Array.from(new FormData(e.target).values(),Number);save();score();$('#total').scrollIntoView({block:'nearest'})}
 }
 if($('#printCV'))$('#printCV').onclick=()=>window.AndroidGuide?AndroidGuide.printResume():window.print();
}

