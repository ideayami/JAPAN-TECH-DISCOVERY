import './style.css';

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) throw new Error('#app が見つかりません');

const PREFECTURES = ['北海道','青森県','岩手県','宮城県','秋田県','山形県','福島県','茨城県','栃木県','群馬県','埼玉県','千葉県','東京都','神奈川県','新潟県','富山県','石川県','福井県','山梨県','長野県','岐阜県','静岡県','愛知県','三重県','滋賀県','京都府','大阪府','兵庫県','奈良県','和歌山県','鳥取県','島根県','岡山県','広島県','山口県','徳島県','香川県','愛媛県','高知県','福岡県','佐賀県','長崎県','熊本県','大分県','宮崎県','鹿児島県','沖縄県'];
const FIELDS = ['AI・機械学習','ロボット・自動化','半導体・電子部品','量子技術','バイオテクノロジー','医療・ヘルスケア技術','宇宙・航空','エネルギー','蓄電池・水素','素材・化学','環境・リサイクル','農業・食品','建設・インフラ','モビリティ・自動運転','通信・ネットワーク','サイバーセキュリティ','防災・安全','ソフトウェア・オープンソース','その他の先端技術'];

const SOURCES = [
  { name: 'J-STAGE', url: 'https://www.jstage.jst.go.jp/', note: '科学技術情報発信・流通総合システム' },
  { name: 'CiNii Research', url: 'https://cir.nii.ac.jp/', note: '論文・研究データ検索' },
  { name: 'J-PlatPat', url: 'https://www.j-platpat.inpit.go.jp/', note: '特許情報プラットフォーム' },
  { name: 'KAKEN', url: 'https://kaken.nii.ac.jp/', note: '科学研究費助成事業データベース' },
];

interface Bookmark { title: string; field: string; note: string }

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = ''): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

app.innerHTML = `
  <header class="site-header">
    <div class="site-header-inner">
      <a class="site-logo" href="#/">JAPAN TECH DISCOVERY</a>
      <nav class="site-nav" aria-label="メインナビゲーション">
        <a href="#/">トップ</a>
        <a href="#/search">全国技術検索</a>
        <a href="#/fields">技術分野</a>
        <a href="#/papers">論文・特許</a>
        <a href="#/bookmarks">ブックマーク</a>
        <a href="#/regions">地域別</a>
        <a href="#/data">実データ</a>
        <a href="#/sources">データソース</a>
        <a href="#/about">運用方針</a>
      </nav>
    </div>
  </header>
  <main id="page-root" class="site-main"></main>
  <footer class="site-footer">
    <p>JAPAN TECH DISCOVERY — 全国技術・研究・イノベーション情報ネットワーク</p>
    <p>開発・運用は完全無料です。出典・公開日・更新日を明示し、原文の無断転載はしません。</p>
  </footer>`;
const rootElement = app.querySelector<HTMLElement>('#page-root');
if (!rootElement) throw new Error('#page-root が見つかりません');
const root: HTMLElement = rootElement;

function notice(): HTMLElement {
  return el('p', 'lead', '公開情報と利用許諾を得た情報を中心に扱います。AI生成の要約と公式原文を区別し、存在しない論文・特許・研究者を生成しません。');
}

function loadBookmarks(): Bookmark[] {
  try {
    const parsed = JSON.parse(localStorage.getItem('japan-tech-discovery:bookmarks') ?? '[]') as Bookmark[];
    return Array.isArray(parsed) ? parsed : [];
  } catch { return []; }
}

function sourceCards(): HTMLElement {
  const grid = el('div', 'card-grid');
  for (const source of SOURCES) {
    const card = el('article', 'card');
    const link = el('a', 'button secondary', '公式ページを開く');
    link.href = source.url; link.target = '_blank'; link.rel = 'noopener noreferrer';
    card.append(el('h3', '', source.name), el('p', '', source.note), el('p', 'meta', '取得状況：公式ページへのリンク（自動取得は利用条件確認後に段階実装）'), link);
    grid.append(card);
  }
  return grid;
}

function renderHome(): void {
  const page = el('section', '');
  page.append(el('h1', '', '日本全国の技術・研究・特許・論文'), notice());
  const grid = el('div', 'card-grid');
  const cards: Array<[string, string, string]> = [
    ['全国技術検索', '技術分野・キーワードで検索', '#/search'],
    ['技術分野一覧', '19の技術分野', '#/fields'],
    ['論文・特許検索', '公式情報へのリンク', '#/papers'],
    ['ブックマーク', '気になる技術を保存（このブラウザ内）', '#/bookmarks'],
    ['地域別技術情報', '47都道府県の研究情報', '#/regions'],
    ['データソース', '公的情報源と利用条件', '#/sources'],
  ];
  for (const [title, text, href] of cards) {
    const card = el('article', 'card');
    const link = el('a', 'button secondary', '開く');
    link.href = href;
    card.append(el('h3', '', title), el('p', '', text), link);
    grid.append(card);
  }
  page.append(grid);
  root.replaceChildren(page);
}

