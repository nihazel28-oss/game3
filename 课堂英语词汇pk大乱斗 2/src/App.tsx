import React, { useState, useMemo } from 'react';
import WordInput from './components/WordInput';
import GameConfig from './components/GameConfig';
import GamePlay from './components/GamePlay';
import GameResult from './components/GameResult';
import { GameSettings, GameResultData, Word } from './types';
import { LayoutGrid, RefreshCw } from 'lucide-react';

type View = 'input' | 'config' | 'play' | 'result';

export default function App() {
  const [view, setView] = useState<View>('input');
  const [sessionWords, setSessionWords] = useState<Word[]>([]);
  const [settings, setSettings] = useState<GameSettings>({
    libraryId: 'session',
    mode: '2P',
    wordCount: 10,
  });
  const [gameResult, setGameResult] = useState<GameResultData | null>(null);

  const handleWordsSubmit = (words: Word[]) => {
    setSessionWords(words);
    setSettings(prev => ({ 
      ...prev, 
      wordCount: Math.min(words.length, 10) 
    }));
    setView('config');
  };

  const gameWords = useMemo(() => {
    if (sessionWords.length === 0) return [];
    const shuffled = [...sessionWords].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, settings.wordCount);
  }, [sessionWords, settings.wordCount, view]);

  const handleStart = () => {
    setView('play');
  };

  const handleGameOver = (result: GameResultData) => {
    setGameResult(result);
    setView('result');
  };

  const handleReset = () => {
    if (confirm('确定要清空当前单词并重新开始吗？')) {
      setSessionWords([]);
      setView('input');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans selection:bg-indigo-100">
      {/* Navigation Header (Hidden during gameplay) */}
      {view !== 'play' && (
        <nav className="bg-white border-b border-slate-200 sticky top-0 z-40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16 items-center">
              <div 
                className="flex items-center gap-2 cursor-pointer"
                onClick={() => view !== 'input' && setView('config')}
              >
                <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-100">
                  <LayoutGrid className="text-white w-6 h-6" />
                </div>
                <span className="text-xl font-black text-slate-900 tracking-tight">词汇PK大乱斗</span>
              </div>
              
              {view !== 'input' && (
                <button
                  onClick={handleReset}
                  className="px-4 py-2 rounded-xl font-bold text-sm text-slate-500 hover:bg-slate-50 transition-all flex items-center gap-2"
                >
                  <RefreshCw className="w-4 h-4" />
                  重新输入单词
                </button>
              )}
            </div>
          </div>
        </nav>
      )}

      <main className={view === 'play' ? '' : 'py-12 px-4 sm:px-6 lg:px-8'}>
        {view === 'input' && (
          <WordInput onWordsSubmit={handleWordsSubmit} />
        )}

        {view === 'config' && (
          <GameConfig
            sessionWords={sessionWords}
            settings={settings}
            onSettingsChange={setSettings}
            onStart={handleStart}
            onBack={() => setView('input')}
          />
        )}

        {view === 'play' && (
          <GamePlay
            words={gameWords}
            settings={settings}
            onGameOver={handleGameOver}
          />
        )}

        {view === 'result' && gameResult && (
          <GameResult
            result={gameResult}
            words={sessionWords}
            onRestart={() => setView('play')}
            onHome={() => setView('config')}
          />
        )}
      </main>

      {/* Footer (Hidden during gameplay) */}
      {view !== 'play' && (
        <footer className="py-8 text-center text-slate-400 text-sm font-medium">
          &copy; 2026 课堂英语词汇PK大乱斗 · 专为大屏教学设计
        </footer>
      )}
    </div>
  );
}
