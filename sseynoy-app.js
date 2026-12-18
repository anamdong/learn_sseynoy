'use strict';
const $=id=>document.getElementById(id),app=$('app');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
// Ignore sentence punctuation/case for grading; retain accents, letters, apostrophes and hyphens.
const norm=s=>s.normalize('NFC').toLowerCase().trim().replace(/[’‘]/g,"'").replace(/[.,!?。？！；;]/g,'').replace(/\s+/g,' ');
const retiredExamples=EXPANSION.corrections?.retired_examples||{};
const isActiveExample=e=>!!e&&!retiredExamples[e.id];
// Later creator judgments supersede the older water-request model while preserving unit IDs.
for(const unit of COURSE.units)unit.examples=unit.examples.map(id=>retiredExamples[id]?.replacement||id);
const allExamples=[...COURSE.examples.filter(isActiveExample),...EXPANSION.examples];
const allWords=[...COURSE.words,...EXPANSION.lexicon.map(w=>({...w,id:`draft-${w.form}`,status:w.usage_status==='creator_approved_in_context'?'creator_approved_expansion':'proposed_for_creator_review'}))];
const lexicalDictionary=[...allWords,...(typeof SSEYNOY_LEXICON==='undefined'?[]:[...(SSEYNOY_LEXICON.loanwords||[]),...SSEYNOY_LEXICON.core])];
const isProposal=e=>e?.status==='proposed_for_creator_review';
const extraGlosses={
  'it-gàa':'one + general classifier','it-gueon':'one + book classifier',"yí'ng":'not completed yet',"shik'gwa":'experienced eating','úe':'rain','rinsay':'people','kuínsay':'dogs','dek':'possessive ending','John':'John'
};
const glossary=[...allWords.map(w=>({form:w.form,gloss:w.english_gloss})),...Object.entries(extraGlosses).map(([form,gloss])=>({form,gloss}))]
  .filter(x=>x.form&&!x.form.startsWith('-')&&!x.form.startsWith("'"))
  .filter((x,i,a)=>a.findIndex(y=>norm(y.form)===norm(x.form))===i)
  .sort((a,b)=>b.form.length-a.form.length);
const regexEsc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
for(const x of glossary)x.pattern=new RegExp(`(^|[^\\p{L}\\p{M}\\p{N}'’\\-])(${regexEsc(x.form)})(?=$|[^\\p{L}\\p{M}\\p{N}'’\\-])`,'iu');
function sseynoyText(text){
  let rest=String(text),html='';
  while(rest){
    let found=null;
    for(const item of glossary){const m=item.pattern.exec(rest);if(!m)continue;const start=m.index+m[1].length;if(!found||start<found.start||(start===found.start&&m[2].length>found.match.length))found={item,start,match:m[2]}}
    if(!found){html+=esc(rest);break}
    html+=esc(rest.slice(0,found.start));
    html+=`<button type="button" class="sseynoy-token" title="Show English meaning" aria-label="Show the English meaning of ${esc(found.match)}" onclick="showGloss(event,'${encodeURIComponent(found.match)}','${encodeURIComponent(found.item.gloss)}')">${esc(found.match)}</button>`;
    rest=rest.slice(found.start+found.match.length);
  }
  return `<span data-sseynoy lang="art">${html}</span>`;
}
const glossPopup=document.createElement('div');
glossPopup.id='glossPopup';glossPopup.className='gloss-popup';glossPopup.hidden=true;glossPopup.setAttribute('role','dialog');glossPopup.setAttribute('aria-label','Word meaning');
glossPopup.innerHTML='<button class="gloss-close" type="button" aria-label="Close word meaning" onclick="closeGloss()">×</button><strong id="glossWord"></strong><span id="glossMeaning"></span>';
document.body.appendChild(glossPopup);
let glossTrigger=null;
function showGloss(event,word,meaning){glossTrigger=event.currentTarget;if(session&&!session.checked)session.assisted=true;event.preventDefault();event.stopPropagation();$('glossWord').textContent=decodeURIComponent(word);$('glossMeaning').textContent=decodeURIComponent(meaning);glossPopup.hidden=false;const r=event.currentTarget.getBoundingClientRect(),w=Math.min(300,innerWidth-24);glossPopup.style.width=`${w}px`;glossPopup.style.left=`${Math.max(12,Math.min(innerWidth-w-12,r.left+r.width/2-w/2))}px`;glossPopup.style.top=`${Math.min(innerHeight-glossPopup.offsetHeight-12,r.bottom+10)}px`;glossPopup.querySelector('.gloss-close').focus({preventScroll:true})}
function closeGloss(){glossPopup.hidden=true;glossTrigger?.focus({preventScroll:true})}
function glossify(selector){document.querySelectorAll(selector).forEach(el=>{if(!el.querySelector('.sseynoy-token'))el.innerHTML=sseynoyText(el.textContent)})}
document.addEventListener('click',e=>{if(!glossPopup.hidden&&!glossPopup.contains(e.target))closeGloss()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeGloss()});
const KEY='sseynoy-learn-v3';
const DAY=86400000,REVIEW_INTERVALS=[1,3,7,14,30];
let storageAvailable=true;
function readStored(key){try{return JSON.parse(localStorage.getItem(key)||'null')}catch(e){return null}}
const legacy=readStored('sseynoy-learn-v1'),legacyStudio=readStored('sseynoy-studio-v2');
let state={version:3,xp:Number(legacy?.xp)||0,dates:Array.isArray(legacy?.dates)?legacy.dates:[],done:{},missed:[],daily:{},legacy:{v1:legacy,v2:legacyStudio}};
const stored=readStored(KEY);if(stored?.version===3){state={...state,...stored};state.missed=Array.isArray(stored.missed)?stored.missed:[];state.dates=Array.isArray(stored.dates)?stored.dates:[];state.done=stored.done&&typeof stored.done==='object'?stored.done:{};state.daily=stored.daily&&typeof stored.daily==='object'?stored.daily:{};state.xp=Math.max(0,Number(stored.xp)||0)}
// Keep the storage key and IDs stable for existing learners.
state.reviews=state.reviews&&typeof state.reviews==='object'&&!Array.isArray(state.reviews)?state.reviews:{};
state.unitParts=state.unitParts&&typeof state.unitParts==='object'&&!Array.isArray(state.unitParts)?state.unitParts:{};
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));storageAvailable=true}catch(e){storageAvailable=false}$('storageNotice').hidden=storageAvailable;stats()}
function stats(){$('xp').textContent=`${state.xp} XP`;let n=0,d=new Date();const date=x=>`${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`;if(!state.dates.includes(date(d)))d.setDate(d.getDate()-1);while(state.dates.includes(date(d))){n++;d.setDate(d.getDate()-1)}$('streak').textContent=`${n} ${n===1?'day':'days'}`}
const accentless=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
// The complete generated inventory is already converted once, with tone restoration.
const readingSystem=READING_DATA.system;
const priorCharacterRows=new Map(COURSE.dictionary.map(r=>[r.character,r]));
const effectiveReadings=READING_DATA.characters.map(([character,sinoReadings,colloquialReadings])=>({
 character,sinoReadings,colloquialReadings,preferred:sinoReadings[0]||colloquialReadings[0],
 snapshot:priorCharacterRows.get(character)?.preferred||'',
 override:{kind:readingSystem.creatorCorrections[character]?'confirmed':'current-system'}
}));

