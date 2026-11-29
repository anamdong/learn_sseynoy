'use strict';
// Keep the article readable with scripts disabled; enhance only marked language spans.
const articleGloss=document.getElementById('article-gloss');
let articleGlossTrigger=null;
const articleWords=[...COURSE.words,...EXPANSION.lexicon.filter(w=>w.usage_status==='creator_approved_in_context')].filter(w=>w.form&&!/^[-']/.test(w.form));
const articleNorm=s=>s.normalize('NFC').toLowerCase();
const articleDictionary=new Map(articleWords.map(w=>[articleNorm(w.form),w.english_gloss]));
const articlePattern=new RegExp(`(?<![\\p{L}\\p{M}'’\\-])(${[...articleDictionary.keys()].sort((a,b)=>b.length-a.length).map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')})(?![\\p{L}\\p{M}'’\\-])`,'giu');
for(const el of document.querySelectorAll('article b')){
 const text=el.textContent;const fragment=document.createDocumentFragment();let last=0;
 for(const m of text.matchAll(articlePattern)){
  fragment.append(text.slice(last,m.index));
  const button=document.createElement('button');button.type='button';button.className='term';button.textContent=m[0];button.setAttribute('aria-label',`Show the English meaning of ${m[0]}`);
  button.addEventListener('click',()=>{articleGlossTrigger=button;articleGloss.querySelector('strong').textContent=m[0];articleGloss.querySelector('span').textContent=articleDictionary.get(articleNorm(m[0]));articleGloss.hidden=false;articleGloss.querySelector('button').focus({preventScroll:true})});
  fragment.append(button);last=m.index+m[0].length;
 }
 fragment.append(text.slice(last));el.replaceChildren(fragment);
}
function closeArticleGloss(){articleGloss.hidden=true;articleGlossTrigger?.focus({preventScroll:true})}
articleGloss.querySelector('button').addEventListener('click',closeArticleGloss);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!articleGloss.hidden)closeArticleGloss()});
document.addEventListener('click',e=>{if(!articleGloss.hidden&&!articleGloss.contains(e.target)&&!e.target.closest('.term'))articleGloss.hidden=true});

const infoboxDetails=document.getElementById('infobox-details'),articleNarrow=matchMedia('(max-width:570px)');
function sizeInfobox(){infoboxDetails.open=!articleNarrow.matches}
sizeInfobox();articleNarrow.addEventListener('change',sizeInfobox);
