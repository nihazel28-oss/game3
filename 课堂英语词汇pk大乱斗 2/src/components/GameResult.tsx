import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import { Trophy, RotateCcw, Home, AlertCircle } from 'lucide-react';
import { GameResultData, Word } from '../types';

interface GameResultProps {
  result: GameResultData;
  words: Word[];
  onRestart: () => void;
  onHome: () => void;
}

export default function GameResult({ result, words, onRestart, onHome }: GameResultProps) {
  useEffect(() => {
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#6366f1', '#f43f5e', '#3b82f6', '#10b981']
    });
  }, []);

  const getWordDetails = (wordId: string) => {
    return words.find(w => w.id === wordId);
  };

  return (
    <div className="max-w-4xl mx-auto p-8">
      <div className="text-center mb-12">
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="inline-block p-4 bg-yellow-100 rounded-full mb-4"
        >
          <Trophy className="w-16 h-16 text-yellow-600" />
        </motion.div>
        <h1 className="text-5xl font-black text-slate-900 mb-2">对战结束！</h1>
        <p className="text-2xl text-indigo-600 font-bold">Player {result.winnerId} 获得了胜利</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
        {/* Player Progress List */}
        <div className="bg-white p-8 rounded-3xl shadow-xl border border-slate-100">
          <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-indigo-500" />
            选手表现
          </h3>
          <div className="space-y-6">
            {result.players.map((player) => (
              <div key={player.id} className="space-y-2">
                <div className="flex justify-between text-sm font-bold text-slate-600">
                  <span>Player {player.id}</span>
                  <span>{Math.round(player.progress)}%</span>
                </div>
                <div className="h-4 bg-slate-100 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${player.progress}%` }}
                    className={`h-full ${
                      player.id === result.winnerId ? 'bg-indigo-500' : 'bg-slate-300'
                    }`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Misused Words */}
        <div className="bg-white p-8 rounded-3xl shadow-xl border border-slate-100">
          <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-rose-500" />
            易错词复盘
          </h3>
          <div className="space-y-4">
            {result.misusedWords.length > 0 ? (
              result.misusedWords.map(({ wordId, count }) => {
                const word = getWordDetails(wordId);
                if (!word) return null;
                return (
                  <div key={wordId} className="p-4 bg-rose-50 rounded-2xl border border-rose-100 flex justify-between items-center">
                    <div>
                      <div className="text-xl font-black text-slate-900">{word.english}</div>
                      <div className="text-slate-600">{word.chinese}</div>
                    </div>
                    <div className="text-rose-600 font-bold text-sm bg-white px-3 py-1 rounded-full shadow-sm">
                      错误 {count} 次
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-8 text-slate-400 italic">
                本局表现完美，没有易错词！
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <button
          onClick={onRestart}
          className="px-12 py-5 bg-indigo-600 text-white rounded-2xl font-black text-xl shadow-lg shadow-indigo-200 hover:bg-indigo-700 hover:-translate-y-1 transition-all flex items-center justify-center gap-3"
        >
          <RotateCcw className="w-6 h-6" />
          再来一局
        </button>
        <button
          onClick={onHome}
          className="px-12 py-5 bg-white text-slate-700 border-2 border-slate-200 rounded-2xl font-black text-xl hover:bg-slate-50 hover:-translate-y-1 transition-all flex items-center justify-center gap-3"
        >
          <Home className="w-6 h-6" />
          返回大厅
        </button>
      </div>
    </div>
  );
}