function renderSearch(): void {
  const page = el('section', '');
  page.append(el('h1', '', '全国技術検索'), notice(),
    el('p', '', '公的データの自動取得は利用条件確認後に段階実装します。現在は技術分野と公式情報へのリンクから探せます。'));
  const search = el('input', 'input');
  search.placeholder = '技術分野・キーワードで検索';
  search.setAttribute('aria-label', '技術分野・キーワードで検索');
  const list = el('div', 'card-grid');
  const draw = () => {
    list.replaceChildren();
    const q = search.value.trim();
    for (const field of FIELDS.filter((f) => !q || f.includes(q))) {
      const card = el('article', 'card');
      card.append(el('h3', '', field), el('p', '', '技術・研究情報：未取得（公式ページで確認）'), el('p', 'meta', '出典・公開日・更新日は公式情報で確認してください。'));
      list.append(card);
    }
    if (!list.children.length) list.append(el('p', '', '該当する技術分野がありません。'));
  };
  search.addEventListener('input', draw);
  draw();
  page.append(search, list, sourceCards());
  root.replaceChildren(page);
}

function renderFields(): void {
  const page = el('section', '');
  page.append(el('h1', '', '技術分野一覧'), notice());
  const grid = el('div', 'card-grid');
  for (const field of FIELDS) {
    const card = el('article', 'card');
    card.append(el('h3', '', field), el('p', '', '研究プロジェクト・論文・特許情報は公式情報で確認してください。'));
    grid.append(card);
  }
  page.append(grid);
  root.replaceChildren(page);
}

function renderPapers(): void {
  const page = el('section', '');
  page.append(el('h1', '', '論文・特許・研究プロジェクト検索'), notice(),
    el('p', '', '原文の閲覧は出版社・公開リポジトリなどの正規リンクへ誘導します。利用許諾のない本文や図表を転載しません。特許の有効性・権利範囲・侵害可能性について法的判断を確定しません。'),
    sourceCards());
  root.replaceChildren(page);
}

function renderBookmarks(): void {
  const page = el('section', '');
  page.append(el('h1', '', 'ブックマーク・調査メモ'), notice(),
    el('p', '', 'ブックマークはこのブラウザ内にのみ保存されます。未公開研究や企業秘密は登録しないでください。'));
  const key = 'japan-tech-discovery:bookmarks';
  let items = loadBookmarks();
  const card = el('div', 'card');
  const draw = () => {
    card.replaceChildren();
    if (!items.length) card.append(el('p', '', 'ブックマークはまだありません。'));
    for (const item of items) {
      const row = el('div', 'row task-row');
      const del = el('button', 'button secondary', '削除');
      del.type = 'button';
      del.addEventListener('click', () => {
        if (!window.confirm(`「${item.title}」を削除しますか？`)) return;
        items = items.filter((x) => x !== item);
        localStorage.setItem(key, JSON.stringify(items));
        draw();
      });
      row.append(el('span', '', `${item.title}／分野：${item.field}／メモ：${item.note || '未入力'}`), del);
      card.append(row);
    }
  };
  draw();
  const form = el('form', 'form');
  const title = el('input', 'input'); title.required = true; title.placeholder = '技術・論文・特許のタイトル';
  const field = el('select', 'input');
  for (const f of FIELDS) { const opt = el('option', '', f); opt.value = f; field.append(opt); }
  const note = el('input', 'input'); note.placeholder = 'メモ・出典URL';
  const add = el('button', 'button', '保存する'); add.type = 'submit';
  form.append(title, field, note, add);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    items.unshift({ title: title.value.trim(), field: field.value, note: note.value.trim() });
    localStorage.setItem(key, JSON.stringify(items));
    draw();
    form.reset();
  });
  page.append(card, form);
  root.replaceChildren(page);
}

