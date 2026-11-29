# Sseynoy: linguistic reference and development dossier

**Working specification · 19 November 2026**  
**Status:** creator-supplied orthographic data with provisional linguistic analysis  
**Purpose:** transfer the Sseynoy language project from ChatGPT to Codex without losing the dictionary, source texts, working grammar, or open research questions.

## 1. Executive summary

Sseynoy is the creator's constructed Sinitic language. Its attested written grammar is close to semi-literary Chinese (淺文言), with modern vocabulary, a primarily isolating morphology, and character-level monosyllabic readings. It is written in a distinctive Latin orthography with lexical diacritics, numerous vowel spellings, and historical nasal and checked-ending distinctions. The name Sseynoy was explicitly given by the creator; no etymology or pronunciation for the language name has been established.

The central insight from the investigation is that the system is neither ordinary Mandarin romanization nor Sino-Korean transliteration. It resembles an independent Sinitic reading system with historical Chinese correspondences, many character-specific developments, and apparent distinctions not recoverable from Middle Chinese alone. Whether those distinctions are phonemic, etymological, deliberate homophone differentiation, or the result of multiple layers is not yet established.

**The data available:** 1,253 unique characters in the inherited explicit-reading dictionary, 977 distinct preferred spelling strings, nine rows retaining earlier explicit variants, and 55 separate inferred character/word entries. These are counts of the archived dataset, not a claim that every assignment has been independently audited. Two authentic prose texts give the primary evidence for grammar and orthographic conventions. The old translator plugin and beginner learning app are also preserved.

## 2. Evidence and provenance

| Evidence class | Meaning | Where to find it |
|---|---|---|
| Explicit | Creator supplied a reading in an aligned character list | `data/dictionary.tsv` (inherited snapshot) |
| Variant | More than one explicit reading recorded; context not fully resolved | `data/variants.tsv` |
| Inferred | Assistant decoded a likely character mapping from prose | `data/inferred.tsv` |
| Corpus | Creator-supplied continuous writing, original spelling retained | `corpus/news-original.png`, `corpus/news.txt`, `corpus/dog-story.txt` |
| Test observations | Selected original reading lists grouped by diagnostic purpose | `data/reading-tests.tsv` |
| Derived | Mechanical analysis of spellings, not additional linguistic facts | `data/homophones.tsv` |
| Hypothesis | Historical or phonetic interpretation not confirmed by creator | This document, especially §§4–9 |

The previous conversation included assistant-written sentences, guesses, and occasional transcription errors. They are not independent evidence. The primary dictionary is a pre-existing compilation from the earlier project; this handoff has validated its structure and checked selected readings and the final 81-character batch, not reconstructed and independently verified every source list. Later explicit readings are preferred for new writing unless a contextual variant is required; source prose is never retroactively edited. There are unresolved alignment and alternate-reading cases. Historical comparisons below are carried forward as working analyses, not fresh source-verified historical reconstructions.

## 3. Writing system (正書法)

### 3.1 Character readings and words

Each Hanzi is usually assigned a stable monosyllabic spelling. Compound words can join multiple such readings, e.g. 歸家 `gweyga`, 昨日 `zaakrit`, 明日 `myngrit`, 中心 `zhungsim` (older prose), 相識 `sangshik`, 婦人 `bóeurin`. In the present dictionary, 中 is `cheng`, so the historical sample spelling `zhung` must not be silently overwritten. A character reading is not necessarily a standalone word, and neither the writing system nor the dictionary should be mistaken for a complete bilingual word lexicon.

### 3.2 Spelling conventions observed in the corpus

| Convention | Examples | Interpretation |
|---|---|---|
| Compound concatenation | `gweyga`, `zaakrit`, `sangshik` | Lexical units often written together |
| Spaces | `gy gungsae`, `fut nung`, `zung gìn` | Separate grammatical or lexical units |
| Hyphen | `nìr-gàa`, `it-gàa`, `2025-nin`, `9-wat`, `1-ming`, `2-rin` | Numeral–classifier/unit linkage; not universal (`itga` also occurs) |
| Apostrophe | `nin'iùzháh`, `rin'ga`, `un'gung`, `by'kèy`, `gwan'gì`, `shí'mat` | Internal boundary or readability marker; exact rule still unknown |
| Accents | `dung`, `dúng`, `dùng` | Distinct spellings correlated with historical tone classes |
| Capitalization | `Zaakrit`, `Nìr-gàa`, `Hwaeng Reon-Hun` | Sentence/name capitalization occurs but is not consistently applied |
| Punctuation | `，` `。` `？` and Latin punctuation | Both conventions occur |

