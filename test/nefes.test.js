import test from 'node:test';
import assert from 'node:assert/strict';
import { nefesAni, TOPLAM, VER } from '../nefes.js';

test('nefes: al, tut, ver sırası ve geri sayım', () => {
  assert.deepEqual(nefesAni(0), { nefes: 0, evre: 'al', kalan: 4, dolu: 0 });
  assert.deepEqual(nefesAni(4000), { nefes: 0, evre: 'tut', kalan: 4, dolu: 1 });
  assert.deepEqual(nefesAni(8000), { nefes: 0, evre: 'ver', kalan: 4, dolu: 1 });
  assert.equal(nefesAni(11999).kalan, 1);
  assert.deepEqual(nefesAni(12000), { nefes: 1, evre: 'al', kalan: 4, dolu: 0 });
});

test('nefes: verme uzar, sonunda biter', () => {
  assert.equal(nefesAni(TOPLAM - 1).nefes, VER.length - 1);
  assert.equal(nefesAni(TOPLAM - 8000).kalan, 8);
  assert.equal(nefesAni(TOPLAM), null);
});
