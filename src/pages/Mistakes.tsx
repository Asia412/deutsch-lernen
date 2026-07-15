import { useNavigate } from 'react-router-dom';
import { AlertCircle, Trash2, Play, Volume2 } from 'lucide-react';
import { useAppStore } from '../store/appStore';
import { words, wordCategories } from '../data/words';
import AudioButton from '../components/AudioButton';

const Mistakes = () => {
  const navigate = useNavigate();
  const { mistakes, removeMistake, getMistakeWords } = useAppStore();

  const mistakeWords = getMistakeWords(words);

  // 按错误次数排序
  const sortedMistakes = [...mistakes].sort((a, b) => b.wrongCount - a.wrongCount);

  const getWordInfo = (wordId: string) => {
    return words.find(w => w.id === wordId);
  };

  const getCategoryName = (categoryId: string) => {
    return wordCategories.find(c => c.id === categoryId)?.name || categoryId;
  };

  if (mistakes.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#1e3a5f]">错题本</h1>
          <p className="text-gray-500 mt-1">复习你答错的单词，巩固薄弱环节</p>
        </div>

        <div className="bg-white rounded-2xl shadow-md p-12 text-center">
          <div className="w-20 h-20 mx-auto bg-green-100 rounded-full flex items-center justify-center mb-6">
            <AlertCircle className="w-10 h-10 text-green-500" />
          </div>
          <h2 className="text-xl font-bold text-[#1e3a5f] mb-2">太棒了！</h2>
          <p className="text-gray-500 mb-6">你的错题本是空的，继续保持！</p>
          <button
            onClick={() => navigate('/dictation')}
            className="px-6 py-3 bg-gradient-to-r from-[#1e3a5f] to-[#2a4a73] text-white rounded-xl font-semibold hover:shadow-lg transition-all"
          >
            开始练习
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#1e3a5f]">错题本</h1>
          <p className="text-gray-500 mt-1">共 {mistakes.length} 个错题需要复习</p>
        </div>
        <button
          onClick={() => navigate('/dictation?mode=mistakes')}
          className="px-6 py-3 bg-gradient-to-r from-[#1e3a5f] to-[#2a4a73] text-white rounded-xl font-semibold hover:shadow-lg transition-all flex items-center gap-2"
        >
          <Play className="w-5 h-5" />
          开始错题复习
        </button>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl shadow-md p-4">
          <p className="text-sm text-gray-500">错题总数</p>
          <p className="text-2xl font-bold text-[#1e3a5f] mt-1">{mistakes.length}</p>
        </div>
        <div className="bg-white rounded-xl shadow-md p-4">
          <p className="text-sm text-gray-500">错误次数最多</p>
          <p className="text-2xl font-bold text-red-500 mt-1">
            {sortedMistakes[0]?.wrongCount || 0} 次
          </p>
        </div>
        <div className="bg-white rounded-xl shadow-md p-4">
          <p className="text-sm text-gray-500">最近错误</p>
          <p className="text-2xl font-bold text-[#d4a853] mt-1">
            {sortedMistakes[0] ? getWordInfo(sortedMistakes[0].wordId)?.german : '-'}
          </p>
        </div>
      </div>

      {/* 错题列表 */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">单词</th>
              <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">释义</th>
              <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">分类</th>
              <th className="text-center px-6 py-4 text-sm font-semibold text-gray-600">错误次数</th>
              <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">最近错误</th>
              <th className="text-right px-6 py-4 text-sm font-semibold text-gray-600">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {sortedMistakes.map(mistake => {
              const word = getWordInfo(mistake.wordId);
              if (!word) return null;

              return (
                <tr key={mistake.wordId} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-[#1e3a5f]">
                        {word.article && (
                          <span className="text-[#d4a853] font-medium">{word.article} </span>
                        )}
                        {word.german}
                      </span>
                      <AudioButton text={`${word.article || ''} ${word.german}`} size="sm" />
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-700">{word.chinese}</td>
                  <td className="px-6 py-4">
                    <span className="text-xs px-2 py-1 rounded-full bg-[#1e3a5f]/10 text-[#1e3a5f]">
                      {getCategoryName(word.category)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="text-red-500 font-bold">{mistake.wrongCount}</span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {mistake.lastWrongDate}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => removeMistake(mistake.wordId)}
                      className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                      title="已掌握，移出错题本"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* 提示信息 */}
      <div className="bg-[#d4a853]/10 border border-[#d4a853]/30 rounded-xl p-4">
        <p className="text-sm text-[#1e3a5f]">
          💡 <strong>学习小贴士：</strong> 建议每天复习错题本中的单词，直到完全掌握后再移除。重复是记忆的关键！
        </p>
      </div>
    </div>
  );
};

export default Mistakes;
