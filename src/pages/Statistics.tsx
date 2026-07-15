import { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Calendar, Target, TrendingUp, Award, Flame, Clock } from 'lucide-react';
import { useAppStore } from '../store/appStore';
import { words } from '../data/words';
import StatCard from '../components/StatCard';

const Statistics = () => {
  const { records, streak, masteredWords, mistakes, totalWords } = useAppStore();

  // 按日期排序的记录
  const sortedRecords = useMemo(() => {
    return [...records].sort((a, b) => a.date.localeCompare(b.date));
  }, [records]);

  // 最近7天的数据（用于图表）
  const last7DaysData = useMemo(() => {
    const result = [];
    const today = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const record = records.find(r => r.date === dateStr);
      
      result.push({
        date: dateStr.slice(5), // 只显示月-日
        wordsLearned: record?.wordsLearned || 0,
        correctCount: record?.correctCount || 0,
        wrongCount: record?.wrongCount || 0,
        accuracy: record && (record.correctCount + record.wrongCount) > 0
          ? Math.round((record.correctCount / (record.correctCount + record.wrongCount)) * 100)
          : 0,
      });
    }
    
    return result;
  }, [records]);

  // 总体统计
  const totalCorrect = records.reduce((sum, r) => sum + r.correctCount, 0);
  const totalWrong = records.reduce((sum, r) => sum + r.wrongCount, 0);
  const totalAttempts = totalCorrect + totalWrong;
  const overallAccuracy = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;
  const totalTime = records.reduce((sum, r) => sum + r.totalTime, 0);
  const studyDays = records.length;
  const totalWordsCount = words.length;
  const progressPercent = Math.round((masteredWords.length / totalWordsCount) * 100);

  return (
    <div className="space-y-6">
      {/* 页面标题 */}
      <div>
        <h1 className="text-2xl font-bold text-[#1e3a5f]">学习统计</h1>
        <p className="text-gray-500 mt-1">查看你的学习进度和数据统计</p>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="连续学习"
          value={`${streak} 天`}
          subtitle={streak > 0 ? '继续保持！' : '开始你的第一天'}
          icon={<Flame className="w-6 h-6" />}
          color="gold"
        />
        <StatCard
          title="已掌握单词"
          value={masteredWords.length}
          subtitle={`共 ${totalWordsCount} 个 (${progressPercent}%)`}
          icon={<Award className="w-6 h-6" />}
          color="blue"
        />
        <StatCard
          title="总正确率"
          value={`${overallAccuracy}%`}
          subtitle={`答对 ${totalCorrect} / ${totalAttempts}`}
          icon={<TrendingUp className="w-6 h-6" />}
          color="green"
        />
        <StatCard
          title="学习天数"
          value={studyDays}
          subtitle={`累计 ${totalTime} 分钟`}
          icon={<Calendar className="w-6 h-6" />}
          color="red"
        />
      </div>

      {/* 学习进度 */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-lg font-bold text-[#1e3a5f] mb-4">学习进度</h2>
        <div className="flex items-center gap-6">
          <div className="flex-1">
            <div className="h-4 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#1e3a5f] to-[#2a4a73] rounded-full transition-all duration-700"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <div className="flex justify-between mt-2 text-sm text-gray-500">
              <span>已掌握 {masteredWords.length} 个</span>
              <span>共 {totalWordsCount} 个</span>
            </div>
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold text-[#d4a853]">{progressPercent}%</p>
            <p className="text-sm text-gray-500">完成度</p>
          </div>
        </div>
      </div>

      {/* 图表区域 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 每日学习量 */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-lg font-bold text-[#1e3a5f] mb-4">每日学习单词数</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={last7DaysData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#9ca3af' }} />
                <YAxis tick={{ fontSize: 12, fill: '#9ca3af' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                  }}
                />
                <Bar dataKey="wordsLearned" name="学习单词数" fill="#1e3a5f" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-gray-400 mt-2 text-center">最近 7 天</p>
        </div>

        {/* 正确率趋势 */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-lg font-bold text-[#1e3a5f] mb-4">正确率趋势</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={last7DaysData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#9ca3af' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#9ca3af' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                  }}
                  formatter={(value: number) => [`${value}%`, '正确率']}
                />
                <Line
                  type="monotone"
                  dataKey="accuracy"
                  name="正确率"
                  stroke="#d4a853"
                  strokeWidth={2}
                  dot={{ fill: '#d4a853', strokeWidth: 2 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-gray-400 mt-2 text-center">最近 7 天</p>
        </div>
      </div>

      {/* 答对/答错对比 */}
      {totalAttempts > 0 && (
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-lg font-bold text-[#1e3a5f] mb-4">答题统计</h2>
          <div className="grid grid-cols-3 gap-6">
            <div className="text-center">
              <p className="text-4xl font-bold text-[#1e3a5f]">{totalAttempts}</p>
              <p className="text-sm text-gray-500 mt-2">总答题数</p>
            </div>
            <div className="text-center">
              <p className="text-4xl font-bold text-green-500">{totalCorrect}</p>
              <p className="text-sm text-gray-500 mt-2">答对</p>
            </div>
            <div className="text-center">
              <p className="text-4xl font-bold text-red-500">{totalWrong}</p>
              <p className="text-sm text-gray-500 mt-2">答错</p>
            </div>
          </div>
          <div className="mt-6 h-3 bg-gray-100 rounded-full overflow-hidden flex">
            <div
              className="h-full bg-green-500 transition-all duration-700"
              style={{ width: `${(totalCorrect / totalAttempts) * 100}%` }}
            />
            <div
              className="h-full bg-red-400 transition-all duration-700"
              style={{ width: `${(totalWrong / totalAttempts) * 100}%` }}
            />
          </div>
          <div className="flex justify-between mt-2 text-xs text-gray-500">
            <span className="text-green-600">正确 {overallAccuracy}%</span>
            <span className="text-red-500">错误 {100 - overallAccuracy}%</span>
          </div>
        </div>
      )}

      {/* 错题统计 */}
      {mistakes.length > 0 && (
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-lg font-bold text-[#1e3a5f] mb-4">错题概览</h2>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-3xl font-bold text-red-500">{mistakes.length}</p>
              <p className="text-sm text-gray-500 mt-1">待复习错题</p>
            </div>
            <div className="text-right">
              <p className="text-lg font-medium text-gray-700">
                错误率 {totalWrong > 0 ? Math.round((mistakes.length / totalWordsCount) * 100) : 0}%
              </p>
              <p className="text-sm text-gray-500 mt-1">
                占总单词数比例
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 无数据提示 */}
      {records.length === 0 && (
        <div className="bg-white rounded-xl shadow-md p-12 text-center">
          <Clock className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-medium text-gray-600 mb-2">还没有学习记录</h3>
          <p className="text-gray-400 mb-6">开始你的第一次听写练习吧！</p>
        </div>
      )}
    </div>
  );
};

export default Statistics;