Not all compound boundaries are predictable from current examples. Apostrophes occur before both vowel- and consonant-initial syllables, so they cannot be reduced to a vowel-hiatus rule. The raw corpus also uses a curved apostrophe in `Gyp‘yr`; preserve it in archival text while optionally normalizing for search.

## 4. Syllable structure (音節構造)

A useful preliminary **orthographic** model is `(initial)(medial)nucleus(offglide)(coda) + tone marking`. It is not a demonstrated phonological template. A written vowel sequence may represent a single vowel, a complex nucleus, or a historical spelling distinction; an apparent cluster may be a digraph. The inferred structure should be tested against recordings, not adopted as an IPA specification.

| Type (illustrative) | Example | Character |
|---|---|---|
| V | `ó` | 五 |
| VC | `it` | 一 |
| CV | `ga` | 家 |
| CVC | `sim` | 心 |
| CGVC | `gwang` | 光 |
| CVVC | `gaap` | 甲 |
| CVG | `gaw` | 高 |
| Complex sequence | `hiaew` | 肴 |
| Modified or complex coda | `nhemh` | 粘 |
| Rhotic-looking rime | `nìr` | 二 |

All are attested spellings. Their internal segmentation is a proposed analysis, not a known pronunciation. No incontrovertible phonetic onset cluster is established.

## 5. Initial consonants (聲母)

### 5.1 Orthographic inventory and contrasts

| Family | Attested spellings | Examples |
|---|---|---|
| Labial stops | b, p | 巴 ba, 怕 pàa |
| Labial fricative-like | f, v | 非 fey, 王 vang |
| Dental stops | d, t | 東 dung, 通 tung |
| Dorsal stops | g, k | 家 ga, 可 káa |
| Nasals | m, n, nh | 民 min, 年 nin, 娘 nhang |
| Sibilants/affricate-like | j, c, z, s, x | 精 jing, 清 cing, 情 zing, 心 sim, 尋 xim |
| Additional sibilants | zh, ch, sh | 知 zhi, 川 chuen, 深 shim |
| Unusual | ssh, lh | 晨 sshin, 令 lhỳnh |
| Liquid-like | l, r | 林 lim, 人 rin |
| Laryngeal-like | h | 曉 hiáu |
| Glide-like / ambiguous | w, y, zero | 王 vang, 外 wài, 英 yaang, 我 áa |

Older prose also contains `ph` (e.g. `zhiphaengjáeng` 執行長, provisional segmentation). It is not yet established as an independent grapheme or phoneme. Exact values of j/c/z/x and zh/ch/sh remain unknown. The `jing–cing–zing` and `sim–xim–shim` sets do demonstrate orthographic onset contrasts. Do not assume Pinyin-like pronunciation simply from the use of Latin spelling.

### 5.2 Traditional 36 initial names (creator test)

| Series | Representative readings in supplied order |
|---|---|
| 重脣音 | 幫 bang・滂 paeng・並 byéong・明 myng |
| 輕脣音 | 非 fey・敷 fu・奉 bóeng・微 mey |
| 舌頭音 | 端 dwan・透 tòw・定 dèng・泥 ni |
| 舌上音 | 知 zhi・徹 chets・澄 jeng・娘 nhang |
| 牙音 | 見 gìn・溪 ky・群 guen・疑 y |
| 齒頭音 | 精 jing・清 cing・從 zong・心 sim・邪 xae |
| 正齒音 | 照 zhèu・穿 chuen・床 sang・審 shím・禪 sen |
| 喉音 | 影 yáang・曉 hiáu・匣 haep・喻 yuù |
| 半舌・半齒 | 來 lay・日 rit |

