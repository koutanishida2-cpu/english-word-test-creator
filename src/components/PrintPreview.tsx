import React from 'react';
import { TestState, WordBook } from '@/types';

interface PrintPreviewProps {
  currentTest: TestState | null;
  wordBook: WordBook | null;
}

export const PrintPreview: React.FC<PrintPreviewProps> = ({
  currentTest,
  wordBook,
}) => {
  if (!currentTest || !wordBook) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-slate-400 p-8 py-20 bg-slate-50 border border-dashed border-slate-200 rounded-xl">
        <svg className="w-16 h-16 text-slate-300 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <p className="text-base font-medium">プリントプレビュー</p>
        <p className="text-sm text-slate-400 mt-1 text-center">
          左側の「問題作成」から開始・終了番号を入力して、<br />「問題を作成」ボタンを押してください。
        </p>
      </div>
    );
  }

  const { selectedWords, startNo, endNo } = currentTest;

  const total = selectedWords.length;
  const title = wordBook.title + ' 英単語テスト';
  const range = `範囲：${startNo}〜${endNo}　全${total}問`;
  const groups = Array.from({ length: Math.ceil(total / 50) }, (_, i) => {
    const start = i * 50;
    const words = selectedWords.slice(start, start + 50);
    const part = total > 50 ? `（${start + 1}〜${start + words.length}問目）` : '';
    return { words, part };
  });

  return (
    <div className="print-container">
      {groups.map(({ words, part }) => {
        const rows = words.length / 2;
        return (
          <section key={part} className="print-page">
            <h2>{title}{part}</h2>
            <div className="sheet-meta">
              <span>{range}</span><span>日付：＿＿月＿＿日　 得点：＿＿ / {total} 点</span>
            </div>
            <table className="questions">
              <thead><tr>
                {[0, 1].map(side => (
                  <React.Fragment key={side}>
                    <th style={{ width: '7%' }}>番号</th>
                    <th style={{ width: '21%' }}>英単語</th>
                    <th style={{ width: '22%' }}>日本語訳</th>
                  </React.Fragment>
                ))}
              </tr></thead>
              <tbody>
                {words.slice(0, rows).map((word, i) => (
                  <tr key={i} style={{
                    '--row-height': Math.min(15, 242 / rows) + 'mm',
                    '--relative-height': Math.min(7.9, 127 / rows) + 'cqw',
                  } as React.CSSProperties}>
                    {[word, words[i + rows]].map((item, side) => (
                      <React.Fragment key={side}>
                        <td>{item.number}</td><td>{item.english}</td><td />
                      </React.Fragment>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        );
      })}
      {groups.map(({ words, part }) => (
        <AnswerSheet key={part} title={title + part} range={range} words={words} />
      ))}
    </div>
  );
};

function AnswerSheet({ title, range, words }: {
  title: string;
  range: string;
  words: WordBook['words'];
}) {
  const content = React.useRef<HTMLDivElement>(null);
  React.useLayoutEffect(() => {
    const node = content.current!;
    const fit = () => {
      const limit = node.clientWidth * 273 / 190;
      for (const size of [10, 9.5, 9, 8.5, 8]) {
        node.style.fontSize = size + 'pt';
        if (node.offsetHeight <= limit) break;
      }
    };
    fit();
    document.fonts.addEventListener('loadingdone', fit);
    return () => document.fonts.removeEventListener('loadingdone', fit);
  }, [title, range, words]);

  return (
    <section className="print-page">
      <div ref={content}>
        <h2>【解答】{title}</h2>
        <div className="sheet-meta">{range}</div>
        <table className="answers">
          <thead><tr>
            <th style={{ width: '8%' }}>番号</th>
            <th style={{ width: '24%' }}>英単語</th>
            <th>日本語訳</th>
          </tr></thead>
          <tbody>
            {words.map((word, i) => (
              <tr key={i}>
                <td>{word.number}</td><td>{word.english}</td>
                <td className="answer">{word.japanese}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
