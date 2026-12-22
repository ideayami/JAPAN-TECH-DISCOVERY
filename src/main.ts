import './style.css';

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) throw new Error('#app が見つかりません');

const PREFECTURES = ['北海道','青森県','岩手県','宮城県','秋田県','山形県','福島県','茨城県','栃木県','群馬県','埼玉県','千葉県','東京都','神奈川県','新潟県','富山県','石川県','福井県','山梨県','長野県','岐阜県','静岡県','愛知県','三重県','滋賀県','京都府','大阪府','兵庫県','奈良県','和歌山県','鳥取県','島根県','岡山県','広島県','山口県','徳島県','香川県','愛媛県','高知県','福岡県','佐賀県','長崎県','熊本県','大分県','宮崎県','鹿児島県','沖縄県'];
const FIELDS = ['AI・機械学習','ロボット・自動化','半導体・電子部品','量子技術','バイオテクノロジー','医療・ヘルスケア技術','宇宙・航空','エネルギー','蓄電池・水素','素材・化学','環境・リサイクル','農業・食品','建設・インフラ','モビリティ・自動運転','通信・ネットワーク','サイバーセキュリティ','防災・安全','ソフトウェア・オープンソース','その他の先端技術'];

const PAPER_PARTS = [1, 2, 3, 4, 5, 6, 7, 8];
const SOURCES = [
  { name: 'J-STAGE', url: 'https://www.jstage.jst.go.jp/', note: '科学技術情報発信・流通総合システム' },
  { name: 'CiNii Research', url: 'https://cir.nii.ac.jp/', note: '論文・研究データ検索' },
  { name: 'J-PlatPat', url: 'https://www.j-platpat.inpit.go.jp/', note: '特許情報プラットフォーム' },
  { name: 'KAKEN', url: 'https://kaken.nii.ac.jp/', note: '科学研究費助成事業データベース' },
];

// 論文題名・掲載誌のキーワード一致による補助分類（公式分類ではない）。
// 一致しない論文は「未分類」とし、推測で分野を割り当てない。
const FIELD_KEYWORDS: Array<[string, string[]]> = [
  ['量子技術', ['quantum']],
  ['蓄電池・水素', ['battery', 'batteries', 'lithium', 'hydrogen', 'fuel cell', 'electrolys']],
  ['半導体・電子部品', ['semiconductor', 'transistor', 'integrated circuit', 'cmos', 'gallium nitride', 'silicon carbide']],
  ['AI・機械学習', ['artificial intelligence', 'machine learning', 'deep learning', 'neural network', 'large language', 'generative ai', 'chatbot', 'natural language']],
  ['ロボット・自動化', ['robot', 'automation']],
  ['宇宙・航空', ['satellite', 'spacecraft', 'rocket', 'aerospace', 'aviation', 'aircraft']],
  ['モビリティ・自動運転', ['autonomous driving', 'electric vehicle', 'vehicle', 'transportation', 'traffic', 'mobility']],
  ['サイバーセキュリティ', ['cybersecurity', 'cyber', 'encryption', 'malware', 'vulnerabilit']],
  ['通信・ネットワーク', ['wireless', '5g', '6g', 'antenna', 'optical fiber', 'optical fibre', 'communication network']],
  ['防災・安全', ['earthquake', 'disaster', 'tsunami', 'flood', 'seismic', 'typhoon', 'landslide']],
  ['バイオテクノロジー', ['genome', 'genomic', 'crispr', 'gene editing', 'biotechnolog']],
  ['医療・ヘルスケア技術', ['patient', 'clinical', 'cancer', 'disease', 'therapy', 'diagnosis', 'hospital', 'surgery', 'medical', 'vaccine', 'tumor', 'tumour', 'syndrome', 'infection', 'diabetes', 'cardiovascular', 'health']],
  ['エネルギー', ['solar', 'wind power', 'renewable', 'photovoltaic', 'power grid', 'energy']],
  ['環境・リサイクル', ['climate', 'carbon', 'emission', 'recycling', 'waste', 'environmental', 'pollution']],
  ['農業・食品', ['agriculture', 'crop', 'rice', 'food', 'soil', 'farming', 'aquaculture']],
  ['建設・インフラ', ['construction', 'infrastructure', 'bridge', 'concrete', 'tunnel']],
  ['素材・化学', ['material', 'polymer', 'catalyst', 'alloy', 'ceramic', 'graphene', 'nanomaterial', 'crystal', 'chemical']],
  ['ソフトウェア・オープンソース', ['software', 'open source', 'programming']],
];

function classifyPaper(title: string, journal: string): string {
  const text = `${title} ${journal}`.toLowerCase();
  for (const [field, keywords] of FIELD_KEYWORDS) {
    if (keywords.some((k) => text.includes(k))) return field;
  }
  return '未分類（キーワード不一致）';
}

