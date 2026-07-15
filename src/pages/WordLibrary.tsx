import { useState } from 'react';
import { Search, Grid3X3, List } from 'lucide-react';
import { words, wordCategories, getWordsByCategory } from '../data/words';
import { useAppStore } from '../store/appStore';
import WordCard from '../components/WordCard';
import AudioButton from '../components/AudioButton';

const WordLibrary = () => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const { masteredWords } = useAppStore();

  const filteredWords = getWordsByCategory(selectedCategory).filter(word => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      word.german.toLowerCase().includes(query) ||
      word.chinese.includes(query) ||
      (word.article && word.article.includes(query))
    );
  });

  const categoryWordCount = (catId: string) => {
    if (catId === 'all') return words.length;
    return words.filter(w => w.category === catId).length;
  };

  return (
    <div className="space-y-6">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#1e3a5f]">单词库</h1>
          <p className="text-gray-500 mt-1">浏览和学习德语 B1 常用单词</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setViewMode('grid')}
            className={`p-2 rounded-lg transition-colors ${
              viewMode === 'grid'
                ? 'bg-[#1e3a5f] text-white'
                : 'bg-white text-gray-500 hover:bg-gray-100'
            }`}
          >
            <Grid3X3 className="w-5 h-5" />
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`p-2 rounded-lg transition-colors ${
              viewMode === 'list'
                ? 'bg-[#1e3a5f] text-white'
                : 'bg-white text-gray-500 hover:bg-gray-100'
            }`}
          >
            <List className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* 搜索框 */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          placeholder="搜索德语单词或中文释义..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-200 focus:border-[#1e3a5f] focus:ring-2 focus:ring-[#1e3a5f]/20 outline-none transition-all bg-white shadow-sm"
        />
      </div>

      {/* 分类标签 */}
      <div className="flex flex-wrap gap-2">
        {wordCategories.map(cat => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
              selectedCategory === cat.id
                ? 'bg-[#1e3a5f] text-white shadow-md'
                : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
            }`}
          >
            {cat.name}
            <span className={`ml-2 ${selectedCategory === cat.id ? 'text-white/70' : 'text-gray-400'}`}>
              {categoryWordCount(cat.id)}
            </span>
          </button>
        ))}
      </div>

      {/* 单词列表统计 */}
      <div className="flex items-center justify-between text-sm text-gray-500">
        <span>共 {filteredWords.length} 个单词</span>
        {filteredWords.length > 0 && (
          <span>
            已掌握 {filteredWords.filter(w => masteredWords.includes(w.id)).length} / {filteredWords.length}
          </span>
        )}
      </div>

      {/* 单词展示 */}
      {filteredWords.length === 0 ? (
        <div className="bg-white rounded-xl shadow-md p-12 text-center">
          <p className="text-gray-500 text-lg">没有找到匹配的单词</p>
          <p className="text-gray-400 text-sm mt-2">试试其他关键词或分类</p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredWords.map(word => (
            <div key={word.id} className="relative">
              {masteredWords.includes(word.id) && (
                <span className="absolute -top-2 -right-2 z-10 bg-green-500 text-white text-xs px-2 py-1 rounded-full shadow-md">
                  已掌握
                </span>
              )}
              <WordCard word={word} />
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">单词</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">释义</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">分类</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">状态</th>
                <th className="text-right px-6 py-4 text-sm font-semibold text-gray-600">发音</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredWords.map(word => (
                <tr key={word.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <span className="font-bold text-[#1e3a5f]">
                      {word.article && <span className="text-[#d4a853] font-medium">{word.article} </span>}
                      {word.german}
                    </span>
                    {word.plural && (
                      <span className="text-xs text-gray-400 ml-2">die {word.plural}</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-gray-700">{word.chinese}</td>
                  <td className="px-6 py-4">
                    <span className="text-xs px-2 py-1 rounded-full bg-[#1e3a5f]/10 text-[#1e3a5f]">
                      {wordCategories.find(c => c.id === word.category)?.name}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {masteredWords.includes(word.id) ? (
                      <span className="text-xs px-2 py-1 rounded-full bg-green-100 text-green-700">
                        已掌握
                      </span>
                    ) : (
                      <span className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-600">
                        未掌握
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <AudioButton text={`${word.article || ''} ${word.german}`} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default WordLibrary;
