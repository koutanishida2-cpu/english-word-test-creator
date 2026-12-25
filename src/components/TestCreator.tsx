import React, { useState, useEffect } from 'react';
import { WordBookList, TestState, Word } from '@/types';

interface TestCreatorProps {
  wordBooks: WordBookList;
  currentTest: TestState | null;
  onTestCreated: (test: TestState | null) => void;
}

export const TestCreator: React.FC<TestCreatorProps> = ({
  wordBooks,
  currentTest,
  onTestCreated,
}) => {
  const [selectedBookId, setSelectedBookId] = useState(wordBooks[0]?.id ?? '');
  const [startNoStr, setStartNoStr] = useState('');
  const [endNoStr, setEndNoStr] = useState('');
  const [error, setError] = useState('');

  const [count, setCount] = useState(50);
  const [shuffles, setShuffles] = useState(0);

  const resetPreview = () => {
    onTestCreated(null);
    setShuffles(0);
    setError('');
  };

  const [span, setSpan] = useState(0);
  const [fromStart, setFromStart] = useState(true);

  function updateRange(start: boolean, value: string, size = span) {
    setFromStart(start);
    setSpan(size);
    if (start) setStartNoStr(value);
    else setEndNoStr(value);
    if (size) {
      const other = value ? String(Number(value) + (start ? size - 1 : 1 - size)) : '';
      if (start) setEndNoStr(other);
      else setStartNoStr(other);
    }
    resetPreview();
  }

  // 単語帳が削除されて選択中のものがなくなったらリセット
  useEffect(() => {
    if (selectedBookId && !wordBooks.some((b) => b.id === selectedBookId)) {
      setSelectedBookId('');
      setStartNoStr('');
      setEndNoStr('');
      onTestCreated(null);
    }
  }, [wordBooks, selectedBookId, onTestCreated]);

  // シャッフル関数 (Fisher-Yates)
  const shuffleArray = <T,>(array: T[]): T[] => {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };

  const getFilteredWords = (bookId: string, start: number, end: number): Word[] => {
    const book = wordBooks.find((b) => b.id === bookId);
    if (!book) return [];
    return book.words.filter((w) => w.number >= start && w.number <= end);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!selectedBookId) {
      setError('使用する単語データを選択してください。');
      return;
    }

    const book = wordBooks.find((b) => b.id === selectedBookId);
    if (!book || book.words.length === 0) {
      setError('選択中の単語データに単語がありません。');
      return;
    }

    if (!startNoStr.trim() || !endNoStr.trim()) {
      setError('開始番号と終了番号を入力してください。');
      return;
    }

    const startNo = parseInt(startNoStr, 10);
    const endNo = parseInt(endNoStr, 10);

    if (isNaN(startNo) || isNaN(endNo)) {
      setError('開始番号と終了番号には数値を入力してください。');
      return;
    }

    if (startNo > endNo) {
      setError('開始番号は終了番号以下にしてください。');
      return;
    }

    if (span && !book.words.some(w => w.number >= endNo)) {
      setError('終了番号が単語帳の範囲を超えています。');
      return;
    }
    const filtered = getFilteredWords(selectedBookId, startNo, endNo);

    if (filtered.length < count) {
      setError(`指定範囲には${filtered.length}語あります。${count}問作成するには範囲を広げてください。`);
      return;
    }

    setShuffles(0);
    const selectedWords = shuffleArray(filtered).slice(0, count);

    onTestCreated({
      wordBookId: selectedBookId,
      startNo,
      endNo,
      selectedWords,
    });
  };

  const handleShuffle = () => {
    if (!currentTest) return;
    setError('');

    const filtered = getFilteredWords(
      currentTest.wordBookId,
      currentTest.startNo,
      currentTest.endNo
    );

    if (filtered.length < count) {
      setError(`指定範囲には${filtered.length}語あります。${count}問作成するには範囲を広げてください。`);
      return;
    }

    const selectedWords = shuffleArray(filtered).slice(0, count);

    setShuffles(n => n + 1);
    onTestCreated({
      ...currentTest,
      selectedWords,
    });
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6">
      <h2 className="text-lg font-bold text-slate-800 border-b border-slate-100 pb-3 flex items-center gap-2">
        <svg className="w-5 h-5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        問題作成
      </h2>

      {/* エラーメッセージ */}
      {error && (
        <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm font-medium border border-red-200 whitespace-pre-wrap">
          {error}
        </div>
      )}

      <form onSubmit={handleCreate} className="space-y-4">
        {/* 単語データ選択 */}
        <div>
          <label className="block text-sm font-medium text-slate-600 mb-1" htmlFor="book-select">
            使用する単語データ
          </label>
          <select
            id="book-select"
            className="w-full h-11 px-3 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-800 bg-white transition cursor-pointer"
            value={selectedBookId}
            onChange={(e) => {
              setSelectedBookId(e.target.value);
              setStartNoStr('');
              setEndNoStr('');
              setSpan(0);
              resetPreview();
            }}
          >
            <option value="">単語データを選択してください</option>
            {wordBooks.map((book) => (
              <option key={book.id} value={book.id}>
                {book.title} ({book.words.length}語)
              </option>
            ))}
          </select>
        </div>

        <div role="group" aria-label="テスト範囲">
          <p className="mb-1 text-sm font-medium text-slate-600">テスト範囲（任意）</p>
          <div className="grid grid-cols-4 gap-2">
            {[50, 100, 150, 200].map(n => (
              <button key={n} type="button" aria-pressed={span === n}
                onClick={() => updateRange(fromStart, fromStart ? startNoStr : endNoStr, span === n ? 0 : n)}
                className={`h-11 rounded-lg border text-xs sm:text-sm font-medium cursor-pointer ${span === n
                  ? 'bg-blue-600 border-blue-600 text-white'
                  : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'}`}>
                {span === n && '✓ '}{n}語
              </button>
            ))}
          </div>
          <p className="mt-1 text-xs text-slate-500">{span
            ? `${span}語で自動設定中（再タップで解除）`
            : '語数を選ぶと開始・終了のどちらからでも自動入力できます。'}</p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1" htmlFor="start-no">
              開始番号
            </label>
            <input
              id="start-no"
              type="number"
              min="1"
              placeholder="例: 1"
              className="w-full h-11 px-3 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-800 transition"
              value={startNoStr}
              onChange={(e) => {
                updateRange(true, e.target.value);
              }}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1" htmlFor="end-no">
              終了番号
            </label>
            <input
              id="end-no"
              type="number"
              min="1"
              placeholder="例: 100"
              className="w-full h-11 px-3 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-800 transition"
              value={endNoStr}
              onChange={(e) => {
                updateRange(false, e.target.value);
              }}
            />
          </div>
        </div>

        <label className="flex items-center justify-between rounded-lg bg-slate-50 p-3 text-sm">
          作成問題数
          <select className="rounded border border-slate-300 bg-white px-3 py-2"
            value={count} onChange={e => { setCount(Number(e.target.value)); resetPreview(); }}>
            {Array.from({ length: 10 }, (_, i) => (i + 1) * 10).map(n =>
              <option key={n} value={n}>{n}問</option>
            )}
          </select>
        </label>

        {/* アクションボタン */}
        <div className="space-y-2 pt-2">
          <button
            type="submit"
            className="w-full h-11 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-medium rounded-lg transition duration-150 flex items-center justify-center gap-1 cursor-pointer shadow-sm shadow-blue-100"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
            問題を作成
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleShuffle}
              disabled={!currentTest}
              className={`h-11 font-medium rounded-lg transition duration-150 flex items-center justify-center gap-1 cursor-pointer ${
                currentTest
                  ? 'bg-slate-500 hover:bg-slate-600 active:bg-slate-700 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
              }`}
            >
              <svg aria-hidden="true" className="h-5 w-5 shrink-0" viewBox="0 0 24 24"
                fill="none" stroke="currentColor" strokeWidth={2}
                strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 6h2c5 0 9 12 14 12h2m-3-3 3 3-3 3" />
                <path d="M3 18h2c2 0 3.7-1.8 5.2-3.8M13.8 9.8C15.3 7.8 17 6 19 6h2m-3-3 3 3-3 3" />
              </svg>
              シャッフル
            </button>

            <button
              type="button"
              onClick={handlePrint}
              disabled={!currentTest}
              className={`h-11 font-medium rounded-lg transition duration-150 flex items-center justify-center gap-1 cursor-pointer ${
                currentTest
                  ? 'bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white shadow-sm'
                  : 'bg-emerald-50 text-emerald-300 cursor-not-allowed border border-emerald-100'
              }`}
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
              </svg>
              印刷する
            </button>
          </div>
          <div role="status" aria-live="polite" className="text-center text-sm font-medium text-emerald-700">
            {currentTest && shuffles === 0 && <p>{count}問を作成しました</p>}
            {currentTest && shuffles > 0 && (
              <p key={shuffles} className="shuffle-notice rounded-lg bg-emerald-50 p-2">
                ✓ シャッフル完了（{shuffles}回目）・{count}問を再抽選しました
              </p>
            )}
          </div>
        </div>
      </form>

      <div className="text-xs text-slate-400 text-center flex items-center justify-center gap-1">
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span>A4縦・50問ごとに問題と解答を印刷（長い訳は自動改ページ）</span>
      </div>
    </div>
  );
};
