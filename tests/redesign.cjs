const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const {pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..');
const output=process.env.SSEYNOY_SHOTS||fs.mkdtempSync(path.join(require('node:os').tmpdir(),'sseynoy-redesign-'));
fs.mkdirSync(output,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH});
 const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const base=process.env.SSEYNOY_ORIGIN||pathToFileURL(root+'/').href;
 await page.goto(base+'index.html');await page.evaluate(()=>document.fonts.ready);
 for(const width of [320,390,768,1280,1440]){
  await page.setViewportSize({width,height:1000});
  for(const view of ['learn','unit','exercise','feedback','practice','words','characters','reference','review']){
   if(view==='reference')await page.goto(base+'sseynoy-about.html');
   else if(view==='review')await page.goto(base+'curriculum-review.html');
   else{
    if(!await page.locator('#app').count())await page.goto(base+'index.html');
    if(view==='unit')await page.evaluate(()=>{show('learn');preview(0)});
    else if(view==='exercise'||view==='feedback'){
     await page.evaluate(()=>{show('learn');launch([tasks['type:e0']],'Books & belongings')});
     if(view==='feedback'){await page.locator('#answer').fill('sek ga');await page.locator('#check').click()}
    }else{await page.evaluate(t=>show(t==='characters'?'words':t),view);if(view==='characters'){await page.getByRole('tab',{name:'Characters',exact:true}).click();await page.locator('#search').fill('汝')}}
   }
   await page.evaluate(()=>document.fonts.ready);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,`${view} at ${width}`);
   assert.equal(await page.locator('h1').count(),1,`${view}: one page heading`);
   const broken=await page.locator('img').evaluateAll(images=>images.filter(img=>!img.complete||img.naturalWidth===0).map(img=>img.src));assert.deepEqual(broken,[],`${view}: assets`);
   if([390,1440].includes(width))await page.screenshot({path:path.join(output,`${view}-${width}.png`)});
  }
 }
 await page.goto(base+'index.html#words');await page.setViewportSize({width:390,height:844});
 await page.getByRole('tab',{name:'Words',exact:true}).click();await page.getByRole('tab',{name:'Words',exact:true}).focus();await page.keyboard.press('ArrowRight');assert.equal(await page.getByRole('tab',{name:'Characters',exact:true}).getAttribute('aria-selected'),'true');
 await page.locator('#search').fill('所');assert.match(await page.locator('#dictionaryDetail').innerText(),/só/);
 await page.getByRole('button',{name:'Open navigation menu'}).click();assert.equal(await page.locator('dialog').isVisible(),true);await page.keyboard.press('Escape');assert.equal(await page.locator('dialog').isVisible(),false);assert.equal(await page.getByRole('button',{name:'Open navigation menu'}).evaluate(el=>el===document.activeElement),true);
 await page.getByRole('button',{name:'Open navigation menu'}).click();await page.locator('dialog').getByRole('link',{name:'Creator review'}).click();await page.waitForURL('**/curriculum-review.html');assert.equal(await page.locator('#review-p02-01').isVisible(),true);
 await page.locator('[data-review-select="p02-02"]').click();assert.equal(await page.locator('#review-p02-02').isVisible(),true);assert.equal(await page.locator('#review-p02-01').isVisible(),false);
 await page.goto(base+'sseynoy-about.html#character-readings');assert.equal(await page.locator('#character-readings').count(),1);assert.ok(await page.locator('article a[href*="wikipedia.org"]').count()>=73);
 assert.deepEqual(errors,[]);await browser.close();console.log(`PASS: redesigned screens at 320/390/768/1280/1440px, local assets, keyboard tabs, menu focus, review selection, 所 só, all Wikipedia concept links. Screenshots: ${output}`);
})().catch(error=>{console.error(error);process.exit(1)});
