const JOBS={
  nurse:{pick:'Nurse or CNA',round:'Nurse',crew:'unit'},
  doctor:{pick:'Doctor, PA or resident',round:'Doctor',crew:'team'},
  tech:{pick:'Tech, pharmacy or therapy',round:'Hospital',crew:'department'},
  ems:{pick:'EMT or paramedic',round:'EMS',crew:'crew'},
  fire:{pick:'Firefighter',round:'Firefighter',crew:'station'},
  police:{pick:'Police or corrections',round:'Police',crew:'squad'},
  dispatch:{pick:'911 dispatcher',round:'Dispatch',crew:'center'},
  mixed:{pick:'Another shift job',round:'Shift life',crew:'crew'},
};
const $=id=>document.getElementById(id), P=new URLSearchParams(location.search);
const SLUG={nurse:'nurse',doctor:'doctor',tech:'hospital',ems:'ems',fire:'firefighter',police:'police',dispatch:'dispatch',mixed:'shift-life'};
const PAGE=document.body.dataset.job||null; // set on the eight job pages
const S=PAGE&&/^[0-5]$/.test(P.get('s')||'')?+P.get('s'):null;
// Letters, digits and dashes only, so a link can never carry anything personal
const TAG=(P.get('from')||'').toLowerCase().replace(/[^a-z0-9-]/g,'').slice(0,30)||(S!==null?'share':'direct');
let job=null,i=0,marks=[],theirs=null;
/* Counting: PostHog, one plain request per event. No library, no cookie, nothing
   saved on the device: the id is random and gone when the page closes, so it
   cannot follow anyone. Fails silently. Off on localhost and file://. */
const RUN=Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');
const count=(event,props={})=>{
  if(location.hostname!=='offunit.app') return;
  fetch('https://us.i.posthog.com/capture/',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({
    api_key:'phc_AvmptQkNH27RJggD7pyxrpFNDBYcnfabLZo382nxoCV3',event:'web_'+event,distinct_id:'web-'+RUN,
    properties:{...props,source:TAG,shared_link:S!==null,$process_person_profile:false}})}).catch(()=>{});
};
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

function stage(s){
  document.body.dataset.stage=s; scrollTo(0,0);
  const h=$(s).querySelector('h1,h2'); if(h) h.focus({preventScroll:true});
}
function badge(j,n,list,swing){
  const dots=list?`<div class="dots" aria-hidden="true">${list.map(ok=>`<svg class="${ok?'':'miss'}"><use href="#${ok?'ok':'no'}"/></svg>`).join('')}</div>`:'<div style="height:12px"></div>';
  return `<div class="hang ${swing?'swing':''}"><div class="strap"></div><div class="clip"></div><div class="id"><div class="job">${JOBS[j].round} round</div><div class="n" aria-label="${n===null?'Your score':n} of 5">${n===null?'?':n}<span>of 5</span></div>${dots}<div class="url">offunit.app/trivia</div></div></div>`;
}
function begin(j){ if(j!==job) theirs=j===PAGE?S:null;
  job=j;i=0;marks=[]; count('trivia_start',{job:j}); show(); stage('round'); }