These representative characters suggest loss of some historical initial contrasts: 幫/並 spell with b, 端/定 with d, 見/群 with g; 非/敷 both f; 泥/娘 differ n/nh. A name reading does not prove the fate of every character in its historical category. In particular, historical voiced and voiceless stops may now share initials but differ in vowels, as discussed below.

## 6. Vowel and rime system (韻母)

### 6.1 Vowel graphemes

The basic vowel letters appear to be a, e, i, o, u, y. The sixth letter y occurs as a nucleus (疑 y, 其 gy in prose, 以 y inferred), before codas (明 myng, 及 gyp, 陰 ym), with accents (地 dỳ), and in apparent complex rimes (歸 gwey inferred). Its spelling functions cannot be reduced to an onset /j/.

Attested vowel sequences include `aa, ae, eo, oe, ie, ia, iu, ue, ou, eu`, and more elaborate sequences such as `ay, aay, aey, ey, uy, aw, aaw, aew, ew, iaw, iaew, oew, iw, ieu, yeo`. For reliable usage, obtain sequences directly from attested spellings rather than treating this descriptive list as a complete legal inventory. In particular, `a`, `aa`, and `ae` are not interchangeable.

Strong spelling contrasts: 各 gak / 格 gaak; 巴 ba / 爬 bae; 落 lak / 洛 laak; 百 baak / 白 baek; 林 lim / 臨 lym; 音 im / 陰 ym; 佳 gaay / 階 gay; 言 ann / 顏 an. These may indicate vowel length, quality, phonation, or etymological spelling. Earlier vowel charts with hypothetical IPA are not canonical and should not be used for pronunciation synthesis.

### 6.2 Historical open-rime representatives (陰聲韻)

| 攝 | Creator-supplied character readings |
|---|---|
| 止 | 支 zhi・脂 zhi・之 shé・微 mey |
| 遇 | 魚 ueh・虞 u・模 moe |
| 蟹 | 齊 zy・佳 gaay・皆 guy・灰 hway・咍 hay |
| 效 | 蕭 sao・宵 siu・肴 hiaew・豪 haew |
| 果 | 歌 gaa・戈 gwa |
| 假 | 麻 ma |
| 流 | 尤 yiu・侯 hoew・幽 eu |

Observed spelling mergers among representatives include 支/脂 and apparent 宵/尤 rime similarity (depending on segmentation of yiu). Separate spellings for 魚/虞/模 and all four 效攝 examples are particularly notable. A single character per historical rime is not sufficient to infer category-wide mergers or preservation.

### 6.3 Nasal–checked rime survey (陽聲韻 / 入聲韻)

The creator supplied 24 representative pairs. Their exact spellings are reproduced here; the pairing is a historical diagnostic design, not a claim that the two rimes remain paired synchronically.

| Nasal representative | Reading | Checked representative | Reading |
|---|---|---|---|
| 東 | dung | 屋 | uk |
| 冬 | dong | 沃 | ok |
| 鍾 | zhong | 燭 | zhoch |
| 江 | gang | 覺 | gak |
| 陽 | yang | 藥 | yak |
| 唐 | daeng | 鐸 | daek |
| 庚 | gaang | 陌 | maak |
| 耕 | gang | 麥 | mach |
| 清 | cing | 昔 | siak |
| 青 | ceng | 錫 | sek |
| 蒸 | joeng | 職 | zhik |
| 登 | dung | 德 | duk |
| 侵 | cim | 緝 | cep |
| 覃 | daam | 合 | haep |
| 談 | daam | 盍 | haep |
| 鹽 | yim | 葉 | yiv |
| 添 | tim | 帖 | tep |
| 咸 | heom | 洽 | heop |
| 山 | shaan | 黠 | haet |
| 先 | sin | 屑 | siat |
| 仙 | seon | 薛 | seot |
| 真 | zhian | 質 | zhit |
| 文 | mun | 物 | mut |
| 元 | von | 月 | wat |

The velar set displays eight distinct apparent nasal finals: ung, ong, ang, aeng, aang, ing, eng, oeng (taking y of yang as an onset). Eight pairs retain the same vowel spelling and end in k, two retain it with ch, and two show vowel alternation (ing → iak, oeng → ik). In the labial and dental sets the nasal and checked forms may differ substantially in vowel spelling. The orthographic similarities are not sufficient to define actual allophony.

