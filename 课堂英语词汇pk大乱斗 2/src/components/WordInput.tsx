import React, { useState } from 'react';
import { ClipboardList, Play, Info } from 'lucide-react';
import { motion } from 'motion/react';
import { Word } from '../types';

interface WordInputProps {
  onWordsSubmit: (words: Word[]) => void;
}

export default function WordInput({ onWordsSubmit }: WordInputProps) {
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  const handleStart = () => {
    const lines = text.trim().split('\n');
    const parsedWords: Word[] = lines
      .map(line => {
        const parts = line.trim().split(/\s+/);
        if (parts.length >= 2) {
          return {
            id: Math.random().toString(36).substr(2, 9),
            english: parts[0],
            chinese: parts.slice(1).join(' '),
          };
        }
        return null;
      })
      .filter((w): w is Word => w !== null);

    if (parsedWords.length < 5) {
      setError('请至少输入 5 个单词以开始游戏。');
      return;
    }

    onWordsSubmit(parsedWords);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-3xl shadow-xl border border-slate-100 p-8"
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-indigo-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <ClipboardList className="text-indigo-600 w-8 h-8" />
          </div>
          <h1 className="text-3xl font-black text-slate-900 mb-2">准备单词</h1>
          <p className="text-slate-500">粘贴您今天要操练的单词列表</p>
        </div>

        <div className="space-y-6">
          <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 flex gap-3 text-blue-700 text-sm">
            <Info className="w-5 h-5 shrink-0" />
            <p>
              <strong>格式提示：</strong> 每行一个单词，英文和中文之间用空格隔开。<br />
              例如：<br />
              apple 苹果<br />
              banana 香蕉
            </p>
          </div>

          <textarea
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setError('');
            }}
            placeholder="在此粘贴单词列表..."
            className="w-full h-64 p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none font-mono text-lg transition-all"
          />

          {error && (
            <p className="text-red-500 text-sm font-bold text-center">{error}</p>
          )}

          <button
            onClick={handleStart}
            className="w-full py-5 bg-indigo-600 text-white rounded-2xl font-black text-xl shadow-lg shadow-indigo-100 hover:bg-indigo-700 active:scale-[0.98] transition-all flex items-center justify-center gap-3"
          >
            <Play className="w-6 h-6 fill-current" />
            生成游戏
          </button>
        </div>
      </motion.div>
    </div>
  );
}
