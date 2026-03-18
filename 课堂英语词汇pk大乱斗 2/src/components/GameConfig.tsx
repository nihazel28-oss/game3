import React from 'react';
import { Play, Users, ArrowLeft } from 'lucide-react';
import { GameSettings, GameMode, Word } from '../types';

interface GameConfigProps {
  sessionWords: Word[];
  settings: GameSettings;
  onSettingsChange: (settings: GameSettings) => void;
  onStart: () => void;
  onBack: () => void;
}

export default function GameConfig({
  sessionWords,
  settings,
  onSettingsChange,
  onStart,
  onBack,
}: GameConfigProps) {
  return (
    <div className="max-w-2xl mx-auto p-8 bg-white rounded-3xl shadow-xl border border-slate-100">
      <div className="flex justify-between items-center mb-10">
        <button 
          onClick={onBack}
          className="p-2 hover:bg-slate-50 rounded-xl text-slate-400 hover:text-slate-600 transition-all"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-4xl font-black text-slate-900 tracking-tight">游戏配置</h1>
        <div className="w-10"></div> {/* Spacer */}
      </div>

      <div className="space-y-8">
        {/* Words Summary */}
        <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100">
          <div className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">当前单词量</div>
          <div className="text-3xl font-black text-indigo-600">{sessionWords.length} <span className="text-lg font-bold text-slate-400">个单词已准备就绪</span></div>
        </div>

        {/* Mode Selection */}
        <div>
          <label className="block text-sm font-bold text-slate-700 uppercase tracking-wider mb-3">PK 模式</label>
          <div className="grid grid-cols-2 gap-4">
            {(['2P', '3P'] as GameMode[]).map((mode) => (
              <button
                key={mode}
                onClick={() => onSettingsChange({ ...settings, mode })}
                className={`p-6 rounded-2xl border-2 flex flex-col items-center gap-2 transition-all ${
                  settings.mode === mode
                    ? 'border-indigo-600 bg-indigo-50 ring-4 ring-indigo-100'
                    : 'border-slate-100 hover:border-indigo-200'
                }`}
              >
                <Users className={`w-8 h-8 ${settings.mode === mode ? 'text-indigo-600' : 'text-slate-400'}`} />
                <span className="font-black text-xl text-slate-800">{mode === '2P' ? '2人同台' : '3人同台'}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Word Count */}
        <div>
          <label className="block text-sm font-bold text-slate-700 uppercase tracking-wider mb-3">
            单局词汇量: {settings.wordCount}
          </label>
          <input
            type="range"
            min="5"
            max={Math.min(sessionWords.length, 20)}
            step="1"
            value={settings.wordCount}
            onChange={(e) => onSettingsChange({ ...settings, wordCount: parseInt(e.target.value) })}
            className="w-full h-3 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
          />
          <div className="flex justify-between text-xs text-slate-400 mt-2 font-bold">
            <span>5 词</span>
            <span>{Math.min(sessionWords.length, 20)} 词</span>
          </div>
        </div>

        {/* Start Button */}
        <button
          onClick={onStart}
          className="w-full py-6 bg-indigo-600 text-white rounded-2xl font-black text-2xl shadow-lg shadow-indigo-200 hover:bg-indigo-700 hover:-translate-y-1 active:translate-y-0 transition-all flex items-center justify-center gap-3"
        >
          <Play className="w-8 h-8 fill-current" />
          进入对战
        </button>
      </div>
    </div>
  );
}