COURSE.dictionary=effectiveReadings;
COURSE.readingUpdate=readingSystem;
const EX=Object.fromEntries(allExamples.map(e=>[e.id,e]));
const evidenceType=e=>(e.status||'').split(';')[0].trim();
function provenance(){return ''}
// Explicit alternatives/optional particles are expanded for checking, while source strings remain untouched.
function variants(raw){return raw.split(' / ').flatMap(s=>{s=s.trim();let a=[s];if(s.includes('nay (nung)'))a=[s.replace('nay (nung)','nay'),s.replace('nay (nung)','nung')];for(const particle of ['yeo','shé'])a=a.flatMap(x=>x.includes(`(${particle})`)?[x.replace(`(${particle})`,particle),x.replace(`(${particle})`,'')]:[x]);return a.map(x=>x.replace(/\s+/g,' ').replace(/\s+([.?!])/g,'$1').trim())})}
const canonical=e=>variants(e.sseynoy)[0];
const tokenized=s=>s.replace(/[.?!。？！,，]/g,'').trim().split(/\s+/);
const isLessonExample=e=>!!e&&(['explicit','creator_confirmed_2026-11-25','creator_approved_expansion'].includes(evidenceType(e))||(isProposal(e)&&!!state.expansionEnabled));
const explicit=allExamples.filter(e=>!isProposal(e)&&isLessonExample(e));
const basicWords=allWords.filter(w=>['contextual_gloss','creator_confirmed_2026-11-21','creator_confirmed_2026-11-25','creator_approved_expansion','creator_plural_reform'].includes(w.status)&&!w.form.startsWith('-')&&!w.form.startsWith("'"));
const explanations={
e0:'Use sek before the noun for my. The expanded alternative soi dek ga is also accepted.',e1:'jek is the contracted possessive of je: use it before a noun for your.',e2:'The third-person possessive is ydek.',e3:'With a named owner, place gàa between the name and the noun: John gàa ga.',e4:'Nominal possessor + gàa + noun is attested here.',e5:'Independent possession uses soi gàa; yeo is optional.',e6:'Both it-gueon shuh and it-gàa shuh are explicitly supplied. yeo is optional.',e8:'oe marks the progressive here; ka stays in place and keo marks the question.',e9:'The place question uses kachúh. Do not replace xàng with a guessed synonym.',e10:"The negative contraction appears on yí in this question: yí'ng.",e11:'The attested in-process construction is oe … shé cheng.',e12:'The colloquial pronouns are soi (I/me) and je (you).',e13:'Nominal identity uses vi; my is sek.',e15:"Negation precedes the modal: fue yok. yok'ng was rejected.",e18:"zhi'ng is an attested contraction. It is not a template for every verb.",e22:"oe'ng shik is explicitly supplied; shik'ng is rejected.",e23:"Keep the experiential spelling shik'gwa and the preceding zung.",e26:'nay and nung are both supplied as ability forms in this sentence.',e30:'The source specifically writes sik in this relative clause. Its relationship to shik is unresolved; preserve sik.',e32:'gy is attested in this possessive relative, not a universal replacement for ydek.',e41:'Both supplied source-position variants are accepted.',e54:'The comparison follows adjective + oe + comparator.',e55:'The equative uses yu … dueng + adjective.',e56:'The corrected superlative form is zùy.',e82:'This passive has patient + bỳ + verb + oe + agent. ta means other here, not the colloquial third-person pronoun.',e84:'The corrected word for must here is su.',e87:'The supplied preference form is neng, not ning.',e88:'Preserve dáey for wait.',e89:'The corrected spellings are sý (wash) and shóu (hand).'};
function explanation(e){return e.learner_note||explanations[e.id]||patternFor(e)}
function patternFor(e){const i=allUnits.findIndex(u=>u.examples.includes(e.id));return planAt(i)?.notice||'Keep the accents and word order of the model. Compare its form with its meaning.'}
const tasks={};
function register(q){tasks[q.id]=q;return q}
function meaningOptions(e){
 const related=COURSE.units.filter(u=>u.examples.includes(e.id)).flatMap(u=>u.examples).map(id=>EX[id]);
 const pool=[...shuffle(related),...shuffle(explicit)];
 return [e.english,...[...new Set(pool.filter(x=>x.english!==e.english&&norm(x.sseynoy)!==norm(e.sseynoy)).map(x=>x.english))].slice(0,3)];
}
allExamples.filter(e=>evidenceType(e)!=='accepted_batch').forEach(e=>{
const tokens=tokenized(canonical(e));register({id:`build:${e.id}`,type:'build',e,prompt:e.english,answer:tokens.join(' '),answers:allExamples.filter(x=>evidenceType(x)!=='accepted_batch'&&x.english===e.english&&(isProposal(e)||!isProposal(x))).flatMap(x=>variants(x.sseynoy)),tokens});
register({id:`meaning:${e.id}`,type:'meaning',e,prompt:e.sseynoy,answer:e.english,options:meaningOptions(e)});
register({id:`type:${e.id}`,type:'type',e,prompt:e.english,answer:canonical(e),answers:allExamples.filter(x=>evidenceType(x)!=='accepted_batch'&&x.english===e.english&&(isProposal(e)||!isProposal(x))).flatMap(x=>variants(x.sseynoy))});
if(tokens.length>1){const index=Math.min(1,tokens.length-1),answer=tokens[index];register({id:`gap:${e.id}`,type:'gap',e,prompt:tokens.map((w,i)=>i===index?'____':w).join(' '),answer,options:[answer,...shuffle(['soi','je','y','fue','shuh','ga','coy','vi','oe','shé'].filter(w=>norm(w)!==norm(answer))).slice(0,3)]})}
});
const dialogues=[
{title:'Where are you going?',description:'Talk about your plans and say goodbye.',turns:[['e9','e11','Say that you are going home.'],['e16','e16','Say “See you tomorrow” in return.']]},
{title:'A meal together',description:'Answer a question and ask for a cup.',turns:[['e10','e21','Say that you have not eaten yet.'],['e8','e22','Say that you are not eating.'],[null,'p02-04','At the table, ask your partner to give you that cup.']]},
{title:'Books & understanding',description:'Respond to a book introduction and end the exchange.',turns:[['e13','e17','Say that you know.'],['e60','e59','Say that you understand a little.'],['e16','e16','Say “See you tomorrow” in return.']]},
{title:'A gift for you',description:'Respond about a book, present a gift, and invite a look.',turns:[['e13','g1125-0','Say that you have already read this book.'],[null,'g1125-5','You hand a friend a present. Say that you bought this for them.'],[null,'g1125-9','Your friend has the present. Invite them to have a look.']]}
];
dialogues.push(...EXPANSION.situations);
dialogues.forEach((d,i)=>d.turns.forEach(([partner,reply,goal],j)=>{const e=EX[reply];register({id:`talk:${i}:${j}`,type:'talk',e,partner:EX[partner],prompt:goal,answer:canonical(e),options:[canonical(e),...shuffle(explicit.filter(x=>x.id!==e.id&&x.english!==e.english)).map(canonical).filter(x=>norm(x)!==norm(canonical(e))).slice(0,2)]})}));
const stories=[{title:'Around the house',lines:['e34','e35','e36'],questions:[['Where is the book?','On the table',['On the table','Under the table','Behind the house'],'e34'],['What is under the table?','The dog',['The dog','The book','A tree'],'e35'],['What is behind the house?','A tree',['A tree','A dog','A book'],'e36']]},{title:'A small conversation',lines:['e10','e21','p02-04'],questions:[['What is the first question about?','Whether you have eaten',['Whether you have eaten','Where you are going','Whose book this is'],'e10'],['Has the speaker eaten yet?','Not yet',['Not yet','Yes','The line does not answer'],'e21'],['What does the speaker ask for?','That cup',['That cup','A book','Food'],'p02-04']]},{title:'How the meaning changes',lines:['g1125-3','g1125-11','g1125-12'],questions:[['Who does he hate?','Himself',['Himself','Everyone','The speaker'],'g1125-3'],['In the second line, what is negated?','Wanting everyone to come',['Wanting everyone to come','Everyone coming','Loving each other'],'g1125-11'],['In the third line, what is negated?','Everyone coming',['Everyone coming','Wanting','Buying this'],'g1125-12']]}];
stories.push(...EXPANSION.scenes);
stories.forEach((story,i)=>story.questions.forEach(([prompt,answer,options,e],j)=>register({id:`story:${i}:${j}`,type:'story',story:i,e:EX[e],prompt,answer,options})));
COURSE.acceptability.forEach((r,i)=>register({id:`fix:${i}`,type:'fix',rule:r,prompt:`Choose the supplied correction for “${r.form}”.`,answer:r.preferred_alternative,options:[r.preferred_alternative,...shuffle(COURSE.acceptability.filter(x=>x!==r).map(x=>x.preferred_alternative)).slice(0,2)]}));