function show(){
  const q=ROUNDS[job][i];
  $('rJob').textContent=JOBS[job].round+' round'; $('rNum').textContent=`${i+1} of 5`;
  drawMarks(); $('fact').innerHTML=''; $('dock').classList.remove('on');
  $('card').innerHTML=`<div class="enter"><div class="q"><h2 tabindex="-1">${esc(q.q)}</h2></div><div class="opts">${q.o.map((o,n)=>`<button class="opt" data-n="${n}"><span>${esc(o)}</span><svg class="y" aria-label="Correct"><use href="#ok"/></svg><svg class="n" aria-label="Wrong"><use href="#no"/></svg></button>`).join('')}</div></div>`;
  $('card').querySelector('h2').focus({preventScroll:true}); scrollTo(0,0);
}
function drawMarks(){ $('marks').innerHTML=[0,1,2,3,4].map(n=>`<i class="${n<marks.length?(marks[n]?'ok':'no'):n===i?'now':''}"></i>`).join(''); }
$('card').addEventListener('click',e=>{
  const b=e.target.closest('.opt'); if(!b||marks.length>i) return;
  const q=ROUNDS[job][i],n=+b.dataset.n,right=n===q.a; marks.push(right);
  $('card').querySelectorAll('.opt').forEach((x,k)=>{x.setAttribute('aria-disabled','true'); x.classList.add(k===q.a?'ok':k===n?'no':'dim')});
  $('fact').innerHTML=`<p class="fact enter"><b>${right?'Right.':'Not this time.'}</b> ${esc(q.f)}</p>`;
  $('next').textContent=i<4?'Next question':'See my score'; $('dock').classList.add('on'); drawMarks();
  const over=$('fact').getBoundingClientRect().bottom-(innerHeight-100);
  if(over>0) scrollBy({top:over,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
});
$('next').onclick=()=>{ if(i<4){i++;show()} else finish() };
function finish(){
  const n=marks.filter(Boolean).length; count('trivia_finish',{job,score:n});
  $('scoreBadge').innerHTML=badge(job,n,marks,true);
  let head=['Rough shift.','Rough shift.','Worth another go.','So close.','Solid round.','Flawless.'][n];
  let sub={5:'All five. Now find out who else can.',4:'One got away. See if anyone you work with gets all five.'}[n]||'See if the people you work with do any better.';
  if(theirs!==null){
    head=n>theirs?'You win.':n===theirs?'Dead even.':'They got you.';
    sub=`They got ${theirs}, you got ${n}. ${n>=theirs?'Send it back to the chat.':'Someone else can settle it.'}`;
  }
  $('vHead').textContent=head;$('vSub').textContent=sub;
  $('shareLabel').textContent='Challenge your '+JOBS[job].crew; stage('score');
}
$('share').onclick=async()=>{
  const n=marks.filter(Boolean).length,url=`https://offunit.app/trivia-${SLUG[job]}?s=${n}`,text=`I got ${n} of 5 on the ${JOBS[job].round} round. Your turn.`;
  count('trivia_share',{job,score:n});
  if(navigator.share&&matchMedia('(pointer: coarse)').matches){
    try{await navigator.share({text,url});return}catch(e){if(e.name==='AbortError')return}
  }
  try{await navigator.clipboard.writeText(`${text} ${url}`);toast('Copied. Paste it in your group chat.')}catch{prompt('Copy this link:',url)}
};
document.querySelectorAll('.store').forEach(b=>b.addEventListener('click',()=>count('trivia_store_tap',{store:b.dataset.store,job})));
$('leave').onclick=$('again').onclick=$('other').onclick=()=>{job=null;stage('start')};
$('accept').onclick=()=>begin(PAGE);
let tt;function toast(m){$('toast').textContent=m;$('toast').classList.add('on');clearTimeout(tt);tt=setTimeout(()=>$('toast').classList.remove('on'),3600)}

$('badges').innerHTML=Object.entries(JOBS).map(([k,v])=>`<button class="pick" data-j="${k}">${v.pick}</button>`).join('');
$('badges').onclick=e=>{const b=e.target.closest('.pick');if(b)begin(b.dataset.j)};
count('trivia_open',{job:PAGE});
if(PAGE){
  $('inviteBadge').innerHTML=badge(PAGE,S,null,true);
  if(S===null){
    $('invite').querySelector('h1').innerHTML=`${JOBS[PAGE].round} trivia. <em>Prove it.</em>`;
    $('inviteSub').textContent='Five quick questions. No signup, no looking it up.';
    $('accept').textContent='Start the round';
  }else $('inviteSub').textContent=`Someone you know got ${S} of 5 on the ${JOBS[PAGE].round} round. Same five questions, no signup.`;
  document.body.dataset.stage='invite';
}
