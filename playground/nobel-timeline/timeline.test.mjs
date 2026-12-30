import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { categories, groupByYear, prizeId, prizeUrl, sources } from './timeline.mjs';

const prizes = JSON.parse(readFileSync(new URL('prizes.json', import.meta.url), 'utf8'));

test('年ごとに6部門が1回ずつ登場し、各賞のURLが一意になる', () => {
  const years = groupByYear(prizes);
  const latest = prizes[0].year;
  assert.ok(latest >= 2026);
  assert.deepEqual([...years.keys()], Array.from({ length: latest - 2016 + 1 }, (_, i) => latest - i));
  assert.equal(new Set(prizes.map(prizeId)).size, prizes.length);
  for (const [year, entries] of years) {
    assert.deepEqual(entries.map(p => p.category), Object.keys(categories), String(year));
  }
});

test('全件に固有の問い、受賞者、導入と見出し付きの2段落、300〜500字の本文がある', () => {
  assert.equal(new Set(prizes.map(p => p.question)).size, prizes.length);
  for (const prize of prizes) {
    const id = prizeId(prize);
    assert.ok(prize.title.trim() && prize.winners.trim() && prize.lead.trim(), id);
    assert.match(prize.question, /？$/, id);
    assert.equal(prize.sections.length, 2, id);
    for (const { heading, text } of prize.sections) assert.ok(heading.trim() && text.trim(), id);
    const body = prize.lead + prize.sections.map(s => s.text).join('');
    assert.ok(body.length >= 300 && body.length <= 500, id);
    if (prize.category === 'literature') assert.match(prize.reference.label, /『.+』/, id);
  }
});

test('公式リンクは対象年度・部門の受賞ページと発表資料を指す', () => {
  for (const prize of prizes) {
    const links = sources(prize);
    const base = `https://www.nobelprize.org/prizes/${prize.category}/${prize.year}/`;
    assert.equal(links[0].url, base + 'summary/');
    assert.equal(links[1].url, base + (prize.category === 'literature' ? 'bio-bibliography/' : 'press-release/'));
    for (const { label, url } of links) {
      assert.ok(label.trim());
      assert.equal(new URL(url).protocol, 'https:');
    }
  }
});

test('個別URLの切り替え・解除では他のクエリとフラグメントを保つ', () => {
  const list = 'https://mazeltov7.com/playground/nobel-timeline/?from=test#here';
  for (const prize of prizes) {
    const href = prizeUrl(list, prizeId(prize));
    assert.equal(href.searchParams.get('prize'), prizeId(prize));
    assert.deepEqual(prizeUrl(href, '2026-chemistry').searchParams.getAll('prize'), ['2026-chemistry']);
    assert.equal(prizeUrl(href, null).href, list);
  }
});

test('JavaScriptなしでも年表と公式リンクが最新の状態で読める', () => {
  execFileSync(process.execPath, [fileURLToPath(new URL('render.mjs', import.meta.url)), '--check']);
});