const soundAnswer=r=>r.spelling==='ey'?`Long monophthong /${r.ipa}/`:`Diphthong /${r.ipa}/`;
COURSE.diphthongs.forEach(r=>register({id:`sound:${r.spelling}`,type:'sound',sound:r,prompt:`Which pronunciation is supplied for ${r.spelling}?`,answer:soundAnswer(r),options:[soundAnswer(r),...shuffle([...new Set(COURSE.diphthongs.map(soundAnswer))].filter(x=>x!==soundAnswer(r))).slice(0,3)]}));
// Contrast complete attested models; never manufacture distractor sentences.
const contrastPairs=[['g1125-11','g1125-12'],['e0','e1'],['g1125-9','g1125-10']];
for(const pair of contrastPairs)for(const id of pair){const e=EX[id];register({id:`contrast:${id}`,type:'contrast',e,prompt:`Which sentence means “${e.english}”?`,answer:canonical(e),options:pair.map(x=>canonical(EX[x]))})}
const allUnits=[...COURSE.units,...EXPANSION.units];
const unitAt=i=>allUnits[i];
const approvedExpansionUnits=()=>EXPANSION.units.filter(u=>u.status==='creator_approved');
const pendingExpansionUnits=()=>EXPANSION.units.filter(u=>u.status!=='creator_approved');
const unitAvailable=i=>i<COURSE.units.length||unitAt(i).status==='creator_approved'||state.expansionEnabled;
const planAt=i=>i<COURSE.units.length?CURRICULUM[i]:EXPANSION.units[i-COURSE.units.length];
function unitChunks(i){const a=unitAt(i).examples;return Array.from({length:Math.ceil(a.length/3)},(_,p)=>a.slice(p*3,p*3+3))}
function nextPart(i){const chunks=unitChunks(i);return chunks.findIndex((_,p)=>!state.unitParts[`${i}:${p}`])<0?0:chunks.findIndex((_,p)=>!state.unitParts[`${i}:${p}`])}
function reviewKey(q){return q.e&&['meaning','build','gap','type','talk','contrast'].includes(q.type)?q.e.id:null}
function recordReview(q,good,assisted,now=Date.now()){
 const key=reviewKey(q);if(!key)return;
 const old=state.reviews[key]||{stage:0,due:now+600000,attempts:0,lapses:0};
 const r={...old,attempts:old.attempts+1,lastSeen:now};
 if(!good){r.stage=0;r.lapses++;r.lastFailure=now;r.due=now+600000}
 else if(q.type==='type'&&!assisted){
  const separated=!r.lastQualified||(now>=r.due&&now-r.lastQualified>=DAY);
  const recovered=!r.lastFailure||now-r.lastFailure>=600000;
  if(separated&&recovered){r.stage=Math.min(REVIEW_INTERVALS.length,r.stage+1);r.lastQualified=now;r.due=now+REVIEW_INTERVALS[r.stage-1]*DAY;r.independent=(r.independent||0)+1}
 }
 state.reviews[key]=r;
}
function duePhrases(now=Date.now()){return Object.entries(state.reviews).filter(([id,r])=>isActiveExample(EX[id])&&(!isProposal(EX[id])||state.expansionEnabled)&&Number.isFinite(r.due)&&r.due<=now).sort((a,b)=>a[1].due-b[1].due).map(([id])=>tasks[`type:${id}`]).filter(Boolean)}
function activeReviewValues(){return Object.entries(state.reviews).filter(([id])=>isActiveExample(EX[id])&&(state.expansionEnabled||!isProposal(EX[id]))).map(([,r])=>r)}
function availableMissed(){return state.missed.filter(id=>tasks[id]&&(state.expansionEnabled||!isProposal(tasks[id].e)))}
function reviewSummary(){const values=activeReviewValues(),due=duePhrases().length;return {due,retained:values.filter(r=>(r.independent||0)>=2&&r.stage>=2).length,total:values.length}}
function dueLabel(){const dates=activeReviewValues().map(r=>r.due).filter(Number.isFinite);if(!dates.length)return 'Your first lesson starts your review plan.';const next=Math.min(...dates);return next<=Date.now()?'Some phrases are ready to recall.':`Next review: ${new Date(next).toLocaleString(undefined,{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})}.`}
function startReview(){launch(duePhrases().slice(0,8),'Spaced review')}
function nextUnitIndex(){const i=allUnits.findIndex((_,i)=>unitAvailable(i)&&!state.done[i]);return i<0?0:i}
function availablePaused(){const p=state.pausedLesson;return p&&(state.expansionEnabled||!p.session.qs.some(q=>isProposal(EX[q.e?.id]||q.e)))?p:null}
function recommend(){if(availablePaused())resumeLesson();else if(duePhrases().length)startReview();else preview(nextUnitIndex())}
function learningPlan(){
 const r=reviewSummary(),paused=availablePaused(),i=nextUnitIndex(),u=unitAt(i),example=EX[u.examples[0]];
 const heading=paused?'Pick up where you left off':r.due?`Recall ${r.due} due ${r.due===1?'phrase':'phrases'}`:u.title;
 const detail=paused?`${paused.session.title} · question ${paused.session.n+1} of ${paused.session.qs.length}`:r.due?'A short recall session before adding something new.':`Lesson ${nextPart(i)+1} of ${unitChunks(i).length} · About 4 minutes`;
 return `<section class="panel review-plan"><div><span class="eyebrow">${paused?'Continue':r.due?'Spaced recall':`Your next lesson · Unit ${String(i+1).padStart(2,'0')}`}</span><h2>${esc(heading)}</h2><p>${esc(detail)}</p><p class="small">${esc(dueLabel())}</p><button class="primary" onclick="recommend()">${paused?'Resume lesson':r.due?'Review now':'Start short lesson'} →</button></div><div class="phrase-preview"><span class="eyebrow">A phrase you’ll use</span><strong>${sseynoyText(canonical(example))}</strong><p>${esc(example.english)}</p></div></section>`;
}
function setExpansion(enabled){state.expansionEnabled=!!enabled;save();show('learn');if(enabled)document.getElementById('expansionPath')?.scrollIntoView({block:'start'})}
function proposalNotice(unit=null){
 const examples=unit?unit.examples.map(id=>EX[id]):EXPANSION.examples,pending=examples.filter(isProposal).length,approved=examples.length-pending;
 if(!pending)return '';
 return `<aside class="proposal-notice"><strong>Expansion preview</strong><p>${pending} ${pending===1?'sentence awaits':'sentences await'} the creator’s language review.${approved?` ${approved} ${approved===1?'sentence has':'sentences have'} already been approved.`:''} Unreviewed sentences remain proposals.</p><a href="curriculum-review.html">Review the sentences and their evidence →</a></aside>`;
}
function unitRow(u,i){const completed=!!state.done[i],parts=unitChunks(i).length,covered=unitChunks(i).filter((_,p)=>state.unitParts[`${i}:${p}`]).length;return `<section class="unit ${i===nextUnitIndex()?'current-unit ':''}${i>=COURSE.units.length&&u.status!=='creator_approved'?'draft-unit ':''}${completed?'complete':''}"><div class="num" aria-label="Unit ${i+1}${completed?', completed':''}">${completed?'<img src="assets/icons/check.svg" alt="Completed" width="20" height="20">':String(i+1).padStart(2,'0')}</div><div class="info"><h3>${esc(u.title)}</h3><p class="muted">${completed?'Completed · ':covered?`${covered} of ${parts} completed · `:''}${parts} short lessons</p><p class="unit-goal">${esc(planAt(i).goal)}</p></div><button onclick="preview(${i})" aria-label="${completed?'Revisit':'Start'} ${esc(u.title)}">${completed?'Revisit':'Start'} <img class="ui-icon" src="assets/icons/chevron.svg" alt="" width="20" height="20"></button></section>`}

