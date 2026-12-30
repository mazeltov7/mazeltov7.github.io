export const categories = {
  physics: { label: 'Physics', name: '物理学賞' },
  chemistry: { label: 'Chemistry', name: '化学賞' },
  medicine: { label: 'Medicine', name: '生理学・医学賞' },
  literature: { label: 'Literature', name: '文学賞' },
  peace: { label: 'Peace', name: '平和賞' },
  'economic-sciences': { label: 'Economics', name: '経済学賞' },
};

export function prizeId({ year, category }) {
  return `${year}-${category}`;
}

export function prizeUrl(current, id) {
  const url = new URL(current);
  if (id) url.searchParams.set('prize', id);
  else url.searchParams.delete('prize');
  return url;
}

export function sources({ category, year, reference }) {
  const base = `https://www.nobelprize.org/prizes/${category}/${year}/`;
  const links = [
    { label: 'ノーベル賞公式サイト', url: base + 'summary/' },
    category === 'literature'
      ? { label: '作家紹介・書誌', url: base + 'bio-bibliography/' }
      : { label: '授賞発表・解説', url: base + 'press-release/' },
  ];
  if (reference) links.push(reference);
  return links;
}

export function groupByYear(prizes) {
  const years = new Map();
  for (const prize of prizes) {
    if (!years.has(prize.year)) years.set(prize.year, []);
    years.get(prize.year).push(prize);
  }
  return years;
}