## 7. Codas and checked syllables (韻尾・入聲)

The strongest evidence is the following parallel set of endings, with numerous examples across the lexicon. A primary versus secondary distinction is a convenient descriptive label only.

| Historical coda series | Nasal spelling | Primary checked | Secondary checked |
|---|---|---|---|
| Labial | m: 心 sim | p: 甲 gaap, 立 lip | v: 十 shov, 葉 yiv, 輯 ziv, 雜 zav, 業 ev |
| Dental | n: 人 rin | t: 一 it, 日 rit | ts: 烈 lets, 劣 lets, 達 dats, 哲 zhets |
| Velar | ng: 東 dung | k: 國 guk, 屋 uk | ch: 木 much, 燭 zhoch, 麥 mach, 蓄 chuch, 局 goech |

Exact orthographic minimal contrasts include 列 let / 烈 lets, 莫 mak / 幕 mach, 目 muk / 木 much. The labial secondary spelling v is robustly attested; a clean p/v minimal pair with the same onset and nucleus has not yet been demonstrated. Possible phonetic interpretations include stop versus fricative/affricate or distinct release, but none is confirmed. There is also no proof that all historically checked syllables share a single actual tone.

### 7.1 Other final spellings

| Ending | Examples | Open issue |
|---|---|---|
| h | 魚 ueh・者 zháh・語 úh・車 chah・據 gùh | Segment, vowel modification, or phonation/etymology marker? |
| mh | 粘 nhemh・嚴 eomh・驗 èomh | h occurs after a nasal and with accents |
| nn | 言 ann・難 nann・建 gànn・件 géonn | Gemination, vowel modification, or spelling distinction? |
| nh | 令 lhỳnh | Rare combination; confirm reading and segmentation |
| r | 兒 ar・耳 ér・爾 ýr・而 yr・二 nìr・字 zìr | Rhotic segment or rhotic vowel? |
| w/y | 高 gaw・佳 gaay・微 mey | Glide, vowel digraph, or other marking? |

Final h is not restricted to historical entering-tone characters. Its coexistence with regular tone accents and nasal endings strongly warns against automatically parsing it as a literal coda /h/.

## 8. Tone system (聲調)

The orthography strongly correlates with the traditional historical categories, with exceptions and variant readings. No audio or explicit pitch contours have been supplied.

| Orthographic class | Historical tendency | Examples |
|---|---|---|
| No diacritic | 平聲 | 東 dung・方 fang・人 rin |
| Acute | 上聲 | 董 dúng・動 dúeng・火 hwá・犬 kuín |
| Grave | 去聲 | 凍 dùng・放 fàng・未 mèy・問 mùn |
| Checked final (typically unaccented) | 入聲 | 一 it・百 baak・十 shov・木 much |

A powerful controlled set: 東 dung / 董 dúng / 凍 dùng versus 同 dueng / 動 dúeng / 洞 dùeng (later also dueng). 方 fang / 仿 fáng / 放 fàng gives another triplet. Further contrast: 買 máay / 賣 màay, 點 dím / 店 dìm, 聲 shing / 聖 shìng. The last pair contrasts tone as well as historical lexical identity.

Exceptions or ambiguous readings include 之 shé despite its historical level tone, 海 pa despite its historical rising tone, and the variety of checked-final spellings, which is not captured by a simple accent assignment. The labels “level/rising/departing/entering” name historical categories, not measured contours; do not teach these as actual Sseynoy pitch shapes. The historical register split may be represented by vowels, initial distinctions, phonation, pitch, or a combination; there is no confirmed six- or eight-tone inventory.

## 9. Historical relationships and irregular developments

### 9.1 Historical voicing and vowels: strong working hypothesis

The clearest evidence is the exceptionally controlled 東/同 paradigm:

| Historical tone | Voiceless initial representative | Voiced initial representative |
|---|---|---|
| 平 | 東 dung | 同 dueng |
| 上 | 董 dúng | 動 dúeng |
| 去 | 凍 dùng | 洞 dùeng (later dueng) |