let current='learn',session=null,matching=null,flashIndex=0;
function show(tab){document.body.classList.remove('in-session');closeGloss();session=null;matching=null;current=['learn','practice','words','guide'].includes(tab)?tab:'learn';$('nav').hidden=false;document.querySelectorAll('[data-tab]').forEach(a=>{a.classList.toggle('active',a.dataset.tab===current);if(a.dataset.tab===current)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});({learn,practice,words,guide})[current]();document.title=`Sseynoy · ${current[0].toUpperCase()+current.slice(1)}`;window.scrollTo(0,0)}
function navigate(tab){if(location.hash===`#${tab}`)show(tab);else location.hash=tab}
function card(icon,title,desc,action,label='Start practice'){return `<section class="panel"><span class="activity-icon">${title.includes('conversation')?'Situations':title.includes('Reading')?'Readings':'Practice'}</span><h2>${title}</h2><p class="muted">${desc}</p><button class="primary" onclick="${action}">${label} →</button></section>`}
function learn(){
 const done=allUnits.filter((_,i)=>unitAvailable(i)&&state.done[i]).length,total=allUnits.filter((_,i)=>unitAvailable(i)).length,goal=state.daily[today()]||0;
 const groups=[['First conversations','People, possessions, questions, and time.',0,4],['Describe your world','Relatives, places, actions, comparisons, and reference.',4,9],['Connect the ideas','Requests, topics, relationships, and point of view.',9,14]];
 const recommended=nextUnitIndex(),r=reviewSummary();
 app.innerHTML=`<div class="page-heading"><div><span class="eyebrow">Learning path</span><h1>${availablePaused()?'Pick up where you left off.':'A little more Sseynoy, every day.'}</h1><p class="muted">${done} of ${total} units completed. A few focused minutes, then a little practice.</p></div><div class="daily"><strong>Today’s practice</strong><span>${goal} / 5 correct answers</span><progress value="${Math.min(goal,5)}" max="5" aria-label="Daily goal"></progress></div></div>${learningPlan()}<div class="dashboard-grid"><div><div class="section-heading"><h2>Your learning path</h2><a href="learning-method.html">How learning works</a></div><div class="course-chapters">${groups.map(([title,desc,start,end],chapter)=>`<details class="chapter" ${recommended>=start&&recommended<end?'open':''}><summary><span class="chapter-number">${String(chapter+1).padStart(2,'0')}</span><span><strong>${title}</strong><small>${desc}</small></span><span class="chapter-count">${COURSE.units.slice(start,end).filter((_,j)=>state.done[start+j]).length}/${end-start}</span></summary><div class="chapter-units">${COURSE.units.slice(start,end).map((u,j)=>unitRow(u,start+j)).join('')}</div></details>`).join('')}</div>${approvedExpansionUnits().length?`<section class="approved-additions"><div class="section-heading"><h2>Approved additions</h2></div><div class="expansion-grid">${approvedExpansionUnits().map(u=>unitRow(u,allUnits.indexOf(u))).join('')}</div></section>`:''}</div><aside class="dashboard-aside"><section class="panel"><span class="pill">Review</span><h2>Make it stick</h2><p>A short recall session helps familiar phrases stay with you.</p><p>${r.due?`${r.due} phrases ready · About 3 minutes`:esc(dueLabel())}</p>${r.due?`<button onclick="startReview()">Review ${r.due} phrases</button>`:'<button onclick="navigate(\'practice\')">Explore practice</button>'}</section><a class="resource-card" href="#words"><img class="ui-icon" src="assets/icons/words.svg" alt="" width="24" height="24"><strong>Find the right word</strong><p>Everyday vocabulary and the complete character-reading library.</p></a><a class="resource-card" href="sseynoy-about.html"><img class="ui-icon" src="assets/icons/guide.svg" alt="" width="24" height="24"><strong>Explore the language</strong><p>Sound, structure, and the character-reading system.</p></a></aside></div><section class="expansion-invite" id="expansionPath"><div><span class="eyebrow">Explore further</span><h2>${pendingExpansionUnits().length} units in preview</h2><p>${EXPANSION.reviewSummary.pending+EXPANSION.reviewSummary.revise} sentences still await review (${EXPANSION.reviewSummary.revise} revisions and ${EXPANSION.reviewSummary.pending} not yet reviewed). The ${EXPANSION.reviewSummary.approved} approved sentences are available in the regular learning path. Readings and situations that include pending sentences remain in preview.</p><a href="curriculum-review.html">Open sentence review</a></div><button onclick="setExpansion(${!state.expansionEnabled})">${state.expansionEnabled?'Hide expansion':'Try the expansion'} →</button></section>${state.expansionEnabled?`${proposalNotice()}<div class="expansion-grid">${pendingExpansionUnits().map(u=>unitRow(u,allUnits.indexOf(u))).join('')}</div>`:''}`;
}

function preview(i,part=null){
 const u=unitAt(i),chunks=unitChunks(i);part=part===null?nextPart(i):part;const ids=chunks[part],plan=planAt(i);
 app.innerHTML=`<button class="back-link" onclick="navigate('learn')">← Learning path</button>${i>=COURSE.units.length?proposalNotice(u):''}<div class="page-heading"><div><span class="eyebrow">Learn / Unit ${String(i+1).padStart(2,'0')}</span><h1>${esc(u.title)}</h1><p class="muted">${esc(plan.goal)}</p><div class="unit-meta"><span class="pill">${i<COURSE.units.length?'Core course':u.status==='creator_approved'?'Approved addition':'Expansion preview'}</span><span class="pill">${chunks.length} short lessons</span><span class="pill">4 min each</span></div></div></div><div class="unit-preview"><section class="panel lesson-preview"><h2>Small steps. Useful phrases.</h2><p class="muted">Study a model, understand it, then make it your own.</p><div class="lesson-tabs" aria-label="Lessons in this unit">${chunks.map((chunk,p)=>`<button ${part===p?'aria-current="step" class="selected"':''} onclick="preview(${i},${p})">${state.unitParts[`${i}:${p}`]?'✓ ':''}${String(p+1).padStart(2,'0')} / Lesson ${p+1} · ${chunk.length} models</button>`).join('')}</div><ol class="lesson-steps"><li>Understand the meaning</li><li>Build with support</li><li>Recall without tiles</li>${ids.some(id=>tasks[`contrast:${id}`])?'<li>Compare related meanings</li>':''}</ol><div class="actions"><button class="primary" onclick="startUnit(${i},${part})">Start lesson · ${ids.length*3+ids.filter(id=>tasks[`contrast:${id}`]).length} questions</button></div></section><aside class="pattern-panel"><span class="eyebrow">The pattern</span><h2>Notice the pattern</h2><p>${esc(plan.notice)}</p><a href="sseynoy-about.html#${plan.anchor}">Read about this pattern →</a></aside></div><div class="section-heading"><div><h2>A first look at the language</h2><p class="muted">Tap underlined words for their meanings. Parentheses mark optional words; slashes show accepted alternatives.</p></div></div><div class="models-grid">${ids.map(id=>{const e=EX[id];return `<div class="model"><span class="pill">Model</span><strong>${sseynoyText(canonical(e))}</strong><p>${esc(e.english)}</p>${explanation(e)===plan.notice?'':`<p class="learner-note">${esc(explanation(e))}</p>`}<details><summary>Recall it aloud</summary><p>Look away from the model. Try to say it, then compare the words and accents. This is self-practice; pronunciation is not scored.</p></details></div>`}).join('')}</div>`;
 window.scrollTo(0,0);
}

function startUnit(i,part=nextPart(i)){
 const ids=unitChunks(i)[part],qs=['meaning','build','type'].flatMap(kind=>ids.map(id=>tasks[`${kind}:${id}`]));
 const contrasts=ids.map(id=>tasks[`contrast:${id}`]).filter(Boolean);
 launch([...qs,...contrasts],unitAt(i).title,i);session.part=part;
}

function practiceReviewPlan(){const r=reviewSummary();return `<section class="panel review-plan practice-recall"><div><span class="eyebrow">Spaced recall</span><h2>${r.due?`${r.due} phrases ready to recall.`:r.total?'You’re up to date.':'Build a little, then recall it.'}</h2><p>${r.due?'A short session, spaced from your last attempt.':esc(dueLabel())}</p><button class="primary" onclick="${r.due?'startReview()':r.total?"startMode('daily')":'recommend()'}">${r.due?'Start review':r.total?'Try a daily mix':'Start a short lesson'}</button></div></section>`}
function practice(){
 app.innerHTML=`<div class="page-heading"><div><span class="eyebrow">PRACTICE</span><h1>Practice with purpose.</h1><p class="muted">Bring familiar language back to mind, then use it in context.</p></div></div>${practiceReviewPlan()}<h2>Put the language to work</h2><div class="grid context-grid">${card('↔','Guided conversations','Respond to a goal, then try the replies without choices.',"conversationMenu()",'Choose a situation')}${card('Aa','Reading practice','Follow a short scene and check your understanding.',"storyMenu()",'Choose a reading')}</div><details class="practice-tools"><summary>Focused drills <span class="muted">Writing, sentence order, sounds, and vocabulary</span></summary><div class="grid">${card('⌨','Write in Sseynoy','Recall a sentence without a word bank.',"startMode('type')")}${card('句','Build sentences','Arrange words with support.',"startMode('build')")}${card('…','Fill the gap','Complete a pattern in context.',"startMode('gap')")}${card('✓','Common corrections','Compare forms and learn the correction.',"startMode('fix')")}${card('↻','Review mistakes',`${availableMissed().length} activities to revisit.`,"startMode('review')")}${card('✦','Daily mix','Mix familiar patterns and due phrases.',"startMode('daily')")}${card('/ /','Vowels & glides','Compare written patterns with their IPA.',"startMode('sound')")}${card('⇄','Match the pairs','Match useful words and meanings.',"startMatch()")}${card('字','Flashcards','Recall a meaning before revealing it.',"flash(0,false)")}</div></details>${state.expansionEnabled?proposalNotice():''}`;
}

function startMode(mode){
 let qs;
 if(mode==='review')qs=[...new Set(state.missed.map(id=>tasks[id]).filter(q=>q&&(state.expansionEnabled||!isProposal(q.e))).map(q=>q.e?`type:${q.e.id}`:q.id))].map(id=>tasks[id]);
 else if(mode==='daily'){
  const familiar=explicit.filter(e=>state.reviews[e.id]);const pool=familiar.length?familiar:COURSE.units[0].examples.map(id=>EX[id]);
  const due=duePhrases().slice(0,3);const extra=shuffle(pool.filter(e=>!due.some(q=>q.e.id===e.id))).slice(0,6-due.length).map((e,j)=>tasks[`${j%2?'meaning':'type'}:${e.id}`]);qs=[...due,...extra];
 }else qs=shuffle(Object.values(tasks).filter(q=>q.type===mode&&(mode==='fix'||mode==='sound'||isLessonExample(q.e)))).slice(0,mode==='fix'?7:6);
 launch(qs,mode==='review'?'Mistake review':mode==='fix'?'Common corrections':'Practice');
}