function renderRegions(): void {
  const page = el('section', '');
  page.append(el('h1', '', '地域別技術・研究情報'), notice(),
    el('p', '', '住所や位置情報が公開されていない施設については、推測でピンを配置しません。'));
  const search = el('input', 'input');
  search.placeholder = '都道府県名で検索';
  search.setAttribute('aria-label', '都道府県名で検索');
  const list = el('div', 'card-grid');
  const draw = () => {
    list.replaceChildren();
    for (const pref of PREFECTURES.filter((p) => p.includes(search.value.trim()))) {
      const card = el('article', 'card');
      card.append(el('h3', '', pref), el('p', '', '研究機関・技術情報：未取得（公式ページで確認）'));
      list.append(card);
    }
    if (!list.children.length) list.append(el('p', '', '該当する都道府県がありません。'));
  };
  search.addEventListener('input', draw);
  draw();
  page.append(search, list);
  root.replaceChildren(page);
}

function renderSources(): void {
  const page = el('section', '');
  page.append(el('h1', '', 'データソース・更新状況'), notice(),
    el('p', '', 'J-STAGE、CiNii Research、国立情報学研究所、機関リポジトリ、Crossref、OpenAlex、J-PlatPat、INPIT、KAKEN、日本学術振興会、JST、NEDO、AMED、e-Stat、data.go.jp、gBizINFOを優先して調査します。利用条件を確認できないデータソースは自動収集対象にしません。無断スクレイピングは前提にしません。'),
    sourceCards());
  root.replaceChildren(page);
}

function renderAbout(): void {
  const page = el('section', '');
  page.append(el('h1', '', '運用方針'),
    el('p', 'lead', '開発・運用は完全無料です。有料API・従量課金・自動アップグレード・自動チャージ・クレジットカード登録が必要な構成は採用しません。無料枠を超えた場合は処理を停止・制限します。'),
    el('p', '', 'AIは検索・分類・要約・分析の補助に限定します。技術の新規性・実用化・安全性・性能を保証せず、統計的に裏付けられない将来予測を確定的に表示しません。'),
    el('p', '', '未公開研究や企業秘密を初期設定で収集・公開しません。論文・特許などの原文を無断転載しません。'));
  root.replaceChildren(page);
}

// ---- 実データ（統計ダッシュボード e-Stat） ----
interface StatsIndicator { code: string; name: string; unit: string; stat: string; years: number[]; rows: Array<Array<number | null>> }
interface StatsData { source: string; sourceUrl: string; fetchedAt: string; license: string; note: string; prefectures: string[]; indicators: StatsIndicator[] }