Other indicative pairs: 賓 bin / 貧 byn, 金 gim / 琴 gym, 丁 deng / 庭 deong, 都 do / 徒 dou, 斤 gun / 勤 guen, 高 gaw / 豪 haew, 刀 daw / 桃 daew, 端 dwan / 團 dwaen, 百 baak / 白 baek. Their apparent pattern is that historically voiced obstruents often correlate with different vowel spellings even when the modern initial spelling is identical. This is compatible with transphonologization, a historical distinction transferred to the vowel or register. It does not establish the actual phonetic mechanism.

### 9.2 Historically sonorant initials do not obey a simple binary rule

| Voiceless | Voiced obstruent | Sonorant |
|---|---|---|
| 東 dung | 同 dueng | 農 noeng |
| 刀 daw | 桃 daew | 勞 lew |
| 丁 deng | 庭 deong | 寧 neng |
| 賓 bin | 貧 byn | 民 min |
| 都 do | 徒 dou | 奴 nu |
| 干 gan | 寒 haen | 蘭 laen |
| 甘 gam | 含 haem | 男 naam |
| 光 gwang | 黃 hwaeng | 王 vang |

These sets motivate conditioning by historical manner as well as voicing. However, not all members of a proposed test set belong to precisely the same historical rime or division; comparisons must be controlled before deriving historical sound laws. For example, 包 and 袍 do not constitute a clean same-rime comparison. The final 方/房/亡 test row had only two responses and should not be automatically realigned.

### 9.3 Nasal initials and rhotic-like forms

Historical 疑母 shows extensive loss or other reflexes: 牙 a, 芽 a, 雅 á, 眼 áan, 言 ann, 嚴 eomh, 五 ó, 午 óe, 魚 ueh, 元 von, 月 wat. Historical 日母 examples: 人 rin, 日 rit, 仁 reon, 汝 rúe, 兒 ar, 耳 ér, 二 nìr, 爾 ýr, 而 yr. These are more informative than attempting to identify the language solely through similarity to Mandarin, Cantonese, Korean, or Vietnamese.

### 9.4 Character-specific differentiation and homophones

| Pair / group | Sseynoy readings |
|---|---|
| 音 / 陰 | im / ym |
| 林 / 臨 | lim / lym |
| 南 / 男 | nam / naam |
| 人 / 仁 | rin / reon |
| 莫 / 幕 | mak / mach |
| 木 / 沐 / 目 / 牧 | much / muk / muk / muk |
| 靖 / 靜 | ziáng / zíng |
| 姓 / 性 | sìng / sièng |
| 惟 / 唯 | wi / uei |

Several of these are historically close or were treated as historical homophones in the earlier investigation. Their divergence is a warning against deriving all readings from one simple set of Middle Chinese sound laws. Possible explanations include multiple chronological layers, lexical diffusion, deliberate homophone differentiation, or nonphonemic spelling distinctions. None has been confirmed as an intentional design principle. Do not “repair” anomalous forms such as 海 pa or 龍 la to match another Chinese variety.

At the same time actual spelling homophones remain numerous: 工/公/功/宮 gung (公 mapped in prose), 家/加/嘉 ga, 同/銅/桐/洞 dueng, 白/雹 baek, 木/睦/墨 much, 竹/粥/祝 zhuch, 東/登/燈 dung, 失/實/室 shit. Exact preferred-reading homophones are listed mechanically in `data/homophones.tsv`; prose-only items are not included in that derived file.

## 10. Grammar and syntax (文法)

Sseynoy's source texts display a Sinitic grammar, not Korean verbal endings or case morphology. It is mostly analytic/isolating, with subject–verb–object order, prenominal modification, adverbials commonly preceding the verb, and modern Chinese and literary Chinese constructions coexisting. The authentic texts mix contemporary technical vocabulary with literary function words. Readers should learn functional constructions and complete words, not simply memorize character sound assignments.

