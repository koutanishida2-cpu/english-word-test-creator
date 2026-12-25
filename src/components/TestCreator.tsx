import { useState } from 'react';
import type { TestState, WordBookList } from '@/types';

interface TestCreatorProps {
  wordBooks: WordBookList;
  currentTest: TestState | null;
  onTestCreated: (test: TestState | null) => void;
}

type Side = 'start' | 'end';

export function TestCreator({ wordBooks, currentTest, onTestCreated }: TestCreatorProps) {
  const [id, setId] = useState(wordBooks[0].id);
  const book = wordBooks.find(b => b.id === id) ?? wordBooks[0];
  const [range, setRange] = useState({ start: '', end: '' });
  const [anchor, setAnchor] = useState<Side>('start');
  const [span, setSpan] = useState(0);
  const [count, setCount] = useState(50);
  const [times, setTimes] = useState(0);

  function changeRange(side: Side, value: string, size = span) {
    const next = { ...range, [side]: value };
    if (size) {
      const offset = side === 'start' ? size - 1 : 1 - size;
      next[side === 'start' ? 'end' : 'start'] = value ? String(Number(value) + offset) : '';
    }
    setAnchor(side);
    setRange(next);
    setSpan(size);
    onTestCreated(null);
  }

  const startNo = Number(range.start);
  const endNo = Number(range.end);
  const pool = book.words.filter(w => startNo <= w.number && w.number <= endNo);
  const min = book.words.reduce((n, w) => Math.min(n, w.number), Infinity);
  const max = book.words.reduce((n, w) => Math.max(n, w.number), 0);
  const incomplete = !range.start || !range.end;
  const error = incomplete ? '番号を入力してください'
    : !Number.isSafeInteger(startNo) || !Number.isSafeInteger(endNo) || startNo > endNo
      ? '開始・終了番号を確認してください'
    : startNo < min || endNo > max ? `登録範囲は ${min}〜${max} 番です`
    : pool.length < count ? `範囲内は${pool.length}語です。出題数を減らすか範囲を広げてください`
    : '';

  function draw(again: boolean) {
    if (error) return;
    const words = [...pool];
    for (let i = words.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [words[i], words[j]] = [words[j], words[i]];
    }
    setTimes(again ? times + 1 : 0);
    onTestCreated({ wordBookId: book.id, startNo, endNo, selectedWords: words.slice(0, count) });
  }

  return (
    <>
      <form className="test-form" onSubmit={e => { e.preventDefault(); draw(false); }}>
        <label>単語帳
          <select id="book-select" value={book.id} onChange={e => {
            setId(e.target.value);
            setRange({ start: '', end: '' });
            setSpan(0);
            onTestCreated(null);
          }}>
            {wordBooks.map(b => <option key={b.id} value={b.id}>{b.title}（{b.words.length}語）</option>)}
          </select>
        </label>
        <hr />
        <div className="flex items-center justify-between">
          <strong>テスト範囲</strong>
          <span className="text-xs text-blue-800">{span ? `${span}語で自動設定中 · 再タップで解除` : '手動入力'}</span>
        </div>
        <div className="mt-3 mb-2 grid grid-cols-4 gap-2" role="group" aria-label="範囲の語数">
          {[50, 100, 150, 200].map(n => (
            <button key={n} type="button" aria-pressed={span === n}
              onClick={() => changeRange(anchor, range[anchor], span === n ? 0 : n)}>
              {span === n && <span aria-hidden="true">✓ </span>}{n}語
            </button>
          ))}
        </div>
        <p className="text-[13px] text-slate-500">語数を選ぶと、開始・終了のどちらからでも入力できます。</p>
        <div className="mt-4 mb-2 grid grid-cols-[1fr_auto_1fr] items-end gap-3">
          <label>開始番号<input id="start-no" type="number" inputMode="numeric" placeholder="例 1"
            value={range.start} onChange={e => changeRange('start', e.target.value)} /></label>
          <span className="pb-3">〜</span>
          <label>終了番号<input id="end-no" type="number" inputMode="numeric" placeholder="例 100"
            value={range.end} onChange={e => changeRange('end', e.target.value)} /></label>
        </div>
        <output className={error && !incomplete ? 'text-red-700' : 'text-slate-600'}>
          {error || `${startNo}〜${endNo} 番の ${pool.length} 語から ${count} 問を出題`}
        </output>
        <hr />
        <label>出題数
          <select value={count} onChange={e => { setCount(Number(e.target.value)); onTestCreated(null); }}>
            {Array.from({ length: 10 }, (_, i) => (i + 1) * 10).map(n => <option key={n} value={n}>{n}問</option>)}
          </select>
        </label>
        <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-[2fr_1fr_1fr]">
          <button type="submit" className="col-span-2 sm:col-span-1" disabled={!!error}>テストを作成</button>
          <button type="button" disabled={!currentTest} onClick={() => draw(true)}>シャッフル</button>
          <button type="button" disabled={!currentTest} onClick={() => window.print()}>印刷</button>
        </div>
        <div role="status">
          {currentTest && <p key={times} className="shuffle-notice mt-4 rounded-lg bg-emerald-50 p-2 text-center font-bold text-emerald-800">
            ✓ {times ? `シャッフル完了（${times}回目）` : `${count}問を作成しました`}　印刷できます
          </p>}
        </div>
      </form>
      <footer className="mt-4 text-center text-xs text-slate-500">A4縦 ｜ 問題と解答をまとめて印刷</footer>
    </>
  );
}
