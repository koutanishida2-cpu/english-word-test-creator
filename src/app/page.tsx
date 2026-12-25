'use client';

import { useState, useEffect, useRef } from 'react';
import { WordBookList, TestState, Word } from '@/types';
import { WordBookManager } from '@/components/WordBookManager';
import { TestCreator } from '@/components/TestCreator';
import { PrintPreview } from '@/components/PrintPreview';

export default function Home() {
  const [wordBooks, setWordBooks] = useState<WordBookList>([]);
  const [currentTest, setCurrentTest] = useState<TestState | null>(null);
  const [isMounted, setIsMounted] = useState(false);

  const manager = useRef<HTMLDialogElement>(null);

  // localStorage からの読み込み (マウント後)
  useEffect(() => {
    setIsMounted(true);
    const saved = localStorage.getItem('wordBookList');
    if (saved) {
      try {
        setWordBooks(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse saved word books', e);
      }
    }
  }, []);

  // localStorage への保存
  useEffect(() => {
    if (isMounted) {
      localStorage.setItem('wordBookList', JSON.stringify(wordBooks));
    }
  }, [wordBooks, isMounted]);

  const handleAddWordBook = (title: string, words: Word[]) => {
    const newBook = {
      id: typeof window !== 'undefined' && window.crypto && window.crypto.randomUUID 
        ? window.crypto.randomUUID() 
        : Math.random().toString(36).substring(2, 9),
      title,
      words,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setWordBooks((prev) => [newBook, ...prev]);
    setCurrentTest(null);
    manager.current?.close();
  };

  const handleDeleteWordBook = (id: string) => {
    if (window.confirm('この単語データを削除してもよろしいですか？')) {
      setWordBooks((prev) => prev.filter((book) => book.id !== id));
      if (currentTest && (currentTest.wordBookId === id || wordBooks[0]?.id === id)) {
        setCurrentTest(null);
      }
    }
  };

  const selectedBook = currentTest
    ? wordBooks.find((b) => b.id === currentTest.wordBookId) || null
    : null;

  return (
    <>
    <div className="word-app no-print min-h-screen bg-slate-50 font-sans text-slate-800 flex flex-col">
      {/* ヘッダー (印刷時は非表示) */}
      <header className="bg-white border-b border-slate-200 py-4 px-3 sm:px-6 no-print shadow-sm">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <h1 className="text-sm sm:text-xl font-bold text-slate-800 flex items-center gap-2">
            <svg aria-hidden="true" viewBox="0 0 36 36" className="size-9 shrink-0">
              <rect width="36" height="36" rx="10" fill="#076bd7" />
              <path d="M8 10h5q3 0 5 2 2-2 5-2h5v15h-5q-3 0-5 2-2-2-5-2H8zM18 12v15M11 15h4m-4 4h4m6-4h4m-4 4h4"
                stroke="white" fill="none" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            英単語プリント作成アプリ
          </h1>
          <div className="flex items-center gap-3">
            <button className="shrink-0 rounded-lg bg-indigo-50 px-3 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-100"
              onClick={() => manager.current?.showModal()} aria-haspopup="dialog">
              単語データ管理
            </button>
            <span className="hidden md:block text-xs text-slate-400 font-medium bg-slate-100 px-2 py-1 rounded">PC & iPad 対応</span>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[610px] p-4 md:p-6 lg:py-10">
        {isMounted && <TestCreator key={wordBooks[0]?.id ?? 'empty'} wordBooks={wordBooks}
          currentTest={currentTest} onTestCreated={setCurrentTest} />}
      </main>
        <dialog ref={manager} aria-label="単語データ登録・管理"
          className="m-auto max-h-[88dvh] w-[min(94%,520px)] rounded-2xl text-slate-800 backdrop:bg-slate-900/40">
          <button className="sticky top-3 z-10 float-right mr-4 mt-4 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm"
            onClick={() => manager.current?.close()}>閉じる</button>
          <WordBookManager wordBooks={wordBooks} onAddWordBook={handleAddWordBook}
            onDeleteWordBook={handleDeleteWordBook} />
        </dialog>
      </div>
      {currentTest && selectedBook && (
        <div className="paper-only" aria-hidden="true">
          <PrintPreview currentTest={currentTest} wordBook={selectedBook} />
        </div>
      )}
    </>
  );
}