| Function | Forms | Example or gloss |
|---|---|---|
| Personal and demonstrative | 吾 o (earlier a), 我 áa, 汝 rúe, 他 ta, 此 ca, 彼 bí, 其 gy (inferred), 該 gay (inferred) | 其父 gy fú ‘their/his father’ |
| Attribution / object pronoun | 之 shé | `geow shé hàe` 橋之下; `hwy shé gweyga` 攜之歸家 |
| Possession / existence | 有 yóu, 無 mu | `yóu it-gàa ...` 有一個… |
| Copular / passive-like | 為 vi, 是 sí, 乃 náey, 由 yaw, 被 bỳ | `ming vi ...` 名為…; `yaw 1-ming ... língdàew` 由一名…領導 |
| Relational | 於 oe, 與 yu, 對 dùy, 自 zỳ, 從 zong, 向 xàng | `oe gy chúh` 於其處; `yu gay nhúzí` 與該女子 |
| Modality and negation | 欲 yok, 能 nung, 可 káa, 應 ing, 須 su, 必 bit, 不 fut, 未 mèy, 已 yí, 曾 zung | `fut nung wanggìn` 不能望見 |
| Condition / concession | 若 rae, 則 zuk, 雖 swi, 卻 gach (inferred) | `swi mèy bóurèon ... gach ...` 雖未否認…卻… |
| Coordination / discourse | 而 yr, 然 ren, 亦 yik, 且 cá, 但 dàen, 故 gòe, 因此 in ca | `ren bóeurin ...` 然婦人… |
| Interrogative | 何 ka, 誰 suei, 如何 rue'ka, 豈 kéy, 乎 keo (inferred) | `... keo？` yes/no question |
| Quotation / assertion | 曰 vet (inferred), 也 yeo, 矣 yí | `Bóeurin vet` 婦人曰; `Fey yeo` 非也 |
| Classifiers | 個 gàa (inferred), 名 ming (inferred), 枝 zhi | `nìr-gàa dueng` 二個童 |

The source prose uses `tsòi` in a conditional/response context, but its underlying character is uncertain (earlier guessed 才 or 則). The dictionary confirms 則 zuk. Preserve `tsòi` in authentic texts; do not assume it is identical to zuk. Similar caution applies to chyt (possibly 至), rúek (汝 in an original question), and y/ý in the dog passage. Contextual forms may differ from isolated character readings. The use of literal character glosses above is an interpretation, and word-order rules outside the two passages remain untested.

### 10.1 Example sentences for new work

The following are assistant-generated instructional examples using dictionary or clearly identified inferred forms, not additional creator evidence. They illustrate the working grammar; segmentation and stylistic choices remain provisional.

| Traditional Chinese | Sseynoy | English |
|---|---|---|
| 人有父母。 | Rin yóu fúmóew. | People have parents. |
| 天地有春夏秋冬。 | Tin dỳ yóu chun hàe cou dong. | Heaven and earth have four seasons. |
| 明日有雨。 | Myngrit yóu ú. | There will be rain tomorrow. |
| 吾欲與汝同行。 | O yok yu rúe duenghaeng. | I want to go with you. |
| 若有雨，則不出。 | Rae yóu ú，zuk fut chut. | If it rains, do not go out. |
| 此事是非難明。 | Ca sì sífey nann myng. | The rights and wrongs of this matter are hard to clarify. |
| 言語之美。 | Ann'úh shé mí. | The beauty of language. |
| 學之目的在於得知識。 | Haek shé mukdek zày oe duk zhishik. | The purpose of learning is to acquire knowledge. |

Note that 行 haeng and 事 sì come from the inferred lexicon. A strictly verified-only translator should either label these items or choose equivalent confirmed vocabulary.

## 11. Numeric and calendrical data (數字・曆法)

| Category | Explicit readings |
|---|---|
| 1–10 | 一 it・二 nìr・三 sam・四 sàe・五 ó・六 liuk・七 cit・八 baat・九 gíw・十 shov |
| Larger numbers | 百 baak・千 cin・萬 màen・億 iek・兆 zhéow |
| 天干 | 甲 gaap・乙 it・丙 báang・丁 deng・戊 mòew・己 gí・庚 gaang・辛 sin・壬 reom・癸 gwí |
| 地支 | 子 zí・丑 chóu・寅 yin・卯 miáew・辰 sin・巳 yí・午 óe・未 mèy・申 shin・酉 yiú・戌 suet・亥 háey |
| 方位 | 東 dung・西 sy・南 nam・北 buk・中 cheng |
| 自然 | 日 rit・月 wat・星 seng・辰 sin・風 fung・雨 ú・雲 uen・雪 set・雷 lay・電 dỳn・霜 shang・露 lòe |

