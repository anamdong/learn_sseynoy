const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

const appRoot = path.resolve(__dirname, '..');
const dictionaryRoot = process.env.SSEYNOY_DICTIONARY_ROOT
    || ['../sseynoydict', '../../sseynoydict']
        .map(relative => path.resolve(appRoot, relative))
        .find(candidate => fs.existsSync(path.join(candidate, 'lexicon.html')));
assert.ok(dictionaryRoot, 'Set SSEYNOY_DICTIONARY_ROOT to the standalone dictionary checkout.');
const appURL = pathToFileURL(appRoot + '/').href;
const dictionaryURL = pathToFileURL(dictionaryRoot + '/').href;

(async () => {
    const browser = await chromium.launch({
        headless: true,
        ...(process.env.CHROME_PATH ? {executablePath: process.env.CHROME_PATH} : {}),
    });
    try {
        const page = await browser.newPage({viewport: {width: 390, height: 844}});
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        await page.goto(appURL + 'index.html#words');
        const core = await page.evaluate(() => SSEYNOY_LEXICON.core);
        assert.ok(core.length >= 2850 && core.length <= 3150, 'about 3,000 new lexemes');
        assert.equal(new Set(core.map(word => word.character)).size, core.length);
        assert.equal(new Set(core.map(word => word.headword)).size, core.length);
        assert.equal(await page.evaluate(() => basicWords.some(word => word.id.startsWith('core-'))), false);
        const expected = new Map([['海', 'pa'], ['龍', 'la'], ['四', 'sàe'], ['語', 'nòy'], ['對', 'dwày'], ['海星', 'háyseng']]);
        for (const [character, form] of expected) {
            assert.equal(core.find(word => word.character === character)?.form, form, character);
        }
        assert.equal(core.find(word => word.character === '語')?.headword, 'language');
        const loans = await page.evaluate(() => SSEYNOY_LEXICON.loanwords);
        for (const form of ['sandwich', 'byte', 'menu', 'hot dog', 'hip-hop', 'T-shirt']) {
            const loan = loans.find(word => word.form === form);
            assert.ok(loan, form);
            assert.equal(loan.character, '', form);
            assert.deepEqual(loan.readings, [], form);
        }

        const company = core.find(word => word.headword === 'company');
        assert.equal(company.character, '會社');
        const query = page.locator('#search');
        await query.fill('sandwich');
        assert.equal(await page.locator('#dictionaryDetail h2').innerText(), 'sandwich');
        assert.match(await page.locator('#dictionaryDetail').innerText(), /English loanword/);
        assert.match(await page.locator('#wordResults').innerText(), /三文治/u);
        await query.fill(company.character);
        await page.locator('.entry-select').first().click();
        assert.match(await page.locator('#dictionaryDetail').innerText(), /hwàeisáe/);
        assert.match(await page.locator('#dictionaryDetail').innerText(), /company/);
        await page.locator('[data-language-select]').selectOption('ja');
        assert.match(await page.locator('#dictionaryDetail').innerText(), /会社/u);
        await query.fill('メニュー');
        assert.equal(await page.locator('#dictionaryDetail h2').innerText(), 'menu');
        assert.match(await page.locator('#dictionaryDetail').innerText(), /英語からの借用語/u);
        await query.fill('海');
        await page.locator('.entry-select').filter({hasText: /^pa 海/u}).click();
        assert.match(await page.locator('#dictionaryDetail').innerText(), /\bpa\b/);
        await query.fill('儕');
        assert.match(await page.locator('#wordResults .entry-select').first().innerText(), /-say/u);
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));

        await page.goto(dictionaryURL + 'index.html');
        await page.getByRole('link', {name: '語彙辞典'}).click();
        await page.waitForURL('**/lexicon.html');
        await page.locator('#lexicon-results li').first().waitFor();
        assert.equal(await page.evaluate(() => SSEYNOY_LEXICON.core.length), core.length);
        assert.equal(await page.evaluate(() => SSEYNOY_LEXICON.established.some(word =>
            word.form === '-say' && word.character === '儕')), true);
        assert.equal(await page.locator('#lexicon-results li').count(), 40);
        await page.locator('#lexicon-more').click();
        assert.equal(await page.locator('#lexicon-results li').count(), 80);
        await page.locator('#word-query').fill('byte');
        assert.match(await page.locator('#lexicon-results li').first().innerText(), /^byte\b/);
        assert.match(await page.locator('#lexicon-results').innerText(), /字節/u);
        await page.locator('#word-query').fill('t-shirt');
        assert.match(await page.locator('#lexicon-results li').first().innerText(), /^T-shirt\b/);
        await page.locator('#word-query').fill('龍');
        assert.match(await page.locator('#lexicon-results li').first().innerText(), /\bla\s*龍/u);
        await page.locator('#word-query').fill('company');
        assert.match(await page.locator('#lexicon-results li').first().innerText(), /hwàeisáe.*會社/su);
        await page.locator('#lexicon-results li').first().getByRole('link', {name: '會社'}).click();
        await page.locator('#resultsArea').waitFor();
        assert.equal(await page.locator('#q').inputValue(), '會社');
        assert.equal(await page.locator('.charBlock').count(), 2);
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        await page.goto(dictionaryURL + 'text-reader.html');
        await page.waitForFunction(() => typeof dictionary !== 'undefined' && dictionary !== null);
        await page.locator('#sampleInput').fill('會社');
        await page.locator('#sampleRunBtn').click();
        await page.waitForFunction(expected => document.querySelector('#sampleOutput').value.includes(expected), company.form);
        await page.goto(dictionaryURL + 'sound-search.html');
        await page.waitForFunction(() => typeof dictionary !== 'undefined' && dictionary !== null);
        await page.locator('#soundQ').fill('say');
        await page.locator('#soundQ').press('Enter');
        await page.getByText('儕', {exact: true}).first().waitFor();
        await page.goto(dictionaryURL + 'mc-tools.html');
        await page.waitForFunction(() => typeof dictionary !== 'undefined' && dictionary !== null);
        await page.locator('#toneOptions').getByRole('button', {name:'平', exact:true}).click();
        await page.locator('#mcSearchBtn').click();
        assert.ok(await page.locator('#mcOut').innerText());
        assert.ok(fs.existsSync(path.join(dictionaryRoot, 'core-lexicon.tsv')));
        assert.deepEqual(errors, []);
        console.log(`PASS: ${core.length} distinct lexical entries, bilingual learning lookup, dictionary pagination, and direct character links.`);
    } finally {
        await browser.close();
    }
})().catch(error => { console.error(error); process.exitCode = 1; });
