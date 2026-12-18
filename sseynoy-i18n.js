/* Presentation-only localization: canonical answers, readings, and review files stay unchanged. */
(() => {
  'use strict';
  const KEY='sseynoy-interface-language';
  let language='en';
  try { language=new URLSearchParams(location.search).get('lang')||localStorage.getItem(KEY)||'en'; } catch {}
  if(!['en','ja'].includes(language))language='en';
  try { localStorage.setItem(KEY,language); } catch {}
  const catalog=window.SSEYNOY_JA||{};
  const strings=catalog.strings||{};
  const wordGlosses=new Map((typeof SSEYNOY_LEXICON==='undefined'?[]:[...SSEYNOY_LEXICON.core,...(SSEYNOY_LEXICON.loanwords||[])]).map(w=>[w.english_gloss,w.japanese_gloss]));
  const textRecords=new WeakMap(),attributeRecords=new WeakMap(),blockRecords=new WeakMap();
  const file=location.pathname.split('/').pop()||'index.html';
  const blockSelector='article p,article h1,article h2,article h3,article dt,article dd,article th,article td,article caption,article summary,article .example span,article footer,article .sources>li,article>ul>li,article>ol>li,.article-contents a,.article-contents summary,.article-contents strong';
  let observer,working=false,queued=false;
  const raw=s=>String(s).replace(/\s+/g,' ').trim();
  function translate(value){
    const s=raw(value);if(!s||language!=='ja')return String(value);
    if(Object.prototype.hasOwnProperty.call(strings,s))return strings[s];
    if(wordGlosses.has(s))return wordGlosses.get(s);
    const arrow=s.match(/^(.*?)( →| ↗)$/u);if(arrow)return translate(arrow[1])+arrow[2];
    const replacements=[
      [/^Show the English meaning of (.+)$/u,m=>`${m[1]}の意味を表示`],
      [/^Unit (\d+)(, completed)?$/u,m=>`ユニット${m[1]}${m[2]?'（完了）':''}`],
      [/^(Start|Revisit) (.+)$/u,m=>`${translate(m[2])}：${m[1]==='Start'?'開始':'復習'}`],
      [/^(\d+) of (\d+) units completed\. A few focused minutes, then a little practice\.$/u,m=>`${m[2]}ユニット中${m[1]}ユニットを完了。短い学習と練習を少しずつ。`],
      [/^(\d+) \/ (\d+) correct answers$/u,m=>`${m[2]}問中${m[1]}問正解`],
      [/^Your next lesson · Unit (\d+)$/u,m=>`次のレッスン · ユニット${m[1]}`],
      [/^Lesson (\d+) of (\d+) · About 4 minutes$/u,m=>`全${m[2]}レッスン中${m[1]} · 約4分`],
      [/^(\d+) short lessons$/u,m=>`短いレッスン${m[1]}件`],
      [/^(Completed · |\d+ of \d+ completed · )?(\d+) short lessons$/u,m=>`${m[1]?translate(m[1].trim())+' · ':''}短いレッスン${m[2]}件`],
      [/^(\d+) units in preview$/u,m=>`プレビュー中のユニット：${m[1]}`],
      [/^(\d+) XP$/u,m=>`${m[1]} XP`],
      [/^(\d+) days?$/u,m=>`${m[1]}日`],
      [/^Next review: (.+)\.$/u,m=>`次の復習：${window.sseynoyNextReviewDate?.()||m[1]}`],
      [/^Recall (\d+) due phrases?$/u,m=>`復習時期の表現${m[1]}件を思い出す`],
      [/^(\d+) phrases ready · About 3 minutes$/u,m=>`${m[1]}件の表現が復習できます · 約3分`],
      [/^Review (\d+) phrases$/u,m=>`${m[1]}件の表現を復習`],
      [/^(\d+) phrases ready to recall\.$/u,m=>`${m[1]}件の表現が復習時期です。`],
      [/^(\d+) activities to revisit\.$/u,m=>`復習する練習：${m[1]}件`],
      [/^Learn \/ Unit (\d+)$/u,m=>`学習 / ユニット${m[1]}`],
      [/^(\d+) \/ Lesson (\d+) · (\d+) models$/u,m=>`${m[1]} / レッスン${m[2]} · 例文${m[3]}件`],
      [/^Start lesson · (\d+) questions$/u,m=>`レッスンを開始 · ${m[1]}問`],
      [/^(\d+) models$/u,m=>`例文${m[1]}件`],
      [/^(\d+) min each$/u,m=>`各${m[1]}分`],
      [/^(\d[\d,]*) matches?( · showing (\d+))?$/u,m=>`${m[1]}件${m[3]?` · ${m[3]}件を表示`:''}`],
      [/^(\d[\d,]*) matches?\. Showing up to (\d+)\.$/u,m=>`${m[1]}件が一致。最大${m[2]}件を表示。`],
      [/^(\d+) sentences? shown$/u,m=>`${m[1]}件の文を表示`],
      [/^Sino readings: (.+?)( \/ Colloquial readings: (.+))?$/u,m=>`漢字音：${m[1]}${m[3]?' / 口語読み：'+m[3]:''}`],
      [/^Colloquial readings: (.+)$/u,m=>`口語読み：${m[1]}`],
      [/^What does “(.+)” mean\?$/u,m=>`「${m[1]}」の意味は？`],
      [/^Which sentence means “(.+)”\?$/u,m=>`「${translate(m[1])}」を表す文は？`],
      [/^Which pronunciation is supplied for (.+)\?$/u,m=>`${m[1]}について示されている発音は？`],
      [/^Choose the supplied correction for “(.+)”\.$/u,m=>`「${m[1]}」について示されている訂正を選んでください。`],
      [/^First word: (.+)$/u,m=>`最初の語：${m[1]}`],
      [/^(Remove|Choose) (.+)$/u,m=>`${m[2]}を${m[1]==='Remove'?'取り除く':'選択'}`],
      [/^(Long monophthong|Diphthong) (\/.+\/)$/u,m=>`${m[1]==='Diphthong'?'二重母音':'長単母音'} ${m[2]}`],
      [/^(.+) · question (\d+) of (\d+)$/u,m=>`${translate(m[1])} · ${m[3]}問中${m[2]}問目`],
      [/^(✓ )?(\d+) \/ 5 pairs matched\.$/u,m=>`${m[1]||''}5組中${m[2]}組が一致しました。`],
      [/^(\d+) sentences? await the creator’s language review\. (?:(\d+) sentences? ha(?:s|ve) already been approved\. )?Unreviewed sentences remain proposals\.$/u,m=>`${m[1]}文が作者の言語審査を待っています。${m[2]?m[2]+'文は承認済みです。':''}未審査の文は提案です。`],
      [/^(\d+) \/ (\d+) · Try to recall before revealing\.$/u,m=>`${m[2]}枚中${m[1]}枚目 · 表示する前に思い出しましょう。`],
      [/^(\d+) \/ (\d+) correct on first attempt ·$/u,m=>`初回の正解：${m[2]}問中${m[1]}問 ·`],
      [/^(\d+) retr(?:y|ies)\. (.+)$/u,m=>`再挑戦${m[1]}回。${translate(m[2])}`],
      [/^attested lexical form; combination approved by creator\.$/u,()=>`確認済みの語形。この組合せは作者が承認済み。`],
      [/^attested lexical form; new combination proposed\.$/u,()=>`確認済みの語形。新しい組合せは提案段階。`],
      [/^proposed use in this sentence\.$/u,()=>`この文での用法は提案段階。`],
      [/^creator-approved noun use in this sentence\.$/u,()=>`この文での名詞用法は作者が承認済み。`],
      [/^— (.+); current Sino reading \((.+)\)\. (.+)$/u,m=>`— ${m[1]}；現行の漢字音（${m[2]}）。${translate(m[3])}`],
      [/^Supplied example: (.+) \((.+)\)\. (.+)$/u,m=>`提示例：${m[1]}（${translate(m[2])}）。${translate(m[3])}`],
      [/^Sseynoy · (.+)$/u,m=>`Sseynoy · ${translate(m[1])}`]
    ];
    for(const [pattern,render] of replacements){const match=s.match(pattern);if(match)return render(match)}
    const evidence=s.match(/^(— .+?\. )(.+)$/u);if(evidence)return evidence[1]+translate(evidence[2]);
    const quotes=s.match(/^[“"](.+)[”"]$/u);if(quotes&&strings[quotes[1]])return '「'+translate(quotes[1])+'」';
    const compound=s.match(/^(.+?) · (.+)$/u);if(compound)return translate(compound[1])+' · '+translate(compound[2]);
    return String(value);
  }
  function updateText(node){
    if(!node.parentElement||node.parentElement.closest('script,style,textarea,input,[translate="no"],.sseynoy-token,.term,[data-sseynoy],.reading-values,.character,.entry-select strong'))return;
    let rec=textRecords.get(node);
    if(!rec||node.nodeValue!==rec.display&&node.nodeValue!==rec.source)rec={source:node.nodeValue};
    const match=rec.source.match(/^(\s*)([\s\S]*?)(\s*)$/);rec.display=language==='ja'?match[1]+translate(match[2])+match[3]:rec.source;
    if(node.nodeValue!==rec.display)node.nodeValue=rec.display;textRecords.set(node,rec);
  }
  function applyBlocks(){
    const translations=catalog.blocks?.[file];if(!translations)return;
    const elements=[...document.querySelectorAll(blockSelector)].filter(el=>!el.parentElement.closest(blockSelector));
    elements.forEach((el,i)=>{
      if(!translations[i])return;
      let rec=blockRecords.get(el);if(!rec){rec={english:el.innerHTML,slots:[...el.children].map(c=>c.outerHTML),language:'en'};blockRecords.set(el,rec)}
      if(rec.language===language)return;
      el.innerHTML=language==='en'?rec.english:translations[i].replace(/⟦(\d+)⟧/g,(_,n)=>rec.slots[Number(n)]||'');rec.language=language;
    });
    window.enhanceArticleGloss?.();
  }
  function apply(root=document.body){
    if(working||!root)return;working=true;observer?.disconnect();
    try{
      document.documentElement.lang=language;
      applyBlocks();
      const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);while(walker.nextNode())updateText(walker.currentNode);
      for(const el of root.querySelectorAll('[aria-label],[placeholder],[title]')){
        if(el.closest('[translate="no"]'))continue;
        const records=attributeRecords.get(el)||{};
        for(const attr of ['aria-label','placeholder','title']){const value=el.getAttribute(attr);if(value===null)continue;let rec=records[attr];if(!rec||value!==rec.source&&value!==rec.display)rec={source:value};rec.display=translate(rec.source);if(value!==rec.display)el.setAttribute(attr,rec.display);records[attr]=rec}attributeRecords.set(el,records);
      }
      document.querySelectorAll('[data-language-select]').forEach(el=>el.value=language);
      const title=document.querySelector('title');if(title&&root===document.body)updateText(title.firstChild);
    } finally {working=false;observer?.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['aria-label','placeholder','title']});}
  }
  function setLanguage(value){
    if(!['en','ja'].includes(value))return;
    language=value;try{localStorage.setItem(KEY,value)}catch{}
    apply();document.dispatchEvent(new CustomEvent('sseynoy-language-change',{detail:{language:value}}));
  }
  window.SseynoyI18n={get language(){return language},translate,setLanguage,apply};
  document.addEventListener('change',event=>{if(event.target.matches('[data-language-select]'))setLanguage(event.target.value)});
  observer=new MutationObserver(()=>{if(queued)return;queued=true;queueMicrotask(()=>{queued=false;apply()})});
  observer.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['aria-label','placeholder','title']});
  document.addEventListener('DOMContentLoaded',()=>apply(),{once:true});
})();
