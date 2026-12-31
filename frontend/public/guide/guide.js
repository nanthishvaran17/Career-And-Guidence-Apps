'use strict';
const $ = s => document.querySelector(s);
const paths = {
 Home:'M3 10L12 3L21 10V21H15V14H9V21H3Z',
 Explore:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M16 8L13 13L8 16L11 11Z',
 Saved:'M5 3H19V21L12 16L5 21Z',
 Plan:'M9 6H21M9 12H21M9 18H21M2 5L4 7L6 4M2 11L4 13L6 10M2 17L4 19L6 16',
 Tools:'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',
 User:'M2 22Q3 14 12 14T22 22M17 7A5 5 0 1 1 7 7A5 5 0 1 1 17 7',
 Compare:'M4 7H20L16 3M20 17H4L8 21',
 Next:'M9 5L16 12L9 19',
 Study:'M2 9L12 4L22 9L12 14ZM6 12V17Q12 22 18 17V12M22 10V17'
};
const icon=n=>`<svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[n]}"/></svg>`;
const roles=[
 ['Software engineer','Coding','041','Build reliable apps for real users.','Computer science or an application development course','Learn functions and data structures','Build a homework tracker','Write tests for missing and duplicate entries','Publish a demo with setup instructions'],
 ['Cybersecurity analyst','Security','024','Help teams spot risks and protect accounts.','Computer science, networks or cybersecurity','Map how devices connect on a home network','Study access controls and log formats','Classify sample alerts in a training lab','Write an incident report with prevention steps'],
 ['Data analyst','Analytics','043','Turn raw numbers into decisions.','Statistics, economics or computing','Practise spreadsheet formulas','Clean a public dataset','Answer three questions using SQL','Explain a chart in a one-page report'],
 ['UX designer','Design','132','Make apps easier for people to use.','Interaction design or visual communication','Interview two volunteers about a daily task','Sketch two possible screen flows','Build a clickable prototype','Observe a usability test and revise the design'],
 ['Civil engineer','Engineering','504','Plan structures and infrastructure.','Civil engineering','Review geometry and basic mechanics','Learn to read a site plan','Make a scale model of a footbridge','Present design constraints to a mentor'],
 ['Teacher','Education','321','Help learners understand a subject.','Subject study and teacher training','Pick a difficult concept','Write a short lesson plan','Teach a volunteer and collect feedback','Revise the lesson and add a quiz'],
 ['Marketing specialist','Business','214','Connect a product with its audience.','Marketing, business or communication','Describe a customer group','Write a campaign brief','Design two sample posts','Plan how to measure engagement'],
 ['Public administrator','Public service','234','Coordinate services for a community.','Public administration or political science','Choose a local public service','Read its published guidelines','Map how a resident can apply','Write a proposal to simplify one step'],
 ['Product designer','Design','150','Develop and refine physical products.','Industrial or product design','Study how an everyday object is used','Sketch three improvements','Make a cardboard prototype','Test comfort and document changes'],
 ['Environmental scientist','Science','453','Study the environment using field data.','Environmental science, ecology or geography','Learn sampling basics','Record observations in a local park','Chart patterns in your observations','Present findings and limitations'],
 ['Healthcare coordinator','Health','325','Organise patient services and schedules.','Healthcare administration','Study care team roles','Draw a fictional appointment workflow','Make a schedule using fictional records','Identify delays and propose improvements'],
 ['Electronics engineer','Engineering','501','Design and test electronic devices.','Electronics or electrical engineering','Study digital logic','Model a circuit in a simulator','Simulate a sensor display','Document inputs and test results']
];
const traits=['Technology','Creativity','Leadership','Helping people','Analysis','Hands-on work'];
const questions=[
 ['Which activity sounds most enjoyable?','Write a program','Create an illustration','Lead a team','Tutor a classmate','Solve a logic puzzle','Make a model'],
 ['What would you do at a college fest?','Build the website','Design posters','Organise volunteers','Welcome visitors','Track the budget','Set up displays'],
 ['Which workshop would you join?','App development','Visual storytelling','Entrepreneurship','Mentoring','Data science','Robotics'],
 ['Which result would make you proud?','A useful digital tool','A distinctive design','A well-run event','A student gaining confidence','A discovery in the data','A working prototype']
];
const practice=[
 ['What comes after 3, 6, 12, 24?','36','48','42',1,'Double each number.'],
 ['A ₹500 book is discounted by 20%. What do you pay?','₹400','₹450','₹480',0,'Subtract ₹100 from ₹500.'],
 ['Which word is closest to precise?','Quick','Brief','Accurate',2,'Precise means exact.'],
 ['How many minutes are in 2.5 hours?','125','150','180',1,'Multiply 2.5 by 60.'],
 ['All roses are flowers. Which statement follows?','Every rose is a flower','All flowers are roses','No rose is a flower',0,'Roses are a subset of flowers.']
];
const key='trustpath.guide.v1';
let s={saved:[],done:{},answers:[],draft:[],cv:{}};
const warn=()=>$('#warning').textContent='Storage unavailable. Changes may be lost when you close the app.';
try{Object.assign(s,JSON.parse(localStorage.getItem(key)))}catch{warn()}
function save(){try{localStorage.setItem(key,JSON.stringify(s))}catch{warn()}}
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const link=(to,t)=>`<a class="btn" href="#${to}">${t} →</a>`;
const tile=(to,i,t,d)=>`<a class="tile" href="#${to}"><span class="icon">${icon(i)}</span><span><h3>${t}</h3><small>${d}</small></span>${icon('Next')}</a>`;
const title=(t,d='')=>`<h1>${t}</h1><p>${d}</p>`;
const rank=i=>s.answers.filter(v=>roles[i][2].includes(v)).length;
const ordered=()=>roles.map((_,i)=>i).sort((a,b)=>rank(b)-rank(a));
const career=i=>tile('role/'+i,'Study',roles[i][0],roles[i][1]+(s.answers.length?' · '+rank(i)+' of 4 interests aligned':''));
const count=i=>(s.done[i]||[]).length;
const ready=()=>s.answers.length===4;
const active=()=>Number.isInteger(s.plan);
function quiz(){
 const q=questions[s.draft.length];
 return `<div class="tag">Interests · ${s.draft.length+1} / 4</div><progress value="${s.draft.length+1}" max="4"></progress>${title(q[0],'Choose the one you like most.')}
 ${q.slice(1).map((v,i)=>`<button data-choice="${i}">${v}</button>`).join('')}${s.draft.length?'<button id="previous">← Previous question</button>':''}`
}
function detail(i){
 const [name,field,tags,desc,study,...steps]=roles[i];
 return `<div class="tag">${field}</div>${title(name,desc)}
 ${ready()?`<div class="box"><strong>${rank(i)} of 4 answers align</strong><p>${[...new Set(s.answers.filter(v=>tags.includes(v)))].map(v=>traits[v]).join(' · ')||'Try a sample activity before deciding.'}</p></div>`:''}
 <div class="row"><button data-save="${i}">${s.saved.includes(i)?'Remove saved':'Save career'}</button><a href="#compare/${i}" class="btn">Compare</a></div>
 <h2>Study options</h2><p>${study}</p><h2>First four steps</h2>
 ${steps.map((step,j)=>`<div class="box">${j+1}. ${step}</div>`).join('')}
 <button class="btn" data-start="${i}">${s.plan===i?'Open my plan':'Make this my plan'} →</button><small>Switching keeps progress for each path.</small>`
}
function plan(){
 if(!active())return title('My plan','Open a career and choose “Make this my plan” to start.')+link('explore','Choose a career');
 const i=s.plan;
 return title(roles[i][0],count(i)===4?'All steps complete! Add your project to your résumé.':count(i)+' of 4 steps complete')+`<progress value="${count(i)}" max="4"></progress>`+
 roles[i].slice(5).map((v,j)=>`<label class="tile"><input type="checkbox" data-step="${j}" ${(s.done[i]||[]).includes(j)?'checked':''}>${v}</label>`).join('')+
 `<button id="sharePlan">Share plan</button>`+link('resume','Build résumé')+link('explore','Change career')
}
const sites=[
 ['National Scholarship Portal','scholarships.gov.in','Search scholarship schemes'],
 ['NIRF','www.nirfindia.org','Explore institutions by discipline'],
 ['SWAYAM','swayam.gov.in','Browse online courses'],
 ['AICTE internships','internship.aicte-india.org','Find internships'],
 ['National Career Service','www.ncs.gov.in','Search jobs and career services']
];
const fields=['Full name','Contact','Education','Skills','Projects','Experience'];
function compare(a,b){
 const side=(i,other,label)=>`<section><label>${label}<select>${roles.map((r,k)=>`<option value="${k}" ${i===k?'selected':''} ${k===other?'disabled':''}>${r[0]}</option>`).join('')}</select></label></section>`;
 return title('Compare careers')+`<div class="row" id="pair">${side(a,b,'First career')}${side(b,a,'Second career')}</div>`+
 [[0,'Career'],[3,'Daily work'],[4,'Study options'],[6,'Try a project']].map(([k,t])=>`<h2>${t}</h2><div class="row" style="align-items:stretch"><div class="box">${roles[a][k]}</div><div class="box">${roles[b][k]}</div></div>`).join('')+`<div class="row">${link('role/'+a,'View first')}${link('role/'+b,'View second')}</div>`
}
function practicePage(){
 const questions=practice.map(([q,...r],j)=>{
  const choices=r.slice(0,3).map((v,k)=>`<label class="answer">
   <input type="radio" required name="q${j}" value="${k}" ${s.practiceDraft?.[j]===k?'checked':''}>
   <span>${v}</span></label>`).join('');
  return `<section class="box question" role="radiogroup" aria-labelledby="question${j}">
   <h3 id="question${j}"><span>${j+1}</span>${q}</h3>${choices}</section>`
 }).join('');
 return title('Aptitude practice','Choose one answer for each question.')+
  `<form id="test"><div class="meter"><progress max="${practice.length}"></progress><strong role="status"></strong></div>
   ${questions}<button class="btn">Check answers</button></form>`
}
function updatePractice(){
 const n=$('#test').querySelectorAll('input:checked').length;
 $('#test progress').value=n;
 $('#test strong').textContent=n+' of '+practice.length+' answered';
}
function page(route,i){
 switch(route){
 case 'quiz':return quiz();
 case 'results':return ready()?title('Your matches','Ranked by how many answers fit each career. Equal scores are ties. This is an interest guide, not an aptitude score.')+ordered().slice(0,3).map(career).join('')+link('explore','See all paths')+link('quiz','Retake quiz'):quiz();
 case 'explore':return title('Explore careers')+pick('search','Search','Search all directories','Schools, colleges, scholarships and jobs')+'<input type="search" aria-label="Search careers" placeholder="Search by career, field or course"><div id="list">'+ordered().map(career).join('')+'</div>';
 case 'role':return detail(i);

 case 'compare':{
  const a=i??s.saved[0]??ordered()[0];
  return compare(a,[...s.saved,...ordered()].find(x=>x!==a))
 }
 case 'plan':return plan();
 case 'practice':return practicePage();
 case 'score':return s.score?title(s.score.filter((v,j)=>v===practice[j][4]).length+' / 5 correct')+practice.map(([q,a,b,c,k,why],j)=>`<div class="box"><strong>${s.score[j]===k?'Correct':'Review'} · ${q}</strong><p>Your answer was ${[a,b,c][s.score[j]]}. ${why}</p><p>Answer — ${[a,b,c][k]}</p></div>`).join('')+link('practice','Try again'):link('practice','Start test');
 case 'tools':return title('Tools')+pick('search','Search','Search all','Education, funding and jobs')+pick('tracker','Clock','Application tracker','Dates and notes')+pick('cutoff','Calc','Cutoff calculator','Engineering admissions')+pick('versus','Compare','Compare shortlist','Schools, colleges or opportunities')+tile('quiz','Explore','Interest quiz',s.draft.length?'Resume quiz':'4 questions')+(ready()?tile('results','Plan','View matches','Based on your last quiz'):'')+tile('practice','Study','Aptitude practice','Logic, language and maths')+(s.score?tile('score','Plan','Last score','Review answers'):'')+tile('compare','Compare','Compare careers','Study options and projects')+tile('resume','Plan','Résumé builder','Edit and share')+tile('resources','Study','Study & work','Open official portals')+tile('profile','User','Profile','Name, education and storage')+(location.hostname==='guide.invalid'?'':'<a class="tile" href="/">Return to TrustPath website →</a>');
 case 'resources':return title('Study & work','These sites open in your browser. Internet required. Check eligibility and deadlines with each provider.')+sites.map(([t,url,d])=>`<a class="tile" href="https://${url}/" rel="noreferrer"><span>${icon('Study')}</span><span><h3>${t} ↗</h3><small>${d}</small></span></a>`).join('');
 case 'profile':return title('My profile','Your guide and résumé stay on this device. Anyone using this app can see them. Clearing app data removes them.')+`<form id="person"><label>Current stage${select('stage','Choose a stage',['School','After Class XII','College','Graduate'],s.stage)}</label><label>Display name<input name="name" maxlength="50" value="${esc(s.name)}"></label><label>Current education<input name="edu" maxlength="100" value="${esc(s.edu)}"></label><button class="btn">Save profile</button></form><h2>Device storage</h2>${link('reset','Clear guide data')}`;
 case 'reset':return title('Clear guide data?','This deletes the local profile, résumé, quiz results, shortlist, applications, notes and all progress.')+'<button class="danger" id="erase">Delete all guide data</button>'+link('profile','Cancel');
 case 'resume':return title('Build a résumé','Draft saved on this device as you type.')+`<form id="cv">${fields.map((f,k)=>`<label>${f}<textarea maxlength="1500" rows="${k<2?1:3}" name="${k}" ${k===0?'required':''}>${esc(s.cv[k]??(k===0?s.name:k===2?s.edu:''))}</textarea></label>`).join('')}<button class="btn">Preview résumé</button></form>`;
 case 'preview':return title('Résumé preview')+`<pre class="box">${esc(cvText())}</pre><button class="btn" id="printCV">Print / Save PDF</button><button id="shareCV">Share résumé</button>${link('resume','Edit résumé')}`;
 default:return dashboard()
 }
}
const cvText=()=>fields.map((f,k)=>s.cv[k]?.trim()?(k>1?f.toUpperCase()+'\n':'')+s.cv[k].trim():'').filter(Boolean).join('\n\n');
async function share(text){
 if(window.AndroidGuide)return AndroidGuide.share(text);
 try{if(navigator.share)return await navigator.share({text})}catch(e){if(e.name==='AbortError')return}
 $('#copyFallback')?.remove();
 const pre=document.createElement('textarea');pre.rows=8;pre.readOnly=true;pre.value=text;
 pre.id='copyFallback';pre.setAttribute('aria-label','Text to copy');
 $('main').append(pre);pre.focus();pre.select();
}
const toggle=(arr,v)=>arr.includes(v)?arr.filter(x=>x!==v):[...arr,v];
function render(){
 let [r,id]=location.hash.slice(1).split('/');
 r=r||'home';
 const i=/^\d+$/.test(id)&&roles[+id]?+id:undefined;
 if(r==='role'&&i===undefined)r='explore';
 $('#profile').innerHTML=esc(s.name?.slice(0,2).toUpperCase())||icon('User');
 const section=['role','colleges','schools','jobs','funding','item','search','boards','resources'].includes(r)?'explore':
  ['versus','tracker','track'].includes(r)?'saved':
  ['quiz','results','compare','practice','score','cutoff','resume','preview','profile','reset'].includes(r)?'tools':r;
 $('nav').innerHTML=['Home','Explore','Saved','Plan','Tools'].map(n=>`<a href="#${n.toLowerCase()}" ${section===n.toLowerCase()?'aria-current="page"':''}>${icon(n)}${n}</a>`).join('');
 const main=$('main');
 main.dataset.page=r;
 document.querySelector('#back')?.remove();
 const subpage=!['home','explore','saved','tools','plan'].includes(r);
 document.body.classList.toggle('subpage',subpage);
 if(subpage)$('header').insertAdjacentHTML('afterbegin','<a href="#home" class="back" id="back"><svg width="20" height="20" viewBox="0 0 24 24"><path d="M15 5L8 12L15 19" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>Back</a>');
 main.innerHTML=hubPage(r,id)??page(r,i);
 bindHub(r,id);
 if($('#back'))$('#back').onclick=e=>{if(history.state?.guide){e.preventDefault();history.back()}};
 function bindPair(){
  $('#pair').onchange=()=>{
   const [a,b]=Array.from(document.querySelectorAll('select'),v=>+v.value);
   main.innerHTML=compare(a,b);bindPair()
  }
 }
 if($('#pair'))bindPair();
 if($('#list')){
  $('input').value=history.state?.careerQuery||'';
  $('input').oninput=e=>{
  history.replaceState({...history.state,careerQuery:e.target.value},'',location.href);
  const q=e.target.value.trim().toLowerCase();
  $('#list').innerHTML=ordered().filter(k=>roles[k].slice(0,5).join(' ').toLowerCase().includes(q)).map(career).join('')||'<p>No matches. Try a subject like design.</p>'
 };
  $("input").dispatchEvent(new Event("input"));
 }
 if($('#test')){
  updatePractice();
  $('#test').onchange=e=>{
   s.practiceDraft??={};
   s.practiceDraft[e.target.name.slice(1)]=Number(e.target.value);
   save();updatePractice()
  }
 }
 if($('#cv'))$('#cv').oninput=()=>{s.cv=Object.fromEntries(new FormData($('#cv')));save()};
 main.scrollTop=0
}
function go(route){
 history.replaceState({...history.state,y:$('main').scrollTop},'',location.href);
 history.pushState({guide:true,from:location.hash},'','#'+route);render()
}
document.addEventListener('click',e=>{
 const anchor=e.target.closest('a');
 if(anchor&&!e.defaultPrevented&&anchor.getAttribute('href').startsWith('#')){
  e.preventDefault();if(location.hash!==anchor.hash)go(anchor.hash.slice(1));else $('main').scrollTop=0;return
 }
 const b=e.target.closest('button');if(!b||b.form||!document.contains(b))return;
 if(b.onclick||b.id==='more'||b.id==='clearFilter'||b.hasAttribute('data-drop'))return;
 const d=b.dataset;
 if(d.choice!==undefined){
  s.draft.push(d.choice);
  if(s.draft.length===4){s.answers=s.draft;s.draft=[];save();go('results');return}
 }else if(b.id==='previous')s.draft.pop();
 else if(d.save!==undefined)s.saved=toggle(s.saved,+d.save);
 else if(d.start!==undefined){s.plan=+d.start;save();go('plan');return}
 else if(b.id==='erase'){for(const k of Object.keys(filters))delete filters[k];s={saved:[],done:{},answers:[],draft:[],cv:{}};initHub();save();go('home');return}
 else if(b.id==='shareCV')return share(cvText());
 else if(b.id==='sharePlan')return share([roles[s.plan][0],...roles[s.plan].slice(5).map((v,j)=>((s.done[s.plan]||[]).includes(j)?'✓ ':'□ ')+v)].join('\n'));
 save();render()
});
document.addEventListener('change',e=>{
 if(e.target.dataset.step===undefined)return;
 s.done[s.plan]=toggle(s.done[s.plan]||[],+e.target.dataset.step);save();
 const y=$('main').scrollTop;render();$('main').scrollTop=y
});
document.addEventListener('submit',e=>{
 e.preventDefault();const form=e.target,data=new FormData(form);
 if(form.id==='test'){
  s.score=practice.map((_,i)=>Number(data.get('q'+i)));
  delete s.practiceDraft;save();go('score')
 }
 if(form.id==='person'){s.stage=$('#stage').value;s.name=data.get('name').trim();s.edu=data.get('edu').trim();save();go('home')}
 if(form.id==='cv'){
  if(!data.get('0').trim()){alert('Enter your name');return}
  s.cv=Object.fromEntries(data);save();go('preview')
 }
});
initHub();
window.addEventListener('popstate',()=>{render();$('main').scrollTop=history.state?.y||0});
render();
