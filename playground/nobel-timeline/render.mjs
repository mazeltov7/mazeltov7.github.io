// JavaScript や解説データが読み込めない場合にも年表と公式リンクを残す。
import { readFileSync, writeFileSync } from 'node:fs';
import { categories, groupByYear, prizeId, sources } from './timeline.mjs';

const data = new URL('prizes.json', import.meta.url);
const page = new URL('index.html', import.meta.url);
const prizes = JSON.parse(readFileSync(data, 'utf8'));
const original = readFileSync(page, 'utf8');

function escape(text) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function row(prize) {
  const { label } = categories[prize.category];
  return `          <a class="entry" data-prize="${prizeId(prize)}" href="${sources(prize)[0].url}" target="_blank" rel="noopener">
            <span class="pill pill-${prize.category}">${label}</span>
            <span class="entry-content">
              <span class="entry-description">${escape(prize.title)}</span>
              <span class="entry-winners">${escape(prize.winners)}</span>
            </span>
          </a>`;
}

function section([year, entries]) {
  return `      <section class="year-section">
        <h2 class="year-marker">${year}</h2>
        <div class="year-entries">
${entries.map(row).join('\n')}
        </div>
      </section>`;
}

const sections = [...groupByYear(prizes)].map(section).join('\n\n');
const timeline = /<!-- timeline:start -->[\s\S]*?<!-- timeline:end -->/;
if (!timeline.test(original)) throw new Error('年表の挿入位置がありません');
const updated = original.replace(timeline, () =>
  `<!-- timeline:start -->\n${sections}\n      <!-- timeline:end -->`
);
if (process.argv.includes('--check')) {
  if (original !== updated) throw new Error('prizes.json の変更を node render.mjs で反映してください');
} else {
  writeFileSync(page, updated);
}