These are good candidates for first learning-app lessons because their readings were explicitly supplied as ordered sets.

## 12. Dictionary data and practical implementation

### 12.1 File formats

`data/dictionary.tsv` is UTF-8, with header `character`, `preferred`, `previous_user_variants`, tab-delimited. The original snapshot is retained unchanged. `data/inferred.tsv` is also UTF-8 TSV with `character_or_word`, `inferred_reading`. Inferred entries can overlap with explicit entries, so treat explicit assignments as higher-precedence. `data/reading-tests.tsv` contains one row per diagnostic test, with parallel character and reading strings; split on spaces, not individual letters.

Sample rows (explicit preferred assignments):

```tsv
character	preferred	previous_user_variants
一	it	
二	nìr	
三	sam	
中	cheng	
吾	o	a
洞	dueng	dùeng
語	úh	
令	lhỳnh	
木	much	
皇	hwaeng	
```

### 12.2 Conflicting explicit assignments

| Character | Preferred in archived dataset | Earlier recorded variant |
|---|---|---|
| 假 | gà | gá |
| 吾 | o | a |
| 毛 | màw | maw |
| 洞 | dueng | dùeng |
| 聞 | mun | mùn |
| 腦 | nèw | néw |
| 虹 | hueng | gùng |
| 解 | háey | gáay |
| 題 | dy | dỳ |

Other differences in the initial prose are not recorded as explicit-list variants: 中 zhung vs cheng, 長 jáeng vs zhaeng, 近 gùen consistent, 關 gwan vs earlier assistant guesses, 企 and 業 as `kíev` in corpus vs inferred ki + explicit ev, 汝 rúek vs rúe, and 爆 bak inferred. This table is not an exhaustive variant audit. The unaligned 馬 series (five subsequent answers for six requested characters) and final 方/房/亡 row need creator clarification. The latest 81-character response from 皇 through 眠 matches the inherited dictionary exactly when aligned to the corrected prompt.

### 12.3 Suggested next-generation lexicon schema

The existing three-column TSV is deliberately simple. For future Codex development, keep original data immutable and introduce a richer record structure. Suggested fields: `character`, `reading`, `status` (explicit/inferred/proposed), `source_id`, `source_context`, `preferred`, `sense`, `notes`, `created_at`, optional `ipa`, optional `audio_id`. Do not populate the latter from guesswork. Preserve all readings in separate records, with a stable ID and provenance; use an explicit preferred flag for defaults.

### 12.4 Translation algorithm

1. Convert the source meaning to idiomatic Traditional Chinese in the attested semi-literary style, unless the user requests literal transliteration of a supplied Hanzi text.
2. Match confirmed character readings with word-level context for variants. Prefer meaning-preserving known vocabulary if a reading is unavailable.
3. Keep names, foreign names, dates, numerals, code and formulas intact where appropriate.
4. Apply compound grouping, spaces, numeral hyphens and optional apostrophes according to the corpus. Do not merge everything into one unsegmented string.
5. Preserve diacritics and spelling exactly. Do not normalize y to i, aa to a, k to ch, or remove accents. Use NFC for lookup without changing archived originals.
6. Expose unknown readings (`[字]`), or inferred readings with a warning. Return Sseynoy first, Traditional Chinese below, with uncertainty notes when needed.
7. Reverse lookup must be one-to-many because homophony is common. Select readings by context, never by blindly choosing the first character.

The prior plugin snapshots (`legacy/`) provide an implementation-oriented translation workflow. The beginner app similarly has useful exercise and progress mechanisms, but earlier generated vocabulary and sentence content should be validated before being treated as canonical.

## 13. Research agenda and open questions

### Priority 1 — Actual phonetics

