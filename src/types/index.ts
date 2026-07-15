export type PartOfSpeech = 'noun' | 'verb' | 'adjective' | 'adverb' | 'preposition' | 'conjunction' | 'pronoun' | 'phrase';

export interface Word {
  id: string;
  german: string;
  chinese: string;
  category: string;
  partOfSpeech: PartOfSpeech;
  article?: 'der' | 'die' | 'das';
  plural?: string;
  usage?: string;
  example?: string;
  exampleTranslation?: string;
  verbForms?: {
    ich: string;
    du: string;
    er: string;
    wir: string;
    ihr: string;
    sie: string;
    perfekt?: string;
    praeteritum?: string;
  };
  comparative?: string;
  superlative?: string;
  level?: 'A1' | 'A2' | 'B1' | 'B2';
}

export interface MistakeRecord {
  wordId: string;
  wrongCount: number;
  lastWrongDate: string;
  addedDate: string;
}

export interface LearningRecord {
  date: string;
  wordsLearned: number;
  correctCount: number;
  wrongCount: number;
  totalTime: number;
}

export interface UserData {
  totalWords: number;
  masteredWords: string[];
  mistakes: MistakeRecord[];
  records: LearningRecord[];
  streak: number;
  lastStudyDate: string;
}

export type DictationMode = 'all' | 'category' | 'mistakes';

export interface DictationState {
  isPlaying: boolean;
  currentWordIndex: number;
  words: Word[];
  userInput: string;
  showResult: boolean;
  isCorrect: boolean | null;
  correctCount: number;
  wrongCount: number;
  mode: DictationMode;
  category: string;
  startTime: number | null;
}
