import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Word, GameCard } from '../types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function shuffleArray<T>(array: T[]): T[] {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
}

export function generateGameCards(words: Word[]): GameCard[] {
  const cards: GameCard[] = [];
  words.forEach(word => {
    cards.push({
      id: `${word.id}-en`,
      wordId: word.id,
      content: word.english,
      type: 'english',
      isMatched: false,
    });
    cards.push({
      id: `${word.id}-cn`,
      wordId: word.id,
      content: word.chinese,
      type: 'chinese',
      isMatched: false,
    });
  });
  return shuffleArray(cards);
}