function conversationMenu(){app.innerHTML=`<button onclick="navigate('practice')">← Practice</button><div class="hero"><h1>Take your turn.</h1><p>Choose a reply that matches the conversational goal.</p></div><div class="grid">${dialogues.map((d,i)=>!state.expansionEnabled&&d.turns.some(([,reply])=>isProposal(EX[reply]))?'':card('話',esc(d.title),esc(d.description),`launchTalk(${i})`)).join('')}</div>`}
function launchTalk(i,recall=false){launch(dialogues[i].turns.map((_,j)=>{const q=tasks[`talk:${i}:${j}`];return recall?{...q,id:`type:${q.e.id}`,type:'type',prompt:q.prompt,answers:variants(q.e.sseynoy)}:q}),dialogues[i].title);session.talkIndex=i;session.recallTalk=recall}
function storyMenu(){app.innerHTML=`<button onclick="navigate('practice')">← Practice</button><div class="hero"><h1>Read in context.</h1><p>Follow a short scene, then check what you understood.</p></div><div class="grid">${stories.map((s,i)=>!state.expansionEnabled&&s.lines.some(id=>isProposal(EX[id]))?'':card('書',s.title,'Three lines and three comprehension questions.',`launchStory(${i})`)).join('')}</div>`}
function launchStory(i){launch(stories[i].questions.map((_,j)=>tasks[`story:${i}:${j}`]),stories[i].title)}
function launch(qs,title,unit=null){
 qs=qs.filter(Boolean);
 if(!qs.length){session=null;document.body.classList.remove('in-session');$('nav').hidden=false;app.innerHTML=`<section class="panel center"><h1>All caught up!</h1><p>${esc(dueLabel())}</p><p>Choose a lesson or read something familiar while you wait.</p><button onclick="navigate('practice')">Back to practice</button></section>`;return}
 document.body.classList.add('in-session');session={qs:[...qs],originalCount:qs.length,title,unit,part:null,n:0,correct:0,firstCorrect:0,finished:false,checked:false,history:[],failed:[],repairs:{},assisted:false};
 matching=null;$('nav').hidden=true;renderQuestion();
}

function leave(){
 const s=session;if(!s||s.finished){navigate('learn');return}
 if(s.checked){next();if(s.finished){navigate('learn');return}}
 state.pausedLesson={version:EXPANSION.version,session:JSON.parse(JSON.stringify(session)),typed:$('answer')?.value||'',selected:session.selected.map(i=>session.tiles[i]),choice:session.choice===null?null:session.options[session.choice]};
 save();show('learn');
}
function resumeLesson(){
 const saved=state.pausedLesson;if(!saved)return recommend();
 if(saved.version!==EXPANSION.version){state.pausedLesson=null;save();show('learn');return}
 // A retired model cannot be reintroduced from an older saved question packet.
 if(saved.session.qs.some(q=>!tasks[q.id])){
  const valid=saved.session.qs.map(q=>{if(tasks[q.id])return tasks[q.id];const parts=q.id.split(':');const replacement=retiredExamples[q.e?.id]?.replacement;return replacement?tasks[`${parts[0]}:${replacement}`]:null}).filter(Boolean);
  state.pausedLesson=null;save();launch(valid,saved.session.title,saved.session.unit);if(session)session.part=saved.session.part;
  const note=document.createElement('p');note.className='notice';note.textContent='This lesson has updated examples. Your completed course progress is kept.';app.prepend(note);return;
 }
 session=saved.session;const wasAssisted=session.assisted;session.qs=session.qs.map(q=>({...q,...tasks[q.id],...(session.recallTalk?{type:'type',prompt:q.prompt,partner:q.partner?EX[q.partner.id]||q.partner:undefined}:{}),retry:q.retry}));
 for(const turn of session.history){
  turn.partner=reformLegacyPlurals(turn.partner);
  turn.answer=reformLegacyPlurals(turn.answer);
 }
 matching=null;state.pausedLesson=null;save();$('nav').hidden=true;document.body.classList.add('in-session');renderQuestion();session.assisted=wasAssisted;
 if($('answer')){$('answer').value=reformLegacyPlurals(saved.typed);updateCheck()}
 if(saved.selected?.length)for(const word of saved.selected){const i=session.tiles.findIndex((x,i)=>x===reformLegacyPlurals(word)&&!session.selected.includes(i));if(i>=0)pick(i)}
 if(saved.choice!==null){const type=session.qs[session.n].type;const choice=['gap','talk','contrast','fix'].includes(type)?reformLegacyPlurals(saved.choice):saved.choice;const i=session.options.indexOf(choice);if(i>=0)selectOption(i)}
}

function renderQuestion(){const s=session,q=s.qs[s.n];s.checked=false;s.assisted=false;s.choice=null;s.selected=[];s.options=shuffle(q.options||[]);s.typed='';s.tiles=q.tokens?shuffle([...q.tokens,...shuffle(['soi','je','fue','ga','vi','shuh'].filter(w=>!q.tokens.includes(w))).slice(0,2)]):[];
const typeNames={contrast:'Compare the meanings',build:'Build with support',type:'Recall without tiles',meaning:'Choose the meaning',gap:'Complete the supplied sentence',talk:'Choose your reply',story:'Read and understand',fix:'Learn the correction',word:'Review a word',sound:'Vowels & glides'};
app.innerHTML=`<div class="quizhead"><button onclick="leave()" aria-label="Save and leave lesson">← <span>Save &amp; leave</span></button><progress value="${s.n}" max="${s.qs.length}" aria-label="Lesson progress"></progress><strong>${s.n+1}/${s.qs.length}</strong></div><section class="panel exercise"><p class="muted session-title">${esc(s.title)}</p><span class="pill">${typeNames[q.type]}</span>${isProposal(q.e)?'<span class="proposal-label">Expansion · awaiting review</span>':''}${q.partner?`<div class="history">${s.history.map(h=>`<div class="bubble">${sseynoyText(h.partner)}</div><div class="bubble learner">${sseynoyText(h.answer)}${h.correct?'':'<br><small>Model reply after correction</small>'}</div>`).join('')}</div><div class="bubble"><span class="muted">YOUR PARTNER</span><p>${sseynoyText(q.partner.sseynoy)}</p><details><summary>Show meaning</summary>${esc(q.partner.english)}</details></div>`:''}${q.type==='story'?`<div class="reading">${stories[q.story].lines.map(id=>`<p>${sseynoyText(EX[id].sseynoy)}</p>`).join('')}</div>`:''}${q.retry?'<p class="retry-note">Another try after a short gap. Recall it before checking.</p>':''}<h2 class="exercise-kind">${q.type==='type'?'Write in Sseynoy':q.type==='build'?'Build the sentence':q.type==='meaning'?'Choose the meaning':q.type==='talk'?'Take your turn':q.type==='story'?'Read and understand':'Find the answer'}</h2><h1 id="questionTitle" tabindex="-1">${['meaning','gap'].includes(q.type)?sseynoyText(q.prompt):esc(q.prompt)}</h1>${q.type==='gap'?`<p class="muted">${esc(q.e.english)}</p>`:''}${q.type==='build'?'<div id="tray" class="tray" aria-label="Your sentence"></div><div id="tiles" class="chips"></div><button class="quiet" onclick="clearTiles()">Clear sentence</button>':q.type==='type'?'<p class="muted">Try from memory. A hint is always available.</p><label class="muted" for="answer">Your Sseynoy answer</label><input id="answer" autocomplete="off" autocapitalize="off" spellcheck="false" oninput="updateCheck()" onkeydown="if(event.key===\'Enter\')check()"><details class="accent-help"><summary>Accent marks</summary><div class="chips">'+"á à é è í ì ó ò ú ù ý ỳ '".split(' ').map(c=>`<button onclick="insertAccent(this.textContent)">${c}</button>`).join('')+'</div></details>':`<div class="options">${s.options.map((o,i)=>`<button class="answer-option" ${['gap','talk','contrast','fix'].includes(q.type)?'data-sseynoy lang="art"':''} aria-pressed="false" onclick="selectOption(${i})">${esc(o)}</button>`).join('')}</div>`}<div class="actions"><button id="check" class="primary" onclick="check()" disabled>Check answer</button><button class="quiet" id="hintButton" onclick="hint()">Hint</button></div><div id="result" role="status" aria-live="polite"></div></section>`;
document.querySelector('.header-session').textContent=s.title;if(q.type==='build')paintTiles();$('questionTitle').focus();window.scrollTo(0,0)}
function paintTiles(){const s=session;$('tray').innerHTML=s.selected.length?s.selected.map((i,j)=>`<button ${s.checked?'disabled':''} data-sseynoy onclick="unpick(${j})" aria-label="Remove ${esc(s.tiles[i])}">${esc(s.tiles[i])}</button>`).join(''):'<span class="muted">Choose words below. Tap a chosen word to remove it.</span>';$('tiles').innerHTML=s.tiles.map((w,i)=>`<button ${s.checked||s.selected.includes(i)?'disabled':''} data-sseynoy onclick="pick(${i})">${esc(w)}</button>`).join('');updateCheck()}
function pick(i){if(!session||session.checked||session.selected.includes(i))return;session.selected.push(i);paintTiles()}
function unpick(j){if(session.checked)return;session.selected.splice(j,1);paintTiles()}
function clearTiles(){if(session.checked)return;session.selected=[];paintTiles()}
function selectOption(i){if(session.checked)return;session.choice=i;document.querySelectorAll('.answer-option').forEach((b,j)=>{b.classList.toggle('selected',i===j);b.setAttribute('aria-pressed',String(i===j))});updateCheck()}
function updateCheck(){const s=session,q=s.qs[s.n];$('check').disabled=s.checked||(q.type==='build'?!s.selected.length:q.type==='type'?!$('answer').value.trim():s.choice===null)}
function insertAccent(c){if(session.checked)return;const a=$('answer'),start=a.selectionStart,end=a.selectionEnd;a.setRangeText(c,start,end,'end');a.focus();updateCheck()}
function hint(){
 const q=session.qs[session.n];if(session.checked)return;session.assisted=true;
 if(q.sound){$('result').textContent=q.sound.spelling==='ey'?'ey is a long monophthong.':soundNote(q.sound);return}
 if(q.word){$('result').textContent='Try to recall the word together with its meaning.';return}
 $('result').innerHTML=q.type==='fix'?`<p>${esc(q.rule.judgment)}. Compare the alternatives.</p>`:q.type==='story'?`<p>Look at this line: ${sseynoyText(q.e.sseynoy)}</p>`:`<p>${esc(explanation(q.e))}</p>${['build','type'].includes(q.type)?`<p>First word: <b>${esc(tokenized(canonical(q.e))[0])}</b></p><button type="button" onclick="revealModel()">Show the model</button>`:''}`;
}
function revealModel(){session.assisted=true;$('result').innerHTML=`<p>Study it, then cover it and try again.</p><p>${sseynoyText(session.qs[session.n].answer)}</p><button type="button" onclick="document.getElementById('result').textContent=''">Cover model</button>`}

