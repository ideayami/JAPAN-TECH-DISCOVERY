// Crossref（無料・登録不要）から所属にJapanを含む2026年の論文メタデータを再取得し、
// 既存収録分とDOIで重複排除して papers-5.json / papers-6.json に保存する。
// 論文本文は取得しない。題名・DOI・出版年・出版社・掲載誌のみ。
import { readFileSync, writeFileSync } from 'node:fs';

const existing = new Set();
for (let i = 1; i <= 4; i++) {
  const d = JSON.parse(readFileSync(new URL(`../public/data/papers-${i}.json`, import.meta.url), 'utf8'));
  for (const it of d.items) existing.add(it[1].toLowerCase());
}
const items = [];
for (let offset = 0; items.length < 1000 && offset < 5000; offset += 1000) {
  const url = 'https://api.crossref.org/works?query.affiliation=Japan'
    + '&filter=from-pub-date:2026-01-01,until-pub-date:2026-12-21,type:journal-article'
    + `&rows=1000&offset=${offset}&sort=published&order=desc`
    + '&select=DOI,title,published,publisher,container-title,author';
  const res = await fetch(url, { headers: { 'User-Agent': 'JAPAN-TECH-DISCOVERY/0.1 (mailto:ideayami1021@gmail.com)' } });
  if (!res.ok) throw new Error(`Crossref HTTP ${res.status}`);
  const data = await res.json();
  for (const w of data.message.items) {
    const doi = (w.DOI || '').toLowerCase();
    const title = (w.title && w.title[0] || '').trim();
    const year = w.published?.['date-parts']?.[0]?.[0] ?? null;
    const aff = (w.author || []).some((a) => (a.affiliation || []).some((x) => /japan/i.test(x.name || '')));
    if (!doi || !title || !aff || existing.has(doi)) continue;
    existing.add(doi);
    items.push([title, w.DOI, year, w.publisher || '', (w['container-title'] && w['container-title'][0]) || '']);
    if (items.length >= 1000) break;
  }
}
if (items.length < 1000) throw new Error(`only ${items.length} new papers`);
for (const [idx, chunk] of [items.slice(0, 500), items.slice(500, 1000)].entries()) {
  const out = {
    source: 'Crossref API',
    sourceUrl: 'https://api.crossref.org/',
    fetchedAt: '2026-12-21',
    license: 'Crossrefメタデータ（題名・DOI等の書誌情報）。論文本文は含まず、権利は各出版社・著者に帰属します。',
    note: '著者所属にJapanを含む2026年の学術論文メタデータ（題名・DOI・出版年・出版社・掲載誌）を出版日の新しい順に抽出収録。論文本文は含みません。権利は各出版社・著者に帰属します。',
    count: chunk.length,
    items: chunk,
  };
  writeFileSync(new URL(`../public/data/papers-${idx + 5}.json`, import.meta.url), JSON.stringify(out));
  console.log(`papers-${idx + 5}.json`, chunk.length);
}
