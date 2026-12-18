'use strict';

// Only previously attested plural forms belong in this migration. Bare dáy
// is also a character reading and may have a different function in old text.
const reformLegacyPlurals = (() => {
  const plurals = /(?<![\p{L}\p{M}\p{N}'’\u002d])(soi|je|y|rin|kuín)dáy(dek)?(?![\p{L}\p{M}\p{N}'’\u002d])/giu;
  const suffix = /(?<![\p{L}\p{M}\p{N}])-dáy(?![\p{L}\p{M}\p{N}])/giu;
  return value => value.normalize('NFC')
    .replace(plurals, (_, stem, genitive = '') => stem + 'say' + genitive)
    .replace(suffix, '-say');
})();

if (typeof module !== 'undefined') module.exports = { reformLegacyPlurals };