function correctFor(q,answer){return (q.answers||[q.answer]).some(a=>norm(a)===norm(answer))||(q.type==='build'&&norm(answer)===norm(q.answer))}
function check(){
 const s=session;if(!s||s.checked||s.finished||$('check').disabled)return;
 const q=s.qs[s.n],answer=q.type==='build'?s.selected.map(i=>s.tiles[i]).join(' '):q.type==='type'?$('answer').value:s.options[s.choice];
 const good=correctFor(q,answer);s.checked=true;s.lastCorrect=good;recordReview(q,good,s.assisted);
 if(good){s.correct++;if(!q.retry)s.firstCorrect++;state.daily[today()]=(state.daily[today()]||0)+1;if(!s.assisted&&q.type==='type')state.missed=state.missed.filter(id=>id!==q.id&&tasks[id]?.e?.id!==q.e?.id)}
 else{if(!s.failed.includes(q.id))s.failed.push(q.id);if(!state.missed.includes(q.id))state.missed.push(q.id)}
 // A wrong or supported production gets one delayed, unscored recovery attempt.
 if((!good||(s.assisted&&q.type==='type'))&&q.e&&!q.retry){const retry=tasks[`type:${q.e.id}`];if(retry&&!s.repairs[q.e.id]){s.repairs[q.e.id]=true;s.qs.splice(Math.min(s.n+3,s.qs.length),0,{...retry,retry:true})}}
 save();app.querySelectorAll('.answer-option,#tiles button,#tray button,#answer,#hintButton').forEach(el=>el.disabled=true);$('check').disabled=true;
 const label=good?(s.assisted?'✓ Correct with support.':'✓ Correct!'):'Not quite — let’s compare.';
 const comparison=!good&&q.type==='type'?`<p class="answer-comparison"><span>Your answer</span> ${esc(answer)}<br><span>Model</span> ${sseynoyText(q.answer)}</p>`:`<p>${['build','type','gap','talk','fix','contrast'].includes(q.type)?sseynoyText(q.answer):esc(q.answer)}</p>`;
 const accentIssue=!good&&accentless(norm(answer))===accentless(norm(q.answer));
 $('result').innerHTML=`<div class="feedback ${good?'good':'bad'}"><strong>${label}</strong>${comparison}${accentIssue?'<p>Check the accent marks: tone is part of the answer.</p>':''}<p class="small">${esc(q.sound?soundNote(q.sound):q.e?explanation(q.e):q.word?'Remember this word together with its meaning.':`${q.rule.form}: ${q.rule.judgment}.`)}</p>${q.e?`<p class="small">${esc(q.e.english)}</p>`:''}${s.assisted?'<p class="small">Supported practice helps you learn. Review timing advances with later, independent recall.</p>':''}${q.e&&variants(q.e.sseynoy).length>1?`<details><summary>Accepted alternatives</summary><p>${variants(q.e.sseynoy).map(sseynoyText).join('<br>')}</p></details>`:''}</div><button class="primary" id="continue" onclick="next()">${s.n===s.qs.length-1?'Finish lesson':'Continue'} →</button>`;
 $('continue').focus();
}

function next(){const s=session;if(!s||!s.checked||s.finished)return;const q=s.qs[s.n];if(q.partner)s.history.push({partner:q.partner.sseynoy,answer:q.answer,correct:s.lastCorrect});s.n++;if(s.n<s.qs.length)renderQuestion();else finish()}
function finish(){
 const s=session;if(!s||s.finished)return;s.finished=true;const xp=s.firstCorrect*10;state.xp+=xp;
 if(s.correct&&!state.dates.includes(today()))state.dates.push(today());
 if(s.unit!==null&&s.part!==null){state.unitParts[`${s.unit}:${s.part}`]=true;if(unitChunks(s.unit).every((_,p)=>state.unitParts[`${s.unit}:${p}`]))state.done[s.unit]=true}
 if(state.pausedLesson?.session.title===s.title)state.pausedLesson=null;save();$('nav').hidden=false;document.body.classList.remove('in-session');
 const more=s.unit!==null?unitChunks(s.unit).findIndex((_,p)=>!state.unitParts[`${s.unit}:${p}`]):-1;
 app.innerHTML=`<section class="panel center"><span class="activity-icon" style="margin:0 auto 20px">✦</span><h1>Practice complete.</h1><p>${s.firstCorrect} / ${s.originalCount} correct on first attempt · <strong>+${xp} XP</strong></p><p class="muted">${s.failed.length?'Difficult phrases are saved for another recall attempt.':'Good work noticing and recalling the patterns.'} Finishing a lesson records completion; remembering it after a delay is a separate step.</p><p>${esc(dueLabel())}</p><div class="chips" style="justify-content:center">${more>=0?`<button class="primary" onclick="preview(${s.unit},${more})">Next short lesson</button>`:''}${Number.isInteger(s.talkIndex)&&!s.recallTalk?`<button class="primary" onclick="launchTalk(${s.talkIndex},true)">Recall the replies</button>`:''}<button onclick="navigate('learn')">Learning path</button><button onclick="navigate('practice')">More practice</button>${s.failed.length?'<button onclick="retryFailed()">Retry difficult phrases</button>':''}</div></section>`;
 window.scrollTo(0,0);
}

function retryFailed(){launch([...new Set(session.failed.map(id=>tasks[id]?.e?`type:${tasks[id].e.id}`:id))].map(id=>tasks[id]),'Recall difficult phrases')}
function startMatch(){document.body.classList.add('in-session');document.querySelector('.header-session').textContent='Match the pairs';const selected=shuffle(basicWords.filter(w=>['I/me','you','we','my','your','dog','house/home','book','father','water','table','cup','door','hand','tomorrow','know','like','give','come','read','tall','expensive','yes','no','each other','oneself','put','hate','love','leave','every day','look'].includes(w.english_gloss))).slice(0,5);matching={words:selected,right:shuffle([0,1,2,3,4]),selected:null,done:[],errors:0,finished:false};session=null;$('nav').hidden=true;app.innerHTML='<div class="quizhead"><button onclick="navigate(\'practice\')" aria-label="Leave matching">✕</button><strong>Match the pairs</strong></div><section class="panel"><h1>Find their meanings.</h1><p>Choose a Sseynoy word, then its meaning.</p><div id="matchBoard" class="match-board"></div><div id="matchResult" role="status" aria-live="polite"></div></section>';paintMatch()}
function wordTask(w){const id=`word:${w.id}`;return tasks[id]||register({id,type:'word',word:w,prompt:`What does “${w.form}” mean?`,answer:w.english_gloss,options:[w.english_gloss,...shuffle(basicWords.filter(x=>x.english_gloss!==w.english_gloss).map(x=>x.english_gloss)).slice(0,3)],rule:{form:w.form,judgment:'Contextual gloss'}})}
basicWords.forEach(wordTask);
state.missed=state.missed.filter(id=>tasks[id]);
for(const id of state.missed){const q=tasks[id],key=reviewKey(q);if(key&&!state.reviews[key])state.reviews[key]={stage:0,due:Date.now(),attempts:0,lapses:0}}

