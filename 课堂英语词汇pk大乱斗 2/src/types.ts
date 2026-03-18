export interface Word {
  id: string;
  english: string;
  chinese: string;
}

export interface VocabularyLibrary {
  id: string;
  name: string;
  words: Word[];
  createdAt: any;
}

export type GameMode = '2P' | '3P';

export interface GameSettings {
  libraryId: string;
  mode: GameMode;
  wordCount: number;
}

export interface PlayerState {
  id: number;
  score: number;
  progress: number;
  isWinner: boolean;
  cards: GameCard[];
  selectedCardId: string | null;
  wrongAttempts: Record<string, number>;
}

export interface GameCard {
  id: string;
  wordId: string;
  content: string;
  type: 'english' | 'chinese';
  isMatched: boolean;
  isError?: boolean;
}

export interface GameResultData {
  winnerId: number;
  players: PlayerState[];
  misusedWords: { wordId: string; count: number }[];
}
