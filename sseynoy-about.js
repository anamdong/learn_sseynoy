'use strict';
// Keep the article readable with scripts disabled; enhance only marked language spans.
const articleGloss=document.getElementById('article-gloss');
let articleGlossTrigger=null;
const articleWords=[...COURSE.words,...EXPANSION.lexicon.filter(w=>w.usage_status==='creator_approved_in_context')].filter(w=>w.form&&!/^[-']/.test(w.form));
const articleNorm=s=>s.normalize('NFC').toLowerCase();
const articleDictionary=new Map(articleWords.map(w=>[articleNorm(w.form),w.english_gloss]));
const articlePattern=new RegExp(`(?<![\\p{L}\\p{M}'’\\-])(${[...articleDictionary.keys()].sort((a,b)=>b.length-a.length).map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')})(?![\\p{L}\\p{M}'’\\-])`,'giu');
function enhanceArticleGloss(){
 for(const el of document.querySelectorAll('article b')){
  if(el.querySelector('.term'))continue;
  const text=el.textContent,fragment=document.createDocumentFragment();let last=0;
  for(const m of text.matchAll(articlePattern)){
   fragment.append(text.slice(last,m.index));const button=document.createElement('button');button.type='button';button.className='term';button.textContent=m[0];button.setAttribute('aria-label',`Show the English meaning of ${m[0]}`);fragment.append(button);last=m.index+m[0].length;
  }
  fragment.append(text.slice(last));el.replaceChildren(fragment);
 }
}
enhanceArticleGloss();
document.getElementById('article').addEventListener('click',event=>{
 const button=event.target.closest('.term');if(!button)return;articleGlossTrigger=button;articleGloss.querySelector('strong').textContent=button.textContent;articleGloss.querySelector('span').textContent=articleDictionary.get(articleNorm(button.textContent));articleGloss.hidden=false;window.SseynoyI18n?.apply();articleGloss.querySelector('button').focus({preventScroll:true});
});
function closeArticleGloss(){articleGloss.hidden=true;articleGlossTrigger?.focus({preventScroll:true})}
articleGloss.querySelector('button').addEventListener('click',closeArticleGloss);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!articleGloss.hidden)closeArticleGloss()});
document.addEventListener('click',e=>{if(!articleGloss.hidden&&!articleGloss.contains(e.target)&&!e.target.closest('.term'))articleGloss.hidden=true});

const infoboxDetails=document.getElementById('infobox-details'),articleNarrow=matchMedia('(max-width:570px)');
function sizeInfobox(){infoboxDetails.open=!articleNarrow.matches}
sizeInfobox();articleNarrow.addEventListener('change',sizeInfobox);

const contentsDetails=document.getElementById('contents-details');
const contentsNarrow=matchMedia('(max-width:1000px)');
function sizeContents(){contentsDetails.open=!contentsNarrow.matches}
sizeContents();contentsNarrow.addEventListener('change',sizeContents);
contentsDetails.addEventListener('click',event=>{if(event.target.closest('a')&&contentsNarrow.matches)contentsDetails.open=false});
const articleSections=[...document.querySelectorAll('article h2[id],article h3[id]')];
if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){document.querySelectorAll('.article-contents a').forEach(a=>{const active=a.hash==='#'+entry.target.id;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})}},{rootMargin:'-100px 0px -65% 0px'});articleSections.forEach(el=>observer.observe(el))}
