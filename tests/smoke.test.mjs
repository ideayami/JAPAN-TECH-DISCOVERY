import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const main = readFileSync(new URL('../src/main.ts', import.meta.url), 'utf8');
test('出典と未取得表示がある', () => {
  assert.match(main, /出典/);
  assert.match(main, /未取得/);
});
test('公的情報源リンクがある', () => {
  assert.match(main, /jstage\.jst\.go\.jp/);
  assert.match(main, /j-platpat/);
});
test('公開サイトにGit情報がない', () => {
  assert.doesNotMatch(main, /github/i);
});
test('動向ダッシュボードと検索強化がある', () => {
  assert.match(main, /技術動向ダッシュボード/);
  assert.match(main, /収録分/);
  assert.match(main, /絞り込み結果をCSVで保存/);
  assert.match(main, /ブックマークに保存/);
  assert.match(main, /出版年で絞り込み/);
});
test('論文3500件と出版社絞り込みがある', () => {
  assert.match(main, /PAPER_PARTS = \[1, 2, 3, 4, 5, 6, 7\]/);
  assert.match(main, /出版社で絞り込み/);
  assert.match(main, /2026年分は2026-12-22追加取得/);
});
test('横断検索と分野補助分類がある', () => {
  assert.match(main, /横断検索/);
  assert.match(main, /補助分類/);
  assert.match(main, /公式分類ではありません/);
  assert.match(main, /未分類（キーワード不一致）/);
  assert.match(main, /技術分野（補助分類）で絞り込み/);
});