function paintMatch(){const m=matching;$('matchBoard').innerHTML=`<div>${m.words.map((w,i)=>`<button ${m.done.includes(i)?'disabled':''} class="${m.selected===i?'selected':''}" aria-pressed="${m.selected===i}" data-sseynoy onclick="selectMatch(${i})">${m.done.includes(i)?'✓ ':''}${esc(w.form)}</button>`).join('')}</div><div>${m.right.map(i=>`<button ${m.done.includes(i)?'disabled':''} onclick="answerMatch(${i})">${m.done.includes(i)?'✓ ':''}${esc(m.words[i].english_gloss)}</button>`).join('')}</div>`}
function selectMatch(i){if(matching.finished||matching.done.includes(i))return;matching.selected=i;paintMatch()}
function answerMatch(i){const m=matching;if(m.finished||m.done.includes(i))return;if(m.selected===null){$('matchResult').textContent='Choose a Sseynoy word first.';return}const id=wordTask(m.words[m.selected]).id;if(i!==m.selected){m.errors++;if(!state.missed.includes(id))state.missed.push(id);save();$('matchResult').textContent='Not a pair yet. Try another meaning.';return}m.done.push(i);m.selected=null;state.daily[today()]=(state.daily[today()]||0)+1;save();paintMatch();$('matchResult').textContent=`✓ ${m.done.length} / 5 pairs matched.`;if(m.done.length===5){document.body.classList.remove('in-session');m.finished=true;state.xp+=25;if(!state.dates.includes(today()))state.dates.push(today());save();$('nav').hidden=false;$('matchResult').innerHTML=`<div class="feedback good"><strong>Five pairs found · +25 XP</strong><p>${m.errors} ${m.errors===1?'retry':'retries'}. ${m.errors?'Missed words are saved for review.':'Perfect matching!'}</p></div><button onclick="startMatch()">Another round</button> <button class="primary" onclick="navigate('practice')">Done</button>`}}
function flash(i,flipped){flashIndex=(i+basicWords.length)%basicWords.length;const w=basicWords[flashIndex];app.innerHTML=`<button onclick="navigate('practice')">← Practice</button><section class="panel flash center"><p class="muted">${flashIndex+1} / ${basicWords.length} · Try to recall before revealing.</p><h1 class="word">${flipped?esc(w.english_gloss):sseynoyText(w.form)}</h1>${flipped?provenance(w):''}<button onclick="flash(${flashIndex},${!flipped})">${flipped?'Show word':'Show meaning'}</button></section><div class="row"><button onclick="flash(${flashIndex-1},false)">← Previous</button><button class="primary" onclick="flash(${flashIndex+1},false)">Next →</button></div>`}
let libraryLimit=40,libraryRows=[],librarySelected=0;
function words(){app.innerHTML=`<div class="page-heading"><div><span class="eyebrow">Dictionary</span><h1>Find the word. See it in use.</h1><p class="muted">Explore everyday vocabulary and the complete character-reading library.</p></div></div><section class="library-search"><label for="search">Search the dictionary</label><input id="search" type="search" placeholder="Word, character, or English meaning" oninput="libraryLimit=40;filterWords()" aria-controls="wordResults"><label class="sr-only" for="scope">Browse</label><select id="scope" class="sr-only" tabindex="-1" onchange="libraryLimit=40;filterWords()"><option value="words">Useful words</option><option value="characters">Character readings</option><option value="examples">Example sentences</option></select><div class="scope-tabs" role="tablist" aria-label="Dictionary scope">${[['words','Words'],['characters','Characters'],['examples','Examples']].map(([id,label])=>`<button type="button" role="tab" id="scope-${id}" data-scope="${id}" aria-controls="wordResults" aria-selected="${id==='words'}" onclick="setLibraryScope('${id}')">${label}</button>`).join('')}</div></section><p id="libraryStatus" class="sr-only" role="status" aria-live="polite"></p><div class="dictionary-layout"><div id="wordResults" class="panel" role="tabpanel" aria-labelledby="scope-words"></div><section id="dictionaryDetail" class="panel dictionary-detail" aria-label="Selected dictionary entry"></section></div>`;filterWords();
 app.querySelector('.scope-tabs').addEventListener('keydown',event=>{if(!['ArrowRight','ArrowLeft','Home','End'].includes(event.key))return;event.preventDefault();const tabs=[...app.querySelectorAll('[data-scope]')],i=tabs.indexOf(document.activeElement),next=event.key==='Home'?0:event.key==='End'?2:(i+(event.key==='ArrowRight'?1:-1)+3)%3;tabs[next].click();tabs[next].focus()});
}
function setLibraryScope(scope){$('scope').value=scope;libraryLimit=40;filterWords()}
function filterWords(){
 const scope=$('scope').value,q=accentless(norm($('search').value));const matches=text=>accentless(norm(text)).includes(q);
 if(scope==='words')libraryRows=lexicalDictionary.filter(w=>(state.expansionEnabled||w.status!=='proposed_for_creator_review')&&matches([w.form,w.character,w.english_gloss,w.japanese_gloss,window.SseynoyI18n?.translate(w.english_gloss)].filter(Boolean).join(' ')));
 else if(scope==='examples')libraryRows=allExamples.filter(e=>(state.expansionEnabled||!isProposal(e))&&matches(e.sseynoy+' '+e.english+' '+(window.SseynoyI18n?.translate(e.english)||'')));
 else libraryRows=effectiveReadings.filter(r=>matches(r.character+' '+r.sinoReadings.join(' ')+' '+r.colloquialReadings.join(' ')));
 document.querySelectorAll('[data-scope]').forEach(b=>{const active=b.dataset.scope===scope;b.setAttribute('aria-selected',String(active));b.tabIndex=active?0:-1});
 $('wordResults').setAttribute('aria-labelledby',`scope-${scope}`);
 $('libraryStatus').textContent=`${libraryRows.length.toLocaleString()} ${libraryRows.length===1?'match':'matches'}. Showing up to ${libraryLimit}.`;
 const intro=scope==='words'?'Everyday words':scope==='examples'?'Sentence models':`${effectiveReadings.length.toLocaleString()} characters · Sino and colloquial readings`;
 $('wordResults').innerHTML=`<h2>${intro}</h2><p class="library-intro">${libraryRows.length.toLocaleString()} ${libraryRows.length===1?'match':'matches'}${libraryRows.length>libraryLimit?` · showing ${libraryLimit}`:''}</p>${libraryRows.slice(0,libraryLimit).map((r,i)=>`<div class="word-row ${scope==='characters'?'character-row':''}" data-entry="${i}"><button class="entry-select" type="button" onclick="selectLibraryEntry(${i},true)" aria-pressed="false"><strong class="${scope==='characters'?'character':''}">${esc(scope==='words'?r.form:scope==='examples'?r.sseynoy:r.character)}${scope==='words'&&r.character?` <small lang="zh-Hant" translate="no">${esc(r.character)}</small>`:''}</strong><span>${esc(scope==='words'?r.english_gloss:scope==='examples'?r.english:[r.sinoReadings.length?'Sino readings: '+r.sinoReadings.join(' · '):'',r.colloquialReadings.length?'Colloquial readings: '+r.colloquialReadings.join(' · '):''].filter(Boolean).join(' / '))}</span></button></div>`).join('')||'<p>No matching entries. Try a shorter spelling or a different character.</p>'}${libraryRows.length>libraryLimit?'<button onclick="libraryLimit+=40;filterWords()">Show more results</button>':''}${scope==='characters'?'<p class="library-footer"><a href="sseynoy-project/data/current-character-readings.tsv">Download the current character table</a> · <a href="reading-system.html">About this reading system</a></p>':scope==='words'?'<p class="library-footer"><a href="core-lexicon.tsv">Download the core lexicon</a></p>':''}`;
 selectLibraryEntry(0);
}
function selectLibraryEntry(i,userInitiated=false){
 librarySelected=i;document.querySelectorAll('[data-entry]').forEach(el=>{const active=Number(el.dataset.entry)===i;el.classList.toggle('selected',active);el.querySelector('button').setAttribute('aria-pressed',String(active))});
 const r=libraryRows[i],scope=$('scope').value,detail=$('dictionaryDetail');if(userInitiated&&innerWidth<=900)requestAnimationFrame(()=>{detail.scrollIntoView({block:'start'});const heading=detail.querySelector('h2');if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true})}});if(!r){detail.innerHTML='<h2>No entry selected</h2><p class="muted">Try a different search.</p>';return}
 if(scope==='characters'){detail.innerHTML=`<span class="pill">Character reading</span><h2 class="character">${esc(r.character)}</h2>${r.sinoReadings.length?`<span class="reading-stratum">Sino readings</span><span class="reading-values">${r.sinoReadings.map(esc).join(' · ')}</span>`:''}${r.colloquialReadings.length?`<span class="reading-stratum">Colloquial readings</span><span class="reading-values">${r.colloquialReadings.map(esc).join(' · ')}</span>`:''}<p class="muted">Character readings and attested colloquial words belong to distinct lexical strata.</p><div class="actions"><a href="sseynoy-about.html#character-readings">Explore the character-reading system →</a></div>`;return}
 const isLoan=scope==='words'&&r.status==='english_loan';
 const isNewWord=scope==='words'&&(r.status==='core_lexicon'||isLoan);
 const e=scope==='examples'?r:isNewWord?null:allExamples.find(e=>!isProposal(e)&&e.sseynoy.toLowerCase().includes(r.form.toLowerCase()));
 detail.innerHTML=`<span class="pill">${isLoan?'English loanword':scope==='words'?'Word':'Example'}</span>${(scope==='words'?r.status==='proposed_for_creator_review':isProposal(r))?'<span class="pill">Awaiting creator review</span>':''}<h2>${sseynoyText(scope==='words'?r.form:r.sseynoy)}</h2>${scope==='words'&&r.character?`<p class="entry-characters" lang="zh-Hant" translate="no">${esc(r.character)}</p>`:''}<p class="entry-meaning">${esc(scope==='words'?r.english_gloss:r.english)}</p>${e?`<div class="in-context"><span class="eyebrow">In context</span><strong>${sseynoyText(canonical(e))}</strong><p class="muted">${esc(e.english)}</p></div>`:''}${r.learner_note?`<p class="muted">${esc(r.learner_note)}</p>`:''}<div class="actions">${isNewWord?'':`<button onclick="practiceLibraryEntry()">Practise ${scope==='words'?'this word':'this sentence'}</button>`}<a href="sseynoy-about.html">Open language guide →</a></div>`;
}
function practiceLibraryEntry(){const r=libraryRows[librarySelected];if(!r)return;launch([$('scope').value==='words'?wordTask(r):tasks[`type:${r.id}`]],'Dictionary practice')}

