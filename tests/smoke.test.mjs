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
