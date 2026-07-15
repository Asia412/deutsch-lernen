import { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Volume2, ChevronRight, RotateCcw, Check, X, ArrowLeft, Shuffle } from 'lucide-react';
import { words, wordCategories, getWordsByCategory } from '../data/words';
import { useAppStore } from '../store/appStore';
import { useSpeech } from '../hooks/useSpeech';
import { Word, DictationMode } from '../types';

const Dictation = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const modeParam = searchParams.get('mode') as DictationMode | null;
  const categoryParam = searchParams.get('category');

  const { speak, isSpeaking } = useSpeech();
  const { addMistake, incrementMastered, addLearningRecord, getMistakeWords } = useAppStore();

  const [mode, setMode] = useState<DictationMode>(modeParam || 'all');
  const [category, setCategory] = useState(categoryParam || 'all');
  const [isStarted, setIsStarted] = useState(false);
  const [currentWords, setCurrentWords] = useState<Word[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userInput, setUserInput] = useState('');
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [isShuffled, setIsShuffled] = useState(true);

  const inputRef = useRef<HTMLInputElement>(null);

  const currentWord = currentWords[currentIndex];
  const totalWords = currentWords.length;
  const progress = totalWords > 0 ? ((currentIndex + (showResult ? 1 : 0)) / totalWords) * 100 : 0;
  const accuracy = correctCount + wrongCount > 0
    ? Math.round((correctCount / (correctCount + wrongCount)) * 100)
    : 0;

  // 初始化错题模式的单词
  useEffect(() => {
    if (mode === 'mistakes') {
      const mistakeWords = getMistakeWords(words);
      if (mistakeWords.length === 0) {
        // 如果没有错题，提示用户
      }
    }
  }, [mode, getMistakeWords]);

  const startPractice = () => {
    let practiceWords: Word[] = [];

    if (mode === 'all') {
      practiceWords = [...words];
    } else if (mode === 'category') {
      practiceWords = getWordsByCategory(category);
    } else if (mode === 'mistakes') {
      practiceWords = getMistakeWords(words);
    }

    if (practiceWords.length === 0) return;

    // 随机打乱顺序
    if (isShuffled) {
      practiceWords = practiceWords.sort(() => Math.random() - 0.5);
    }

    setCurrentWords(practiceWords);
    setCurrentIndex(0);
    setCorrectCount(0);
    setWrongCount(0);
    setIsStarted(true);
    setIsFinished(false);
    setShowResult(false);
    setIsCorrect(null);
    setUserInput('');
    setStartTime(Date.now());

    // 自动播放第一个单词
    setTimeout(() => {
      if (practiceWords[0]) {
        speak(`${practiceWords[0].article || ''} ${practiceWords[0].german}`);
        inputRef.current?.focus();
      }
    }, 500);
  };

  const checkAnswer = () => {
    if (!currentWord || showResult) return;

    const userAnswer = userInput.trim().toLowerCase();
    const correctAnswer = currentWord.german.toLowerCase();

    const correct = userAnswer === correctAnswer;
    setIsCorrect(correct);
    setShowResult(true);

    if (correct) {
      setCorrectCount(prev => prev + 1);
      incrementMastered(currentWord.id);
    } else {
      setWrongCount(prev => prev + 1);
      addMistake(currentWord.id);
    }
  };

  const nextWord = () => {
    if (currentIndex >= currentWords.length - 1) {
      // 练习结束
      setIsFinished(true);
      // 记录学习数据
      const endTime = Date.now();
      const duration = Math.round((endTime - (startTime || endTime)) / 60000);
      const today = new Date().toISOString().split('T')[0];
      addLearningRecord(today, correctCount, wrongCount, Math.max(duration, 1));
      return;
    }

    setCurrentIndex(prev => prev + 1);
    setUserInput('');
    setShowResult(false);
    setIsCorrect(null);

    setTimeout(() => {
      const nextWord = currentWords[currentIndex + 1];
      if (nextWord) {
        speak(`${nextWord.article || ''} ${nextWord.german}`);
        inputRef.current?.focus();
      }
    }, 300);
  };

  const replaySound = () => {
    if (currentWord) {
      speak(`${currentWord.article || ''} ${currentWord.german}`);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      if (showResult) {
        nextWord();
      } else {
        checkAnswer();
      }
    }
  };

  const restart = () => {
    setIsStarted(false);
    setIsFinished(false);
    setCurrentWords([]);
    setCurrentIndex(0);
    setUserInput('');
    setShowResult(false);
    setIsCorrect(null);
    setCorrectCount(0);
    setWrongCount(0);
  };

  const mistakeWords = mode === 'mistakes' ? getMistakeWords(words) : [];
  const canStart = mode === 'mistakes' ? mistakeWords.length > 0 : true;

  // 选择界面
  if (!isStarted) {
    return (
      <div className="space-y-8">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-500 hover:text-[#1e3a5f] transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          返回
        </button>

        <div className="bg-white rounded-2xl shadow-lg p-8">
          <h1 className="text-2xl font-bold text-[#1e3a5f] mb-2">听写练习</h1>
          <p className="text-gray-500 mb-8">听发音，拼写单词，检验你的德语水平！</p>

          <div className="space-y-6">
            {/* 练习模式选择 */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                选择练习模式
              </label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button
                  onClick={() => setMode('all')}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    mode === 'all'
                      ? 'border-[#1e3a5f] bg-[#1e3a5f]/5'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <p className="font-semibold text-[#1e3a5f]">全部单词</p>
                  <p className="text-sm text-gray-500 mt-1">{words.length} 个单词</p>
                </button>
                <button
                  onClick={() => setMode('category')}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    mode === 'category'
                      ? 'border-[#1e3a5f] bg-[#1e3a5f]/5'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <p className="font-semibold text-[#1e3a5f]">按分类</p>
                  <p className="text-sm text-gray-500 mt-1">选择特定主题</p>
                </button>
                <button
                  onClick={() => setMode('mistakes')}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    mode === 'mistakes'
                      ? 'border-[#1e3a5f] bg-[#1e3a5f]/5'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <p className="font-semibold text-[#1e3a5f]">错题复习</p>
                  <p className="text-sm text-gray-500 mt-1">{mistakeWords.length} 个错题</p>
                </button>
              </div>
            </div>

            {/* 分类选择 */}
            {mode === 'category' && (
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  选择单词分类
                </label>
                <div className="flex flex-wrap gap-2">
                  {wordCategories.filter(c => c.id !== 'all').map(cat => (
                    <button
                      key={cat.id}
                      onClick={() => setCategory(cat.id)}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                        category === cat.id
                          ? 'bg-[#1e3a5f] text-white'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 随机顺序 */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsShuffled(!isShuffled)}
                className={`w-12 h-6 rounded-full transition-colors ${
                  isShuffled ? 'bg-[#1e3a5f]' : 'bg-gray-300'
                } relative`}
              >
                <div
                  className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${
                    isShuffled ? 'translate-x-7' : 'translate-x-1'
                  }`}
                />
              </button>
              <span className="text-sm text-gray-600 flex items-center gap-2">
                <Shuffle className="w-4 h-4" />
                随机打乱顺序
              </span>
            </div>

            {/* 开始按钮 */}
            <button
              onClick={startPractice}
              disabled={!canStart}
              className="w-full py-4 bg-gradient-to-r from-[#1e3a5f] to-[#2a4a73] text-white rounded-xl font-semibold text-lg hover:shadow-lg transition-all hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
            >
              {mode === 'mistakes' && mistakeWords.length === 0
                ? '暂无错题，先去练习吧'
                : '开始练习'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 结果界面
  if (isFinished) {
    return (
      <div className="space-y-8">
        <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
          <div className="w-20 h-20 mx-auto bg-gradient-to-br from-[#d4a853] to-[#e8c170] rounded-full flex items-center justify-center mb-6 shadow-lg">
            <Check className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-[#1e3a5f] mb-2">练习完成！</h1>
          <p className="text-gray-500 mb-8">太棒了，继续保持学习的劲头！</p>

          <div className="grid grid-cols-3 gap-6 mb-8">
            <div className="bg-gray-50 rounded-xl p-4">
              <p className="text-3xl font-bold text-[#1e3a5f]">{correctCount + wrongCount}</p>
              <p className="text-sm text-gray-500 mt-1">总题数</p>
            </div>
            <div className="bg-green-50 rounded-xl p-4">
              <p className="text-3xl font-bold text-green-600">{correctCount}</p>
              <p className="text-sm text-gray-500 mt-1">答对</p>
            </div>
            <div className="bg-red-50 rounded-xl p-4">
              <p className="text-3xl font-bold text-red-500">{wrongCount}</p>
              <p className="text-sm text-gray-500 mt-1">答错</p>
            </div>
          </div>

          <div className="bg-[#1e3a5f]/5 rounded-xl p-6 mb-8">
            <p className="text-gray-500 text-sm">正确率</p>
            <p className="text-4xl font-bold text-[#1e3a5f] mt-1">{accuracy}%</p>
            <div className="h-2 bg-white rounded-full mt-3 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#d4a853] to-[#e8c170] rounded-full transition-all duration-700"
                style={{ width: `${accuracy}%` }}
              />
            </div>
          </div>

          <div className="flex gap-4">
            <button
              onClick={restart}
              className="flex-1 py-3 bg-white border-2 border-[#1e3a5f] text-[#1e3a5f] rounded-xl font-semibold hover:bg-[#1e3a5f]/5 transition-colors flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-5 h-5" />
              再来一次
            </button>
            <button
              onClick={() => navigate('/')}
              className="flex-1 py-3 bg-gradient-to-r from-[#1e3a5f] to-[#2a4a73] text-white rounded-xl font-semibold hover:shadow-lg transition-all"
            >
              返回首页
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 练习界面
  return (
    <div className="space-y-6">
      {/* 顶部进度条 */}
      <div className="bg-white rounded-xl shadow-md p-4">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm text-gray-500">
            第 {currentIndex + 1} / {totalWords} 题
          </span>
          <div className="flex items-center gap-4 text-sm">
            <span className="text-green-600 font-medium">✓ {correctCount}</span>
            <span className="text-red-500 font-medium">✗ {wrongCount}</span>
            <span className="text-gray-500">正确率 {accuracy}%</span>
          </div>
        </div>
        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#1e3a5f] to-[#2a4a73] rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* 主练习区域 */}
      <div className="bg-white rounded-2xl shadow-lg p-12">
        <div className="max-w-lg mx-auto text-center">
          {/* 播放按钮 */}
          <button
            onClick={replaySound}
            disabled={isSpeaking}
            className={`w-32 h-32 mx-auto rounded-full bg-gradient-to-br from-[#1e3a5f] to-[#2a4a73] text-white flex items-center justify-center shadow-xl hover:shadow-2xl transition-all hover:scale-105 active:scale-95 mb-8 ${
              isSpeaking ? 'animate-pulse' : ''
            }`}
          >
            <Volume2 className="w-16 h-16" />
          </button>

          <p className="text-gray-500 mb-6">点击播放发音，然后输入你听到的单词</p>

          {/* 输入框 */}
          <div className="relative mb-6">
            <input
              ref={inputRef}
              type="text"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={showResult}
              placeholder="输入德语单词..."
              className={`w-full text-center text-2xl py-4 px-6 border-2 rounded-xl outline-none transition-all ${
                showResult
                  ? isCorrect
                    ? 'border-green-500 bg-green-50 text-green-700'
                    : 'border-red-500 bg-red-50 text-red-700'
                  : 'border-gray-200 focus:border-[#1e3a5f] focus:ring-4 focus:ring-[#1e3a5f]/10'
              }`}
              autoComplete="off"
              spellCheck={false}
            />
            {showResult && (
              <div className={`absolute -bottom-8 left-1/2 transform -translate-x-1/2 flex items-center gap-2 text-sm font-medium ${
                isCorrect ? 'text-green-600' : 'text-red-500'
              }`}>
                {isCorrect ? (
                  <><Check className="w-4 h-4" /> 回答正确！</>
                ) : (
                  <><X className="w-4 h-4" /> 回答错误</>
                )}
              </div>
            )}
          </div>

          {/* 正确答案展示 */}
          {showResult && !isCorrect && currentWord && (
            <div className="bg-gray-50 rounded-xl p-4 mb-6 mt-12">
              <p className="text-sm text-gray-500 mb-1">正确答案</p>
              <p className="text-2xl font-bold text-[#1e3a5f]">
                {currentWord.article && (
                  <span className="text-[#d4a853]">{currentWord.article} </span>
                )}
                {currentWord.german}
              </p>
              <p className="text-gray-600 mt-1">{currentWord.chinese}</p>
              {currentWord.example && (
                <p className="text-sm text-gray-400 italic mt-2">
                  例句: {currentWord.example}
                </p>
              )}
            </div>
          )}

          {/* 中文提示（可选显示） */}
          {currentWord && (
            <p className="text-gray-400 text-sm mb-6">
              提示: {currentWord.chinese}
            </p>
          )}

          {/* 操作按钮 */}
          <div className="flex gap-4">
            {!showResult ? (
              <>
                <button
                  onClick={replaySound}
                  className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-colors flex items-center justify-center gap-2"
                >
                  <Volume2 className="w-5 h-5" />
                  再听一次
                </button>
                <button
                  onClick={checkAnswer}
                  disabled={!userInput.trim()}
                  className="flex-1 py-3 bg-gradient-to-r from-[#1e3a5f] to-[#2a4a73] text-white rounded-xl font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  提交答案
                </button>
              </>
            ) : (
              <button
                onClick={nextWord}
                className="w-full py-3 bg-gradient-to-r from-[#1e3a5f] to-[#2a4a73] text-white rounded-xl font-semibold hover:shadow-lg transition-all flex items-center justify-center gap-2"
              >
                {currentIndex >= totalWords - 1 ? '查看结果' : '下一题'}
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 退出按钮 */}
      <div className="text-center">
        <button
          onClick={restart}
          className="text-gray-400 hover:text-gray-600 text-sm transition-colors"
        >
          退出练习
        </button>
      </div>
    </div>
  );
};

export default Dictation;
