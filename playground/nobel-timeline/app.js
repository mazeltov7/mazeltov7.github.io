import { categories, groupByYear, prizeId, prizeUrl, sources } from './timeline.mjs';

const dialog = document.querySelector('#detail');
const reading = dialog.querySelector('.reading');
const previous = dialog.querySelector('#prev');
const next = dialog.querySelector('#next');
const closeButton = dialog.querySelector('#close');

function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

function sourceLink({ label, url }) {
  const link = element('a', label);
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  return link;
}

function setNeighbor(button, prize) {
  button.hidden = !prize;
  if (!prize) return;
  const name = categories[prize.category].name;
  button.textContent = button === previous ? `← ${name}` : `${name} →`;
  button.dataset.prize = prizeId(prize);
}

function render(prize, year) {
  const { label, name } = categories[prize.category];
  const pill = dialog.querySelector('.pill');
  pill.className = `pill pill-${prize.category}`;
  pill.textContent = label;
  dialog.querySelector('#award').textContent = `${prize.year}年 ${name}`;
  reading.querySelector('#question').textContent = prize.question;
  reading.querySelector('.winners').textContent = prize.winners;
  reading.querySelector('.lead').textContent = prize.lead;
  reading.querySelector('.sections').replaceChildren(
    ...prize.sections.flatMap(({ heading, text }) => [element('h3', heading), element('p', text)])
  );
  reading.querySelector('.sources').replaceChildren(...sources(prize).map(sourceLink));

  const index = year.indexOf(prize);
  setNeighbor(previous, year[index - 1]);
  setNeighbor(next, year[index + 1]);
  dialog.querySelector('#position').textContent = `${index + 1} / ${year.length}`;
  reading.scrollTop = 0;
}

function enableDetails(prizes) {
  const byId = new Map(prizes.map(prize => [prizeId(prize), prize]));
  const years = groupByYear(prizes);
  const rows = new Map();
  let opener;

  function syncWithUrl() {
    const id = new URL(location.href).searchParams.get('prize');
    const prize = byId.get(id);
    if (!prize) {
      if (dialog.open) {
        dialog.close();
        opener?.focus({ preventScroll: true });
      }
      return;
    }

    render(prize, years.get(prize.year));
    if (!dialog.open) {
      opener = rows.get(history.state?.nobelFrom ?? id);
      dialog.showModal();
    } else {
      reading.focus({ preventScroll: true });
    }
  }

  for (const row of document.querySelectorAll('.entry')) {
    const id = row.dataset.prize;
    if (!byId.has(id)) continue;
    rows.set(id, row);
    row.href = prizeUrl(location.href, id);
    row.removeAttribute('target');
    row.setAttribute('aria-haspopup', 'dialog');
    row.addEventListener('click', event => {
      if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      history.pushState({ nobelFrom: id }, '', row.href);
      syncWithUrl();
    });
  }

  // 同じ年を読み進めても、ブラウザの「戻る」1回で元の一覧へ戻す。
  for (const button of [previous, next]) {
    button.addEventListener('click', () => {
      history.replaceState(history.state, '', prizeUrl(location.href, button.dataset.prize));
      syncWithUrl();
    });
  }

  function dismiss() {
    if (history.state?.nobelFrom) {
      history.back();
    } else {
      // 共有URLを直接開いた場合は、前のサイトに戻らずに年表を表示する。
      history.replaceState(history.state, '', prizeUrl(location.href, null));
      syncWithUrl();
    }
  }

  closeButton.addEventListener('click', dismiss);
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    dismiss();
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const { left, right, top, bottom } = dialog.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) {
      dismiss();
    }
  });
  window.addEventListener('popstate', syncWithUrl);
  document.querySelector('#hint').textContent = '各賞を選ぶと、受賞の背景や意義が読めます。';
  const initial = new URL(location.href).searchParams.get('prize');
  rows.get(initial)?.scrollIntoView({ block: 'center' });
  syncWithUrl();
}

if (typeof dialog.showModal === 'function') {
  try {
    const response = await fetch('./prizes.json');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    enableDetails(await response.json());
  } catch (error) {
    console.error('解説の読み込みに失敗しました', error);
    document.querySelector('#hint').textContent = '解説を読み込めません。各賞から公式サイトを開けます。';
  }
}