Record or specify IPA for basic vowel graphemes a, aa, ae, e, eo, oe, i, y, o, ou, u, ue; contrast pairs such as gak/gaak, lim/lym and let/lets; exact values of final p/v, t/ts and k/ch; function of h, mh, nh, nn, r; phonetic values of j/c/z/x, sh/zh/ch, nh, ssh and lh. Establish accent pitch contours in isolation and connected speech. Determine whether there is tone sandhi, checked-syllable duration, phonation/register, or contextual reduction. Do not simulate speech with Mandarin TTS before this work is done.

### Priority 2 — Data integrity

Re-audit the inherited dictionary against original ordered source batches, resolve variant choices, and preserve every source response. Check all list lengths, especially incomplete rows. Develop a reproducible import tool and tests (one row per character; no accidental blank readings, exact Unicode, no duplicate preferred rows, all unknown/inferred entries labeled). Validate generated learning exercises against the lexicon.

### Priority 3 — Historical and synchronic analysis

Compare many characters sharing historical initial/rime/division/tone, not just representative names. Test whether apparent vowel register effects are regular for historical voiced obstruents, sonorants and aspiration. Test whether unusual codas are phonetic or etymological. Document deliberate spelling rules separately from historical hypotheses. Only after the actual sound inventory is established, construct the legal syllable table and IPA lexicon.

### Priority 4 — Grammar, corpus and app

Expand authentic everyday dialogues (questions, replies, instructions, casual register), modern academic and news texts, and literary writing. Ask the creator to review translations and word boundaries. Build a verified word-level lexicon with English glosses, not just character glosses. Then develop beginner lessons around confirmed numbers, family, everyday verbs, grammar particles, and spelling discrimination. Keep pronunciation exercises disabled until verified sound values or recordings are available.

## Appendix A. Selected confirmed character vocabulary

The accompanying TSV contains the complete archived reading data. This short index is intended for quick reference, not as a substitute for it.

| Domain | Readings |
|---|---|
| Family | 父 fú・母 móew・兄 huaang・弟 dỳ・姊 zhí・男 naam・女 nhú・子 zí・兒 ar・友 yiú |
| Common actions | 出 chut・往 wáang・來 lay・見 gìn・問 mùn・讀 duek・寫 sáh・看 kàn・聽 ting・食 shik・飲 ým・睡 swì・走 zów・坐 zwà |
| Nature | 天 tin・地 dỳ・山 shaan・川 chuen・海 pa・水 coy・火 hwá・木 much・花 hwa・葉 yiv・風 fung・雨 ú・月 wat |
| Food | 飯 fàen・茶 zhae・酒 zóeu・肉 ruek・菜 cày・米 mý・麵 mìn・鹽 yim・糖 daeng・蛋 dàn・豆 dòew・果 gwá |
| Society | 國 guk・家 ga・民 min・社 xá・會 hwì・政 zhèng・府 fuú・經 geng・濟 zì・權 gueon・法 fop・律 lut |
| Study | 學 haek・校 gàew・教 gaw・育 yuk・研 ièn・究 gìw・知 zhi・識 shik・智 zhì・慧 hwỳ・理 lý・論 lon |
| Culture | 文 mun・語 úh・言 ann・史 shí・化 hwà・音 im・樂 laek・琴 gym・詩 shi・書 shuh |

## Appendix B. Project materials

- `AGENTS.md`: persistent Codex project instructions.
- `data/dictionary.tsv`: full explicit-reading snapshot (working authority).
- `data/inferred.tsv`: inferred readings, not equal in authority to the dictionary.
- `data/variants.tsv`: derived table of conflicting recorded readings.
- `data/homophones.tsv`: derived reverse index of preferred spelling homophones.
- `data/reading-tests.tsv`: selected creator-provided diagnostic arrays, including unresolved alignment cases.
- `corpus/news-original.png`, `corpus/news.txt`, `corpus/dog-story.txt`: source corpus.
- `legacy/translator-skill.md`, `legacy/translator-examples.md`, `legacy/sseynoy-plugin.zip`, `legacy/sseynoy-learn.html`: prior implementation snapshots.

No web-derived claims about exact historical reconstructions have been newly verified for this handoff; the historical labels above serve as hypotheses and diagnostics. Preserve the distinction between (a) creator-supplied spellings, (b) historical comparison, and (c) proposed phonetic interpretation at every stage of development.