interface FieldInfo { overview: string; confirmed: string; source: string; url: string }
const FIELD_INFO: Record<string, FieldInfo> = {
  'AI・機械学習': { overview: '生成AI・機械学習モデルの開発、安全性評価、社会実装を扱う分野です。', confirmed: 'AIセーフティ・インスティテュート（AISI）がAIの安全性評価手法の検討・発信を行っています。', source: 'AIセーフティ・インスティテュート（AISI）', url: 'https://aisi.go.jp/' },
  'ロボット・自動化': { overview: '産業用・サービスロボットと生産・物流の自動化技術を扱う分野です。', confirmed: 'NEDOがロボット・AI分野の研究開発プロジェクトを公募・推進しています。', source: 'NEDO（新エネルギー・産業技術総合開発機構）', url: 'https://www.nedo.go.jp/' },
  '半導体・電子部品': { overview: 'ロジック・メモリ・パワー半導体等の設計・製造と電子部品を扱う分野です。', confirmed: '経済産業省が「半導体・デジタル産業戦略」（2021年策定、改訂実施）を公表し、国内生産基盤の確保を進めています。', source: '経済産業省 半導体・デジタル産業戦略検討会議', url: 'https://www.meti.go.jp/policy/mono_info_service/joho/conference/semicon_digital.html' },
  '量子技術': { overview: '量子コンピュータ・量子通信・量子センシング等の研究開発を扱う分野です。', confirmed: '内閣府が量子技術イノベーション戦略に基づく取組を公表しています。', source: '内閣府 量子技術イノベーション戦略', url: 'https://www8.cao.go.jp/cstp/ryoshigijutsu/ryoshigijutsu.html' },
  'バイオテクノロジー': { overview: 'ゲノム編集・バイオものづくり・バイオ医薬等の技術を扱う分野です。', confirmed: '内閣府がバイオ戦略に基づく取組（バイオコミュニティ等）を公表しています。', source: '内閣府 バイオ戦略', url: 'https://www8.cao.go.jp/cstp/bio/index.html' },
  '医療・ヘルスケア技術': { overview: '医薬品・医療機器・再生医療等の研究開発を扱う分野です。', confirmed: 'AMED（日本医療研究開発機構）が医療分野の研究開発を支援・推進しています。', source: 'AMED（日本医療研究開発機構）', url: 'https://www.amed.go.jp/' },
  '宇宙・航空': { overview: 'ロケット・人工衛星・航空機等の開発と宇宙利用を扱う分野です。', confirmed: 'JAXA（宇宙航空研究開発機構）が宇宙・航空分野の研究開発と打上げ運用を行っています。', source: 'JAXA（宇宙航空研究開発機構）', url: 'https://www.jaxa.jp/' },
  'エネルギー': { overview: '再生可能エネルギー・省エネルギー・電力システム等の技術を扱う分野です。', confirmed: '資源エネルギー庁がエネルギー政策と関連技術の取組を公表しています。', source: '資源エネルギー庁', url: 'https://www.enecho.meti.go.jp/' },
  '蓄電池・水素': { overview: 'リチウムイオン電池等の蓄電技術と水素の製造・供給・利用技術を扱う分野です。', confirmed: '政府が「水素基本戦略」（2017年策定、2023年6月改定）を公表し、2030年の水素導入量300万トン等の目標を示しています。', source: '資源エネルギー庁（水素基本戦略）', url: 'https://www.enecho.meti.go.jp/' },
  '素材・化学': { overview: '金属・セラミックス・高分子等の新素材と化学プロセスを扱う分野です。', confirmed: 'NIMS（物質・材料研究機構）が材料科学の研究と材料データ基盤の構築を行っています。', source: 'NIMS（物質・材料研究機構）', url: 'https://www.nims.go.jp/' },
  '環境・リサイクル': { overview: '脱炭素・資源循環・廃棄物処理等の環境技術を扱う分野です。', confirmed: '環境省が脱炭素・資源循環に関する政策と技術の取組を公表しています。', source: '環境省', url: 'https://www.env.go.jp/' },
  '農業・食品': { overview: 'スマート農業・品種改良・食品加工等の技術を扱う分野です。', confirmed: '農研機構（NARO）が農業・食品分野の研究開発を行っています。', source: '農研機構（NARO）', url: 'https://www.naro.go.jp/' },
  '建設・インフラ': { overview: '建設施工の自動化・インフラ点検・維持管理等の技術を扱う分野です。', confirmed: '国土交通省が建設・インフラ分野の政策と技術活用の取組を公表しています。', source: '国土交通省', url: 'https://www.mlit.go.jp/' },
  'モビリティ・自動運転': { overview: '自動運転・電動化・交通システム等の技術を扱う分野です。', confirmed: '国土交通省が自動運転等のモビリティ政策の取組を公表しています。', source: '国土交通省', url: 'https://www.mlit.go.jp/' },
  '通信・ネットワーク': { overview: '5G/Beyond 5G・光通信・ネットワーク基盤等の技術を扱う分野です。', confirmed: 'NICT（情報通信研究機構）がBeyond 5G等の情報通信技術の研究開発を行っています。', source: 'NICT（情報通信研究機構）', url: 'https://www.nict.go.jp/' },
  'サイバーセキュリティ': { overview: '脅威対策・暗号・セキュリティ基盤等の防御技術を扱う分野です。', confirmed: '内閣サイバーセキュリティセンター（NISC）が政府のサイバーセキュリティ政策を公表しています。', source: '内閣サイバーセキュリティセンター（NISC）', url: 'https://www.nisc.go.jp/' },
  '防災・安全': { overview: '地震・気象観測、災害予測・被害軽減等の技術を扱う分野です。', confirmed: '防災科学技術研究所が災害観測・予測研究と情報発信を行っています。', source: '防災科学技術研究所', url: 'https://www.bosai.go.jp/' },
  'ソフトウェア・オープンソース': { overview: 'ソフトウェア開発基盤・オープンソース活用等の技術を扱う分野です。', confirmed: 'IPA（情報処理推進機構）がソフトウェア・オープンソースに関する情報発信と人材育成を行っています。', source: 'IPA（情報処理推進機構）', url: 'https://www.ipa.go.jp/' },
  'その他の先端技術': { overview: '上記に分類されない先端技術・学際領域の研究開発を扱います。', confirmed: 'JST（科学技術振興機構）が戦略的創造研究推進事業等の研究支援を行っています。', source: 'JST（科学技術振興機構）', url: 'https://www.jst.go.jp/' },
};

