import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { UserData, MistakeRecord, LearningRecord, Word } from '../types';

interface AppState extends UserData {
  addMistake: (wordId: string) => void;
  removeMistake: (wordId: string) => void;
  incrementMastered: (wordId: string) => void;
  addLearningRecord: (date: string, correct: number, wrong: number, time: number) => void;
  updateStreak: (today: string) => void;
  getMistakeWords: (allWords: Word[]) => Word[];
}

const initialState: UserData = {
  totalWords: 0,
  masteredWords: [],
  mistakes: [],
  records: [],
  streak: 0,
  lastStudyDate: '',
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...initialState,

      addMistake: (wordId: string) => {
        const { mistakes } = get();
        const today = new Date().toISOString().split('T')[0];
        const existing = mistakes.find(m => m.wordId === wordId);
        
        if (existing) {
          set({
            mistakes: mistakes.map(m =>
              m.wordId === wordId
                ? { ...m, wrongCount: m.wrongCount + 1, lastWrongDate: today }
                : m
            ),
          });
        } else {
          const newMistake: MistakeRecord = {
            wordId,
            wrongCount: 1,
            lastWrongDate: today,
            addedDate: today,
          };
          set({ mistakes: [...mistakes, newMistake] });
        }
      },

      removeMistake: (wordId: string) => {
        const { mistakes, masteredWords } = get();
        set({
          mistakes: mistakes.filter(m => m.wordId !== wordId),
          masteredWords: masteredWords.includes(wordId) ? masteredWords : [...masteredWords, wordId],
        });
      },

      incrementMastered: (wordId: string) => {
        const { masteredWords, totalWords } = get();
        if (!masteredWords.includes(wordId)) {
          set({
            masteredWords: [...masteredWords, wordId],
            totalWords: totalWords + 1,
          });
        }
      },

      addLearningRecord: (date: string, correct: number, wrong: number, time: number) => {
        const { records } = get();
        const wordsLearned = correct + wrong;
        const existingIndex = records.findIndex(r => r.date === date);
        
        if (existingIndex >= 0) {
          const updated = [...records];
          updated[existingIndex] = {
            ...updated[existingIndex],
            wordsLearned: updated[existingIndex].wordsLearned + wordsLearned,
            correctCount: updated[existingIndex].correctCount + correct,
            wrongCount: updated[existingIndex].wrongCount + wrong,
            totalTime: updated[existingIndex].totalTime + time,
          };
          set({ records: updated });
        } else {
          const newRecord: LearningRecord = {
            date,
            wordsLearned,
            correctCount: correct,
            wrongCount: wrong,
            totalTime: time,
          };
          set({ records: [...records, newRecord] });
        }
        
        get().updateStreak(date);
      },

      updateStreak: (today: string) => {
        const { lastStudyDate, streak } = get();
        
        if (lastStudyDate === today) {
          return;
        }
        
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split('T')[0];
        
        if (lastStudyDate === yesterdayStr || streak === 0) {
          set({ streak: streak + 1, lastStudyDate: today });
        } else {
          set({ streak: 1, lastStudyDate: today });
        }
      },

      getMistakeWords: (allWords: Word[]) => {
        const { mistakes } = get();
        return mistakes
          .map(m => allWords.find(w => w.id === m.wordId))
          .filter((w): w is Word => w !== undefined);
      },
    }),
    {
      name: 'deutsch-lernen-storage',
    }
  )
);