async function renderData(): Promise<void> {
  const page = el('section', '');
  page.append(el('h1', '', '実データ（公式統計）'), el('p', 'lead', '公式統計の実データを都道府県別・年次で表示します。値がない年・地域は「データなし」と表示し、0とは扱いません。'));
  const status = el('p', '', 'データを読み込んでいます…');
  page.append(status);
  root.replaceChildren(page);
  let data: StatsData;
  try {
    const res = await fetch('data/stats.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    data = (await res.json()) as StatsData;
  } catch {
    status.textContent = 'データの読み込みに失敗しました（未取得）。時間をおいて再読み込みしてください。';
    return;
  }
  const total = data.indicators.reduce((sum, ind) => sum + ind.rows.flat().filter((v) => v !== null).length, 0);
  status.textContent = `出典：${data.source}（${data.sourceUrl}）／取得日：${data.fetchedAt}／利用条件：${data.license}／収録：${data.indicators.length}指標・${total.toLocaleString()}件。${data.note}`;
  const indSelect = el('select', 'input');
  indSelect.setAttribute('aria-label', '指標を選択');
  data.indicators.forEach((ind, i) => {
    const opt = el('option', '', `${ind.name}（${ind.unit}）`);
    opt.value = String(i);
    indSelect.append(opt);
  });
  const prefSelect = el('select', 'input');
  prefSelect.setAttribute('aria-label', '都道府県を選択');
  data.prefectures.forEach((pref, i) => {
    const opt = el('option', '', pref);
    opt.value = String(i);
    prefSelect.append(opt);
  });
  const search = el('input', 'input');
  search.placeholder = '都道府県名で絞り込み';
  search.setAttribute('aria-label', '都道府県名で絞り込み');
  const controls = el('div', 'row');
  controls.append(indSelect, prefSelect, search);
  const meta = el('p', 'meta');
  const latestWrap = el('div', 'table-wrap');
  const seriesWrap = el('div', 'table-wrap');
  page.append(controls, meta, el('h2', '', '最新値（都道府県別）'), latestWrap, el('h2', '', '推移（選択した都道府県）'), seriesWrap);
  const fmt = (v: number | null): string => (v === null ? 'データなし' : v.toLocaleString());
  const draw = (): void => {
    const ind = data.indicators[Number(indSelect.value)] ?? data.indicators[0]!;
    meta.textContent = `指標：${ind.name}／単位：${ind.unit}／出典統計：${ind.stat}／系列コード：${ind.code}／対象期間：${ind.years[0] ?? '未確認'}〜${ind.years[ind.years.length - 1] ?? '未確認'}年`;
    const q = search.value.trim();
    const latest = data.prefectures.map((pref, i) => {
      let value: number | null = null;
      let year: number | null = null;
      (ind.rows[i] ?? []).forEach((v, j) => { if (v !== null) { value = v; year = ind.years[j] ?? null; } });
      return { pref, value, year };
    }).filter((r) => !q || r.pref.includes(q))
      .sort((a, b) => (b.value ?? -Infinity) - (a.value ?? -Infinity));
    const table = el('table', 'data-table');
    const head = el('tr', '');
    ['都道府県', `最新値（${ind.unit}）`, '対象年'].forEach((h) => head.append(el('th', '', h)));
    table.append(head);
    for (const r of latest) {
      const tr = el('tr', '');
      tr.append(el('td', '', r.pref), el('td', '', fmt(r.value)), el('td', '', r.year === null ? 'データなし' : `${r.year}年`));
      table.append(tr);
    }
    latestWrap.replaceChildren(table);
    const pi = Number(prefSelect.value);
    const stable = el('table', 'data-table');
    const shead = el('tr', '');
    shead.append(el('th', '', '年'), el('th', '', `${data.prefectures[pi]}（${ind.unit}）`));
    stable.append(shead);
    ind.years.forEach((year, j) => {
      const tr = el('tr', '');
      tr.append(el('td', '', `${year}年`), el('td', '', fmt(ind.rows[pi]?.[j] ?? null)));
      stable.append(tr);
    });
    seriesWrap.replaceChildren(stable);
  };
  indSelect.addEventListener('change', draw);
  prefSelect.addEventListener('change', draw);
  search.addEventListener('input', draw);
  draw();
  void renderPapersData(page);
}

// ---- 実データ（Crossref 論文メタデータ） ----
async function renderPapersData(page: HTMLElement): Promise<void> {
  page.append(el('h2', '', '学術論文メタデータ（Crossref）'));
  const status = el('p', '', '論文データを読み込んでいます…');
  page.append(status);
  try {
    const parts = await Promise.all(['data/papers-1.json', 'data/papers-2.json'].map(async (u) => {
      const res = await fetch(u);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json() as Promise<{ source: string; fetchedAt: string; note: string; items: Array<[string, string, number | null, string, string]> }>;
    }));
    const items = parts.flatMap((p) => p.items);
    status.textContent = `出典：${parts[0]!.source}／取得日：${parts[0]!.fetchedAt}／収録：${items.length.toLocaleString()}件。${parts[0]!.note}`;
    const search = el('input', 'input');
    search.placeholder = '論文題名・出版社・掲載誌で検索';
    search.setAttribute('aria-label', '論文を検索');
    const list = el('div', 'card-grid');
    const count = el('p', 'meta');
    page.append(search, count, list);
    const draw = (): void => {
      const q = search.value.trim().toLowerCase();
      const matched = items.filter((it) => !q || it.join(' ').toLowerCase().includes(q));
      count.textContent = `該当 ${matched.length.toLocaleString()}件（先頭100件を表示）`;
      list.replaceChildren();
      for (const [title, doi, year, publisher, journal] of matched.slice(0, 100)) {
        const card = el('article', 'card');
        const link = el('a', 'button secondary', 'DOIで開く');
        link.href = `https://doi.org/${doi}`;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        card.append(el('h3', '', title), el('p', 'meta', `${year ?? '年未確認'}年／${publisher || '出版社未確認'}／${journal || '掲載誌未確認'}／DOI: ${doi}`), link);
        list.append(card);
      }
      if (!matched.length) list.append(el('p', '', '該当する論文がありません。'));
    };
    search.addEventListener('input', draw);
    draw();
  } catch {
    status.textContent = '論文データの読み込みに失敗しました（未取得）。';
  }
}

function route(): void {
  const hash = location.hash;
  if (hash.startsWith('#/search')) renderSearch();
  else if (hash.startsWith('#/fields')) renderFields();
  else if (hash.startsWith('#/papers')) renderPapers();
  else if (hash.startsWith('#/bookmarks')) renderBookmarks();
  else if (hash.startsWith('#/regions')) renderRegions();
  else if (hash.startsWith('#/data')) void renderData();
  else if (hash.startsWith('#/sources')) renderSources();
  else if (hash.startsWith('#/about')) renderAbout();
  else renderHome();
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', route);
route();