function fieldCard(field: string): HTMLElement {
  const info = FIELD_INFO[field];
  const card = el('article', 'card');
  card.append(el('h3', '', field));
  if (info) {
    const link = el('a', 'button secondary', '公式ページを開く');
    link.href = info.url; link.target = '_blank'; link.rel = 'noopener noreferrer';
    card.append(
      el('p', '', `概要：${info.overview}`),
      el('p', '', `確認した内容：${info.confirmed}`),
      el('p', 'meta', `出典：${info.source}（${info.url}）／確認日：2026-12-20／確認状態：公式情報で確認`),
      link,
    );
  } else {
    card.append(el('p', '', '概要：未確認（公式情報源を特定できていないため）'));
  }
  return card;
}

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
        <a href="#/dashboard">動向ダッシュボード</a>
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
    card.append(el('h3', '', source.name), el('p', '', source.note), el('p', 'meta', '確認日：2026-12-20／確認状態：公式情報で確認（公式ページへのリンク。自動取得は利用条件確認後に段階実装）'), link);
    grid.append(card);
  }
  return grid;
}

function renderHome(): void {
  const page = el('section', '');
  page.append(el('h1', '', '日本全国の技術・研究・特許・論文'), notice());
  const grid = el('div', 'card-grid');
  const cards: Array<[string, string, string]> = [
    ['全国技術検索', '技術分野・収録論文4,000件・研究機関1,129件を横断検索', '#/search'],
    ['技術分野一覧', '19の技術分野', '#/fields'],
    ['論文・特許検索', '公式情報へのリンク', '#/papers'],
    ['ブックマーク', '気になる技術を保存（このブラウザ内）', '#/bookmarks'],
    ['地域別技術情報', '47都道府県の研究情報', '#/regions'],
    ['動向ダッシュボード', '収録データの集計（研究費・論文・研究機関）', '#/dashboard'],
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

async function renderSearch(): Promise<void> {
  const page = el('section', '');
  page.append(el('h1', '', '全国技術検索（横断検索）'), notice(),
    el('p', '', '1つのキーワードで、19の技術分野・収録論文メタデータ（Crossref、4,000件）・収録研究機関（Wikidata、1,129件）を横断検索します。論文の分野表示は題名・掲載誌のキーワード一致による補助分類で、公式分類ではありません。一致しない論文は「未分類」と表示します。'));
  const search = el('input', 'input');
  search.placeholder = 'キーワードで横断検索（例：quantum、robot、cancer）';
  search.setAttribute('aria-label', 'キーワードで横断検索');
  const preset = new URLSearchParams(location.hash.split('?')[1] ?? '').get('q');
  if (preset) search.value = preset;
  const fieldHead = el('h2', '', '技術分野');
  const list = el('div', 'card-grid');
  const paperHead = el('h2', '', '収録論文（Crossref）');
  const paperStatus = el('p', 'meta', '論文データを読み込んでいます…');
  const paperList = el('div', 'card-grid');
  const instHead = el('h2', '', '収録研究機関（Wikidata）');
  const instStatus = el('p', 'meta', '研究機関データを読み込んでいます…');
  const instList = el('div', 'card-grid');
  page.append(search, fieldHead, list, paperHead, paperStatus, paperList, instHead, instStatus, instList, sourceCards());
  root.replaceChildren(page);
  let papers: Array<[string, string, number | null, string, string]> = [];
  let institutions: Array<[string, string, string, string, string]> = [];
  const draw = (): void => {
    const q = search.value.trim().toLowerCase();
    list.replaceChildren();
    for (const field of FIELDS.filter((f) => !q || f.toLowerCase().includes(q) || (FIELD_INFO[f]?.overview ?? '').includes(search.value.trim()))) {
      list.append(fieldCard(field));
    }
    if (!list.children.length) list.append(el('p', '', '該当する技術分野がありません。'));
    paperList.replaceChildren();
    if (papers.length) {
      const matched = q ? papers.filter((it) => it.join(' ').toLowerCase().includes(q) || classifyPaper(it[0], it[4]) === search.value.trim()) : [];
      paperStatus.textContent = q
        ? `該当 ${matched.length.toLocaleString()}件（収録${papers.length.toLocaleString()}件中、上位20件を表示）／出典：Crossref API／確認状態：収録データからの検索`
        : `キーワードを入力すると収録${papers.length.toLocaleString()}件から検索します。`;
      for (const [title, doi, year, publisher, journal] of matched.slice(0, 20)) {
        const card = el('article', 'card');
        const link = el('a', 'button secondary', 'DOIで開く');
        link.href = `https://doi.org/${doi}`; link.target = '_blank'; link.rel = 'noopener noreferrer';
        const actions = el('div', 'row');
        actions.append(link, bookmarkButton(title, `DOI: ${doi}`));
        card.append(el('h3', '', title),
          el('p', 'meta', `${year ?? '年未確認'}年／${publisher || '出版社未確認'}／${journal || '掲載誌未確認'}／補助分類：${classifyPaper(title, journal)}／DOI: ${doi}`),
          actions);
        paperList.append(card);
      }
      if (q && !matched.length) paperList.append(el('p', '', '該当する収録論文がありません。'));
    }
    instList.replaceChildren();
    if (institutions.length) {
      const matched = q ? institutions.filter((it) => it.join(' ').toLowerCase().includes(q)) : [];
      instStatus.textContent = q
        ? `該当 ${matched.length.toLocaleString()}件（収録${institutions.length.toLocaleString()}件中、上位20件を表示）／出典：Wikidata（CC0）／確認状態：収録データからの検索`
        : `キーワードを入力すると収録${institutions.length.toLocaleString()}件から検索します。`;
      for (const [name, type, hq, inception, website] of matched.slice(0, 20)) {
        const card = el('article', 'card');
        card.append(el('h3', '', name),
          el('p', 'meta', `種別：${type || 'データなし'}／所在地：${hq || 'データなし'}／設立：${inception ? `${inception}年` : 'データなし'}`));
        const actions = el('div', 'row');
        if (website) {
          const link = el('a', 'button secondary', '公式サイトを開く');
          link.href = website; link.target = '_blank'; link.rel = 'noopener noreferrer';
          actions.append(link);
        }
        actions.append(bookmarkButton(name, website || `研究機関／${type}`));
        card.append(actions);
        instList.append(card);
      }
      if (q && !matched.length) instList.append(el('p', '', '該当する収録研究機関がありません。'));
    }
  };
  search.addEventListener('input', draw);
  draw();
  try {
    const [parts, inst] = await Promise.all([
      Promise.all(PAPER_PARTS.map((i) => fetchJson<{ items: Array<[string, string, number | null, string, string]> }>(`data/papers-${i}.json`))),
      fetchJson<{ items: Array<[string, string, string, string, string]> }>('data/institutions.json'),
    ]);
    papers = parts.flatMap((x) => x.items);
    institutions = inst.items;
    draw();
  } catch {
    paperStatus.textContent = '論文・研究機関データの読み込みに失敗しました（未取得）。技術分野の検索は利用できます。';
    instStatus.textContent = '研究機関データの読み込みに失敗しました（未取得）。';
  }
}

function renderFields(): void {
  const page = el('section', '');
  page.append(el('h1', '', '技術分野一覧'), notice());
  const grid = el('div', 'card-grid');
  for (const field of FIELDS) grid.append(fieldCard(field));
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

async function renderRegions(): Promise<void> {
  const page = el('section', '');
  page.append(el('h1', '', '地域別技術・研究情報'), notice(),
    el('p', '', '都道府県ごとの公式統計（技術者数・大学数・大学／大学院生数・情報通信業従業者数）の最新値を表示します。住所や位置情報が公開されていない施設については、推測でピンを配置しません。'));
  const search = el('input', 'input');
  search.placeholder = '都道府県名で検索';
  search.setAttribute('aria-label', '都道府県名で検索');
  const status = el('p', '', '公式統計を読み込んでいます…');
  const list = el('div', 'card-grid');
  page.append(search, status, list);
  root.replaceChildren(page);
  let data: StatsData;
  try {
    const res = await fetch('data/stats.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    data = (await res.json()) as StatsData;
  } catch {
    status.textContent = '公式統計の読み込みに失敗しました。時間をおいて再読み込みしてください。';
    return;
  }
  status.textContent = `出典：${data.source}（${data.sourceUrl}）／取得日：${data.fetchedAt}／利用条件：${data.license}／確認状態：公式情報で確認`;
  const pick = ['技術者', '大学数', '大学・大学院生', '従業者数（民営）（情報通信業）'];
  const draw = (): void => {
    list.replaceChildren();
    const q = search.value.trim();
    data.prefectures.forEach((pref, pi) => {
      if (q && !pref.includes(q)) return;
      const card = el('article', 'card');
      card.append(el('h3', '', pref));
      for (const name of pick) {
        const ind = data.indicators.find((i) => i.name === name);
        if (!ind) continue;
        let value: number | null = null;
        let year: number | null = null;
        (ind.rows[pi] ?? []).forEach((v, j) => { if (v !== null) { value = v; year = ind.years[j] ?? null; } });
        card.append(el('p', '', value === null
          ? `${name}：データなし（公式統計に値が公表されていないため）`
          : `${name}：${(value as number).toLocaleString()}${ind.unit}（${year}年）`));
      }
      card.append(el('p', 'meta', `出典：${data.source}／確認日：2026-12-20／確認状態：公式情報で確認`));
      list.append(card);
    });
    if (!list.children.length) list.append(el('p', '', '該当する都道府県がありません。'));
  };
  search.addEventListener('input', draw);
  draw();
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
  void renderResearchData(page);
  void renderInstitutionsData(page);
  void renderPapersData(page);
}

// ---- 実データ（科学技術研究調査・全国系列） ----
async function renderResearchData(page: HTMLElement): Promise<void> {
  page.append(el('h2', '', '科学技術研究費・研究者数（全国）'));
  const status = el('p', '', '全国系列を読み込んでいます…');
  page.append(status);
  try {
    const res = await fetch('data/research.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as { source: string; sourceUrl: string; fetchedAt: string; license: string; note: string; series: Array<{ code: string; name: string; unit: string; stat: string; points: Array<[number, number]> }> };
    const total = data.series.reduce((s, x) => s + x.points.length, 0);
    status.textContent = `出典：${data.source}（${data.sourceUrl}）／取得日：${data.fetchedAt}／利用条件：${data.license}／収録：${data.series.length}系列・${total.toLocaleString()}件。${data.note}`;
    const grid = el('div', 'card-grid');
    for (const s of data.series) {
      const card = el('article', 'card');
      const latest = s.points[s.points.length - 1];
      const first = s.points[0];
      card.append(el('h3', '', s.name),
        el('p', '', latest ? `最新：${latest[1].toLocaleString()}${s.unit}（${latest[0]}年度）` : 'データなし'),
        el('p', 'meta', `出典統計：${s.stat}／系列コード：${s.code}／対象：${first?.[0] ?? 'データなし'}〜${latest?.[0] ?? 'データなし'}年度・${s.points.length}件／確認状態：公式情報で確認`));
      const table = el('table', 'data-table');
      const head = el('tr', '');
      head.append(el('th', '', '年度'), el('th', '', `値（${s.unit}）`));
      table.append(head);
      for (const [year, value] of s.points.slice(-10)) {
        const tr = el('tr', '');
        tr.append(el('td', '', `${year}年度`), el('td', '', value.toLocaleString()));
        table.append(tr);
      }
      const wrap = el('div', 'table-wrap');
      wrap.append(table);
      card.append(wrap);
      grid.append(card);
    }
    page.append(grid);
  } catch {
    status.textContent = '全国系列の読み込みに失敗しました（未取得）。';
  }
}


// ---- 共通: ブックマーク保存・CSV・集計 ----
function saveBookmark(title: string, note: string, button: HTMLButtonElement): void {
  const key = 'japan-tech-discovery:bookmarks';
  const items = loadBookmarks();
  if (items.some((x) => x.title === title)) { button.textContent = '保存済み'; return; }
  items.unshift({ title, field: 'その他の先端技術', note });
  localStorage.setItem(key, JSON.stringify(items));
  button.textContent = '保存しました';
}

function bookmarkButton(title: string, note: string): HTMLButtonElement {
  const button = el('button', 'button secondary', 'ブックマークに保存');
  button.type = 'button';
  button.addEventListener('click', () => saveBookmark(title, note, button));
  return button;
}

function downloadCsv(filename: string, header: string[], rows: string[][]): void {
  const esc = (v: string): string => `"${v.replace(/"/g, '""')}"`;
  const csv = '﻿' + [header, ...rows].map((r) => r.map(esc).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const a = el('a', '');
  a.href = url; a.download = filename;
  document.body.append(a); a.click(); a.remove();
  URL.revokeObjectURL(url);
}

function topCounts(values: string[], limit: number): Array<[string, number]> {
  const counts = new Map<string, number>();
  for (const v of values) { if (v) counts.set(v, (counts.get(v) ?? 0) + 1); }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, limit);
}

function barList(title: string, entries: Array<[string, number]>, unit: string): HTMLElement {
  const card = el('article', 'card');
  card.append(el('h3', '', title));
  const max = entries[0]?.[1] ?? 0;
  for (const [label, value] of entries) {
    const row = el('div', 'bar-row');
    const bar = el('div', 'bar');
    bar.style.width = max ? `${Math.max(2, Math.round((value / max) * 100))}%` : '0%';
    const track = el('div', 'bar-track');
    track.append(bar);
    row.append(el('span', 'bar-label', label), track, el('span', 'bar-value', `${value.toLocaleString()}${unit}`));
    card.append(row);
  }
  if (!entries.length) card.append(el('p', '', 'データなし'));
  return card;
}

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json() as Promise<T>;
}

// ---- 動向ダッシュボード（収録済み実データの集計のみ） ----
async function renderDashboard(): Promise<void> {
  const page = el('section', '');
  page.append(el('h1', '', '技術動向ダッシュボード'),
    el('p', 'lead', '収録済みの実データ（公式統計・Crossref論文メタデータ・Wikidata研究機関）を集計して表示します。集計は本サイト収録分の範囲であり、日本全体の総数ではありません。予測や新規性・性能の保証は行いません。'));
  const status = el('p', '', 'データを読み込んでいます…');
  page.append(status);
  root.replaceChildren(page);
  try {
    const [research, institutions, paperParts, stats] = await Promise.all([
      fetchJson<{ source: string; fetchedAt: string; series: Array<{ name: string; unit: string; points: Array<[number, number]> }> }>('data/research.json'),
      fetchJson<{ source: string; fetchedAt: string; items: Array<[string, string, string, string, string]> }>('data/institutions.json'),
      Promise.all(PAPER_PARTS.map((i) => fetchJson<{ source: string; fetchedAt: string; items: Array<[string, string, number | null, string, string]> }>(`data/papers-${i}.json`))),
      fetchJson<StatsData>('data/stats.json'),
    ]);
    const papers = paperParts.flatMap((x) => x.items);
    status.textContent = `出典：${research.source}／Crossref API／Wikidata（各取得日：${research.fetchedAt}）／集計日：2026-12-23／確認状態：収録データからの算出`;
    const cards = el('div', 'card-grid');
    const stat = (value: string, label: string): HTMLElement => {
      const c = el('article', 'card stat-card');
      c.append(el('p', 'stat-value', value), el('p', 'stat-label', label));
      return c;
    };
    cards.append(
      stat(papers.length.toLocaleString(), '収録論文メタデータ（件）'),
      stat(institutions.items.length.toLocaleString(), '収録研究機関（件）'),
      stat(String(stats.indicators.length), '都道府県別 公式統計指標'),
      stat(String(FIELDS.length), '技術分野'),
    );
    page.append(cards, el('h2', '', '科学技術研究費・研究者数（全国・公式統計）'));
    const researchGrid = el('div', 'card-grid');
    for (const series of research.series) {
      const latest = series.points[series.points.length - 1];
      const prev = series.points[series.points.length - 2];
      const card = el('article', 'card');
      card.append(el('h3', '', series.name));
      if (latest) {
        card.append(el('p', '', `最新：${latest[1].toLocaleString()}${series.unit}（${latest[0]}年度）`));
        if (prev && prev[1] !== 0) {
          const diff = latest[1] - prev[1];
          const pct = (diff / prev[1]) * 100;
          card.append(el('p', 'meta', `前年度比：${diff >= 0 ? '+' : ''}${diff.toLocaleString()}${series.unit}（${pct >= 0 ? '+' : ''}${pct.toFixed(1)}%）※収録値からの算出`));
        }
      } else {
        card.append(el('p', '', 'データなし'));
      }
      researchGrid.append(card);
    }
    page.append(researchGrid, el('h2', '', '収録論文・研究機関の内訳'));
    const grid = el('div', 'card-grid');
    grid.append(
      barList('論文：出版年別（収録分）', topCounts(papers.map((x) => (x[2] === null ? '' : `${x[2]}年`)), 10), '件'),
      barList('論文：出版社別 上位10（収録分）', topCounts(papers.map((x) => x[3]), 10), '件'),
      barList('論文：掲載誌別 上位10（収録分）', topCounts(papers.map((x) => x[4]), 10), '件'),
      barList('研究機関：種別 上位10（収録分）', topCounts(institutions.items.map((x) => x[1]), 10), '件'),
      barList('論文：技術分野別 上位10（補助分類・収録分）', topCounts(papers.map((x) => classifyPaper(x[0], x[4])), 10), '件'),
    );
    page.append(grid, el('h2', '', '技術マップ（分野別・収録論文数）'),
      el('p', 'meta', '19の技術分野すべてについて、補助分類（題名・掲載誌のキーワード一致）による収録論文数を示します。各分野から横断検索へ移動できます。公式分類ではなく、分野の規模や優劣を表すものではありません。'));
    const fieldCounts = new Map(topCounts(papers.map((x) => classifyPaper(x[0], x[4])), 100));
    const mapGrid = el('div', 'card-grid');
    for (const field of FIELDS) {
      const card = el('article', 'card');
      const link = el('a', 'button secondary', 'この分野で横断検索');
      link.href = `#/search?q=${encodeURIComponent(field)}`;
      card.append(el('h3', '', field),
        el('p', '', `収録論文（補助分類）：${(fieldCounts.get(field) ?? 0).toLocaleString()}件`),
        el('p', 'meta', `出典：${FIELD_INFO[field]?.source ?? '未確認'}／確認状態：公式情報で確認（2026-12-20）`),
        link);
      mapGrid.append(card);
    }
    const unclassified = fieldCounts.get('未分類（キーワード不一致）') ?? 0;
    page.append(mapGrid, el('p', 'meta', `未分類（キーワード不一致）：${unclassified.toLocaleString()}件。推測で分野を割り当てていません。`),
      el('p', 'meta', '論文は所属にJapanを含む2024年以降のCrossrefメタデータの抽出収録、研究機関はWikidata登録分のため、分野・機関の網羅性や順位を表すものではありません。技術分野別は題名・掲載誌のキーワード一致による補助分類（公式分類ではなく、一致しない論文は未分類）です。詳細検索は「実データ」ページで行えます。'));
  } catch {
    status.textContent = 'データの読み込みに失敗しました（未取得）。時間をおいて再読み込みしてください。';
  }
}

// ---- 実データ（Wikidata 研究機関） ----
async function renderInstitutionsData(page: HTMLElement): Promise<void> {
  page.append(el('h2', '', '日本の研究機関（Wikidata）'));
  const status = el('p', '', '研究機関データを読み込んでいます…');
  page.append(status);
  try {
    const data = await fetchJson<{ source: string; sourceUrl: string; fetchedAt: string; license: string; note: string; items: Array<[string, string, string, string, string]> }>('data/institutions.json');
    status.textContent = `出典：${data.source}（${data.sourceUrl}）／取得日：${data.fetchedAt}／利用条件：${data.license}／収録：${data.items.length.toLocaleString()}件。${data.note}`;
    const search = el('input', 'input');
    search.placeholder = '機関名・種別・所在地で検索';
    search.setAttribute('aria-label', '研究機関を検索');
    const typeSelect = el('select', 'input');
    typeSelect.setAttribute('aria-label', '種別で絞り込み');
    const allOpt = el('option', '', '種別：すべて'); allOpt.value = '';
    typeSelect.append(allOpt);
    for (const [type, count] of topCounts(data.items.map((x) => x[1]), 100)) {
      const opt = el('option', '', `${type}（${count.toLocaleString()}件）`);
      opt.value = type;
      typeSelect.append(opt);
    }
    const csvButton = el('button', 'button secondary', '絞り込み結果をCSVで保存');
    csvButton.type = 'button';
    const infoSelect = el('select', 'input');
    infoSelect.setAttribute('aria-label', '登録情報で絞り込み');
    for (const [value, label] of [['', '登録情報：すべて'], ['hq', '所在地の登録あり'], ['website', '公式サイトの登録あり'], ['year', '設立年の登録あり']] as const) {
      const opt = el('option', '', label); opt.value = value; infoSelect.append(opt);
    }
    const controls = el('div', 'row');
    controls.append(search, typeSelect, infoSelect, csvButton);
    const count = el('p', 'meta');
    const list = el('div', 'card-grid');
    const pager = el('div', 'row');
    page.append(controls, count, list, pager);
    const PAGE_SIZE = 50;
    let pageNo = 0;
    const matched = (): Array<[string, string, string, string, string]> => {
      const q = search.value.trim().toLowerCase();
      return data.items.filter((it) => (!q || it.join(' ').toLowerCase().includes(q)) && (!typeSelect.value || it[1] === typeSelect.value) && (!infoSelect.value || (infoSelect.value === 'hq' ? it[2] : infoSelect.value === 'website' ? it[4] : it[3])));
    };
    csvButton.addEventListener('click', () => {
      downloadCsv('japan-tech-institutions.csv', ['機関名', '種別', '所在地', '設立年', '公式サイト', '出典', '取得日'],
        matched().map((it) => [...it, data.source, data.fetchedAt]));
    });
    const draw = (): void => {
      const rows = matched();
      const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
      pageNo = Math.min(pageNo, pages - 1);
      count.textContent = `該当 ${rows.length.toLocaleString()}件（${pageNo + 1} / ${pages}ページ）`;
      list.replaceChildren();
      for (const [name, type, hq, inception, website] of rows.slice(pageNo * PAGE_SIZE, (pageNo + 1) * PAGE_SIZE)) {
        const card = el('article', 'card');
        card.append(el('h3', '', name),
          el('p', 'meta', `種別：${type || 'データなし'}／所在地：${hq || 'データなし'}／設立：${inception ? `${inception}年` : 'データなし'}`));
        const actions = el('div', 'row');
        if (website) {
          const link = el('a', 'button secondary', '公式サイトを開く');
          link.href = website;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          actions.append(link);
        }
        actions.append(bookmarkButton(name, website || `研究機関／${type}`));
        card.append(actions);
        list.append(card);
      }
      if (!rows.length) list.append(el('p', '', '該当する研究機関がありません。'));
      pager.replaceChildren();
      const prev = el('button', 'button secondary', '前へ'); prev.type = 'button'; prev.disabled = pageNo === 0;
      prev.addEventListener('click', () => { pageNo -= 1; draw(); });
      const next = el('button', 'button secondary', '次へ'); next.type = 'button'; next.disabled = pageNo >= pages - 1;
      next.addEventListener('click', () => { pageNo += 1; draw(); });
      pager.append(prev, el('span', 'meta', `${pageNo + 1} / ${pages}ページ`), next);
    };
    search.addEventListener('input', () => { pageNo = 0; draw(); });
    typeSelect.addEventListener('change', () => { pageNo = 0; draw(); });
    infoSelect.addEventListener('change', () => { pageNo = 0; draw(); });
    draw();
  } catch {
    status.textContent = '研究機関データの読み込みに失敗しました（未取得）。';
  }
}

// ---- 実データ（Crossref 論文メタデータ） ----
async function renderPapersData(page: HTMLElement): Promise<void> {
  page.append(el('h2', '', '学術論文メタデータ（Crossref）'));
  const status = el('p', '', '論文データを読み込んでいます…');
  page.append(status);
  try {
    const parts = await Promise.all(PAPER_PARTS.map((i) =>
      fetchJson<{ source: string; fetchedAt: string; note: string; items: Array<[string, string, number | null, string, string]> }>(`data/papers-${i}.json`)));
    const items = parts.flatMap((p) => p.items);
    const latestFetched = parts.map((p) => p.fetchedAt).sort().at(-1);
    status.textContent = `出典：${parts[0]!.source}／最新取得日：${latestFetched}／収録：${items.length.toLocaleString()}件（2024年以降、2026年分は2026-12-23追加取得）。分野は題名・掲載誌のキーワード一致による補助分類で、公式分類ではありません。論文本文は含みません。権利は各出版社・著者に帰属します。`;
    const search = el('input', 'input');
    search.placeholder = '論文題名・出版社・掲載誌で検索';
    search.setAttribute('aria-label', '論文を検索');
    const yearSelect = el('select', 'input');
    yearSelect.setAttribute('aria-label', '出版年で絞り込み');
    const allYear = el('option', '', '出版年：すべて'); allYear.value = '';
    yearSelect.append(allYear);
    for (const [year, count] of topCounts(items.map((x) => (x[2] === null ? '' : String(x[2]))), 50).sort((a, b) => Number(b[0]) - Number(a[0]))) {
      const opt = el('option', '', `${year}年（${count.toLocaleString()}件）`);
      opt.value = year;
      yearSelect.append(opt);
    }
    const publisherSelect = el('select', 'input');
    publisherSelect.setAttribute('aria-label', '出版社で絞り込み');
    const allPublisher = el('option', '', '出版社：すべて'); allPublisher.value = '';
    publisherSelect.append(allPublisher);
    for (const [publisher, count] of topCounts(items.map((x) => x[3]), 30)) {
      const opt = el('option', '', `${publisher}（${count.toLocaleString()}件）`);
      opt.value = publisher;
      publisherSelect.append(opt);
    }
    const fieldSelect = el('select', 'input');
    fieldSelect.setAttribute('aria-label', '技術分野（補助分類）で絞り込み');
    const allField = el('option', '', '技術分野（補助分類）：すべて'); allField.value = '';
    fieldSelect.append(allField);
    for (const [field, count] of topCounts(items.map((x) => classifyPaper(x[0], x[4])), 30)) {
      const opt = el('option', '', `${field}（${count.toLocaleString()}件）`);
      opt.value = field;
      fieldSelect.append(opt);
    }
    const sortSelect = el('select', 'input');
    sortSelect.setAttribute('aria-label', '並び順');
    for (const [value, label] of [['new', '新しい順'], ['old', '古い順'], ['title', '題名順']] as const) {
      const opt = el('option', '', label); opt.value = value; sortSelect.append(opt);
    }
    const csvButton = el('button', 'button secondary', '絞り込み結果をCSVで保存');
    csvButton.type = 'button';
    const controls = el('div', 'row');
    controls.append(search, yearSelect, publisherSelect, fieldSelect, sortSelect, csvButton);
    const list = el('div', 'card-grid');
    const count = el('p', 'meta');
    const pager = el('div', 'row');
    page.append(controls, count, list, pager);
    const PAGE_SIZE = 50;
    let pageNo = 0;
    const matched = (): Array<[string, string, number | null, string, string]> => {
      const q = search.value.trim().toLowerCase();
      const rows = items.filter((it) => (!q || it.join(' ').toLowerCase().includes(q)) && (!yearSelect.value || String(it[2]) === yearSelect.value) && (!publisherSelect.value || it[3] === publisherSelect.value) && (!fieldSelect.value || classifyPaper(it[0], it[4]) === fieldSelect.value));
      if (sortSelect.value === 'old') rows.sort((a, b) => (a[2] ?? 0) - (b[2] ?? 0));
      else if (sortSelect.value === 'title') rows.sort((a, b) => a[0].localeCompare(b[0]));
      else rows.sort((a, b) => (b[2] ?? 0) - (a[2] ?? 0));
      return rows;
    };
    csvButton.addEventListener('click', () => {
      downloadCsv('japan-tech-papers.csv', ['論文題名', 'DOI', '出版年', '出版社', '掲載誌', '技術分野（補助分類）', '出典', '取得日'],
        matched().map((it) => [it[0], it[1], it[2] === null ? '' : String(it[2]), it[3], it[4], classifyPaper(it[0], it[4]), parts[0]!.source, latestFetched ?? '']));
    });
    const draw = (): void => {
      const rows = matched();
      const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
      pageNo = Math.min(pageNo, pages - 1);
      count.textContent = `該当 ${rows.length.toLocaleString()}件（${pageNo + 1} / ${pages}ページ）`;
      list.replaceChildren();
      for (const [title, doi, year, publisher, journal] of rows.slice(pageNo * PAGE_SIZE, (pageNo + 1) * PAGE_SIZE)) {
        const card = el('article', 'card');
        const link = el('a', 'button secondary', 'DOIで開く');
        link.href = `https://doi.org/${doi}`;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        const actions = el('div', 'row');
        actions.append(link, bookmarkButton(title, `DOI: ${doi}`));
        card.append(el('h3', '', title), el('p', 'meta', `${year ?? '年未確認'}年／${publisher || '出版社未確認'}／${journal || '掲載誌未確認'}／補助分類：${classifyPaper(title, journal)}／DOI: ${doi}`), actions);
        list.append(card);
      }
      if (!rows.length) list.append(el('p', '', '該当する論文がありません。'));
      pager.replaceChildren();
      const prev = el('button', 'button secondary', '前へ'); prev.type = 'button'; prev.disabled = pageNo === 0;
      prev.addEventListener('click', () => { pageNo -= 1; draw(); });
      const next = el('button', 'button secondary', '次へ'); next.type = 'button'; next.disabled = pageNo >= pages - 1;
      next.addEventListener('click', () => { pageNo += 1; draw(); });
      pager.append(prev, el('span', 'meta', `${pageNo + 1} / ${pages}ページ`), next);
    };
    search.addEventListener('input', () => { pageNo = 0; draw(); });
    yearSelect.addEventListener('change', () => { pageNo = 0; draw(); });
    publisherSelect.addEventListener('change', () => { pageNo = 0; draw(); });
    fieldSelect.addEventListener('change', () => { pageNo = 0; draw(); });
    sortSelect.addEventListener('change', () => { pageNo = 0; draw(); });
    draw();
  } catch {
    status.textContent = '論文データの読み込みに失敗しました（未取得）。';
  }
}

function route(): void {
  const hash = location.hash;
  if (hash.startsWith('#/search')) void renderSearch();
  else if (hash.startsWith('#/fields')) renderFields();
  else if (hash.startsWith('#/papers')) renderPapers();
  else if (hash.startsWith('#/bookmarks')) renderBookmarks();
  else if (hash.startsWith('#/regions')) void renderRegions();
  else if (hash.startsWith('#/dashboard')) void renderDashboard();
  else if (hash.startsWith('#/data')) void renderData();
  else if (hash.startsWith('#/sources')) renderSources();
  else if (hash.startsWith('#/about')) renderAbout();
  else renderHome();
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', route);
route();
