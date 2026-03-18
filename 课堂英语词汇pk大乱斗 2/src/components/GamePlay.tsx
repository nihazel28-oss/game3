import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { generateGameCards, cn } from '../utils/gameUtils';
import { sounds } from '../utils/soundUtils';
import { Word, GameSettings, PlayerState, GameCard, GameResultData } from '../types';

interface GamePlayProps {
  words: Word[];
  settings: GameSettings;
  onGameOver: (result: GameResultData) => void;
}

export default function GamePlay({ words, settings, onGameOver }: GamePlayProps) {
  const [countdown, setCountdown] = useState(3);
  const [isStarted, setIsStarted] = useState(false);
  const [players, setPlayers] = useState<PlayerState[]>([]);

  // Initialize players
  useEffect(() => {
    const playerCount = settings.mode === '2P' ? 2 : 3;
    const initialPlayers: PlayerState[] = Array.from({ length: playerCount }).map((_, i) => ({
      id: i + 1,
      score: 0,
      progress: 0,
      isWinner: false,
      cards: generateGameCards(words),
      selectedCardId: null,
      wrongAttempts: {},
    }));
    setPlayers(initialPlayers);
  }, [words, settings.mode]);

  // Countdown timer
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => {
        setCountdown(countdown - 1);
        sounds.playClick();
      }, 1000);
      return () => clearTimeout(timer);
    } else {
      setIsStarted(true);
      sounds.playMatch();
    }
  }, [countdown]);

  const handleCardClick = useCallback((playerId: number, cardId: string) => {
    if (!isStarted) return;

    sounds.playClick();

    setPlayers(prev => {
      const playerIndex = prev.findIndex(p => p.id === playerId);
      const player = prev[playerIndex];
      const card = player.cards.find(c => c.id === cardId);

      if (!card || card.isMatched) return prev;

      const newPlayers = [...prev];
      const newPlayer = { ...player };

      if (!newPlayer.selectedCardId) {
        // First card selected
        newPlayer.selectedCardId = cardId;
      } else {
        const firstCardId = newPlayer.selectedCardId;
        const firstCard = player.cards.find(c => c.id === firstCardId)!;

        if (firstCardId === cardId) {
          // Deselect if same card
          newPlayer.selectedCardId = null;
        } else if (firstCard.wordId === card.wordId && firstCard.type !== card.type) {
          // Match success!
          sounds.playMatch();
          newPlayer.cards = player.cards.map(c => 
            (c.id === cardId || c.id === firstCardId) ? { ...c, isMatched: true } : c
          );
          newPlayer.selectedCardId = null;
          newPlayer.score += 1;
          
          const matchedCount = newPlayer.cards.filter(c => c.isMatched).length / 2;
          newPlayer.progress = (matchedCount / words.length) * 100;

          // Check for win
          if (matchedCount === words.length) {
            newPlayer.isWinner = true;
            sounds.playWin();
            // Immediate game over
            setTimeout(() => {
              const misusedWords: { wordId: string; count: number }[] = [];
              const allWrongAttempts: Record<string, number> = {};
              
              newPlayers.forEach(p => {
                Object.entries(p.wrongAttempts).forEach(([wId, count]) => {
                  const currentCount = allWrongAttempts[wId] || 0;
                  allWrongAttempts[wId] = currentCount + (count as number);
                });
              });

              Object.entries(allWrongAttempts)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 3)
                .forEach(([wordId, count]) => misusedWords.push({ wordId, count }));

              onGameOver({
                winnerId: playerId,
                players: newPlayers,
                misusedWords,
              });
            }, 500);
          }
        } else {
          // Match failed
          sounds.playError();
          newPlayer.wrongAttempts[card.wordId] = (newPlayer.wrongAttempts[card.wordId] || 0) + 1;
          newPlayer.wrongAttempts[firstCard.wordId] = (newPlayer.wrongAttempts[firstCard.wordId] || 0) + 1;
          newPlayer.selectedCardId = null;
          
          // Visual feedback for error
          const failedIds = [firstCardId, cardId];
          newPlayer.cards = player.cards.map(c => 
            failedIds.includes(c.id) ? { ...c, isError: true } : c
          );
          
          // Reset error state after animation
          setTimeout(() => {
            setPlayers(current => {
              const pIdx = current.findIndex(p => p.id === playerId);
              if (pIdx === -1) return current;
              const updatedPlayers = [...current];
              updatedPlayers[pIdx] = {
                ...updatedPlayers[pIdx],
                cards: updatedPlayers[pIdx].cards.map(c => 
                  failedIds.includes(c.id) ? { ...c, isError: false } : c
                )
              };
              return updatedPlayers;
            });
          }, 500);
        }
      }

      newPlayers[playerIndex] = newPlayer;
      return newPlayers;
    });
  }, [isStarted, settings.wordCount, onGameOver]);

  if (countdown > 0) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-indigo-600 z-50">
        <motion.div
          key={countdown}
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 2, opacity: 1 }}
          exit={{ scale: 3, opacity: 0 }}
          className="text-9xl font-black text-white"
        >
          {countdown}
        </motion.div>
      </div>
    );
  }

  return (
    <div className="h-screen w-full flex overflow-hidden bg-slate-50">
      {players.map((player, idx) => (
        <div
          key={player.id}
          className={cn(
            "flex-1 relative border-slate-200 flex flex-col",
            idx < players.length - 1 && "border-r-4"
          )}
        >
          {/* Player Header */}
          <div className="p-4 bg-white border-b border-slate-100 flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className={cn(
                "w-10 h-10 rounded-full flex items-center justify-center text-white font-black",
                player.id === 1 ? "bg-rose-500" : player.id === 2 ? "bg-blue-500" : "bg-emerald-500"
              )}>
                P{player.id}
              </div>
              <div className="h-2 w-32 bg-slate-100 rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-indigo-500"
                  animate={{ width: `${player.progress}%` }}
                />
              </div>
            </div>
            <div className="text-xl font-black text-slate-400">
              {Math.round(player.progress)}%
            </div>
          </div>

          {/* Cards Grid */}
          <div className="flex-1 p-6 grid grid-cols-2 sm:grid-cols-3 gap-4 content-start overflow-y-auto no-scrollbar">
            {player.cards.map((card) => (
              <motion.button
                key={card.id}
                whileTap={{ scale: 0.95 }}
                animate={card.isError ? { x: [-10, 10, -10, 10, 0] } : {}}
                onClick={() => handleCardClick(player.id, card.id)}
                className={cn(
                  "aspect-[4/3] rounded-2xl text-lg font-bold p-2 flex items-center justify-center text-center transition-all shadow-sm",
                  card.isMatched 
                    ? "opacity-0 pointer-events-none" 
                    : card.isError
                      ? "bg-rose-500 text-white border-rose-600"
                      : player.selectedCardId === card.id
                        ? "bg-indigo-600 text-white ring-4 ring-indigo-200 scale-105"
                        : "bg-white text-slate-700 border-2 border-slate-100 hover:border-indigo-200"
                )}
              >
                {card.content}
              </motion.button>
            ))}
          </div>

          {/* Winner Overlay */}
          <AnimatePresence>
            {player.isWinner && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute inset-0 bg-white/90 z-10 flex flex-col items-center justify-center p-8 text-center"
              >
                <div className="text-8xl mb-4">👑</div>
                <h2 className="text-6xl font-black text-slate-900 mb-2">WINNER!</h2>
                <p className="text-xl text-slate-500">Player {player.id} 率先完成！</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}