function soundNote(r){if(r.spelling==='ei')return 'ei is listed as /ej/. The source example sùei is actually parsed /syj/ under uei; no independent ei example is supplied.';return `${r.example?`Supplied example: ${r.example} (${r.example_gloss_or_character}). `:''}${r.note||'Creator-confirmed spelling-to-IPA mapping.'}`}
function soundSource(){return ''}
function soundGuide(){return `<section class="panel"><h2>Vowels and offglides</h2><p><b>soi /soj/</b> and <b>je /dʑe/</b> have level tone. In offglide position, <b>i</b> represents /j/ and <b>y</b> represents front-rounded /y/: <b>oi /oj/</b> and <b>oy /oy/</b> stay distinct.</p><p><b>ey /iː/</b> is a long monophthong, not a diphthong. <b>au</b> and <b>aw</b> both represent /au/.</p><div class="table-wrap"><table><thead><tr><th>Spelling</th><th>IPA</th><th>Example</th><th>Remember</th></tr></thead><tbody>${COURSE.diphthongs.map(r=>`<tr><th>${esc(r.spelling)}</th><td>/${esc(r.ipa)}/</td><td>${esc(r.spelling==='ei'?'No independent example supplied':r.example||'—')}</td><td>${esc(r.spelling==='ei'?'The listed sùei example belongs under uei.':r.note)}</td></tr>`).join('')}</tbody></table></div><p>Parse multigraphs first: <b>uei</b> is ue /y/ + i /j/. <b>miaw</b>, <b>miáew</b>, and <b>liou</b> combine a medial glide with a diphthong.</p><p><b>鞋 haey</b> and <b>害 hàei</b> differ in vowel and tone.</p><button onclick="startMode('sound')">Practice vowels & glides</button></section>`}
function guide(){app.innerHTML=`<div class="hero"><span class="pill">LANGUAGE GUIDE</span><h1>How Sseynoy works</h1><p>Keep the main patterns close while you practice.</p><a href="sseynoy-about.html">Open the full linguistic reference →</a></div><section class="panel"><h2>Colloquial pronouns</h2><div class="table-wrap"><table><thead><tr><th>Person</th><th>Singular</th><th>Plural</th><th>Singular possessive</th><th>Plural possessive</th></tr></thead><tbody>${COURSE.pronouns.map(p=>`<tr><th>${p.person}</th><td>${p.singular}</td><td>${p.plural}</td><td>${p.singular_genitive}</td><td>${p.plural_genitive}</td></tr>`).join('')}</tbody></table></div><p>The plural suffix is <b>-say</b> (儕). The possessive ending <b>-dek</b> follows the plural suffix.</p><p><b>sek ga</b> means “my house”; <b>John gàa ga</b> means “John’s house.” Third-person <b>y</b> can refer to a man or a woman.</p></section><section class="panel"><h2>Move words to shape the message</h2><div class="word-row"><strong>Topic</strong><div><b>Ca shuh, soi gé duek yí.</b><br><span class="muted">Begin with “this book” when it is what the sentence is about.</span></div></div><div class="word-row"><strong>For someone</strong><div><b>Soi vì je máay ca yí.</b><br><span class="muted">Use falling-tone vì before the person who benefits.</span></div></div><div class="word-row"><strong>Each other</strong><div><b>Ysay sang ày.</b><br><span class="muted">Place sang before the verb.</span></div></div></section><section class="panel"><h2>Where you put <i>fue</i> changes the meaning</h2><p><b>Soi fue yok máy gàa rin lay.</b><br>I don’t want everyone to come.</p><p><b>Soi yok máy gàa rin fue lay.</b><br>I want everyone not to come.</p><button onclick="preview(13)">Practice the difference</button></section><section class="panel"><h2>Useful time and viewpoint expressions</h2><p><b>Mun shet</b> introduces something reported. <b>ýzin máy rit</b> helps describe a past habit. Repeat <b>kàn</b> for “have a look”; repeat <b>zàey kàn</b> for looking again and again.</p></section><section class="panel"><h2>Negation and contractions</h2><p><b>zhi'ng</b> and <b>oe'ng shik</b> are established forms. Use <b>fue shik</b> and <b>fue yok</b> rather than building a new contraction.</p><button onclick="startMode('fix')">Practice common corrections</button></section><section class="panel"><h2>Pronunciation essentials</h2><p>Unmarked syllables have level tone, acute accents mark rising tone, and grave accents mark falling tone. <b>oi /oj/</b> and <b>oy /oy/</b> are different; <b>ey /iː/</b> is a long vowel.</p><a href="sseynoy-about.html#sound">Explore pronunciation and writing →</a></section>${soundGuide()}<section class="panel"><h2>Your progress</h2><p>Progress, paused lessons, and review times are stored in this browser. Completed lessons record coverage; spaced recall tracks what you remember later.</p><button onclick="resetProgress()">Reset all learning progress</button></section>`;glossify('#app b')}
function resetProgress(){if(!confirm(window.SseynoyI18n?.translate('Reset all current and archived learning progress in this browser?')||'Reset all current and archived learning progress in this browser?'))return;try{for(const key of [KEY,'sseynoy-learn-v1','sseynoy-studio-v2'])localStorage.removeItem(key)}catch(e){}state={version:3,xp:0,dates:[],done:{},missed:[],daily:{},reviews:{},unitParts:{},pausedLesson:null,expansionEnabled:false,legacy:{v1:null,v2:null}};save();navigate('learn')}
window.addEventListener('hashchange',()=>show(location.hash.slice(1)));
show(location.hash.slice(1));save();

document.querySelector('header .logo').addEventListener('click',event=>{if(session&&!session.finished){event.preventDefault();leave()}});

// Locale changes affect presentation only; the session and its canonical answers remain in place.
window.sseynoyNextReviewDate=()=>{const dates=activeReviewValues().map(r=>r.due).filter(Number.isFinite);return dates.length?new Date(Math.min(...dates)).toLocaleString('ja-JP',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}):''};
