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
      <div className="no-print min-h-screen bg-[#f4f6fa] text-[#1c2d44]">
        <header className="border-b border-slate-200 bg-white">
          <nav className="mx-auto flex max-w-5xl items-center justify-between px-3 py-4 sm:px-10">
            <strong className="tracking-tight sm:text-xl">
              <span className="mr-2 rounded-lg bg-[#3059d4] px-2 py-1 font-serif text-xl text-white">W</span>
              Wordnote
            </strong>
            <button className="rounded-xl border border-blue-100 bg-blue-50 px-3 py-3 text-xs font-semibold text-blue-800 sm:text-sm"
              onClick={() => manager.current?.showModal()} aria-haspopup="dialog">
              ＋ 単語データ登録・管理
            </button>
          </nav>
        </header>
        <main className="mx-auto max-w-[700px] px-3 py-8 sm:px-5">
          <h1 className="mb-5 text-2xl font-bold">英単語テスト作成</h1>
          {!isMounted ? <p>読み込み中…</p> : wordBooks.length ? (
            <TestCreator key={wordBooks[0].id} wordBooks={wordBooks}
              currentTest={currentTest} onTestCreated={setCurrentTest} />
          ) : (
            <button className="w-full rounded-2xl border border-dashed border-blue-300 bg-white p-10 text-blue-800"
              onClick={() => manager.current?.showModal()}>＋ CSVから最初の単語帳を登録</button>
          )}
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
