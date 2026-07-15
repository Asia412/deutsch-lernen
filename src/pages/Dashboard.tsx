import { useNavigate } from 'react-router-dom';
import { BookOpen, PenTool, AlertCircle, BarChart3, Flame, Target, Award, TrendingUp } from 'lucide-react';
import { useAppStore } from '../store/appStore';
import { words } from '../data/words';
import StatCard from '../components/StatCard';

const Dashboard = () => {
  const navigate = useNavigate();
  const { totalWords, streak, mistakes, records, masteredWords } = useAppStore();

  const today = new Date().toISOString().split('T')[0];
  const todayRecord = records.find(r => r.date === today);
  const todayCorrect = todayRecord?.correctCount || 0;
  const todayWrong = todayRecord?.wrongCount || 0;
  const todayTotal = todayCorrect + todayWrong;
  const todayAccuracy = todayTotal > 0 ? Math.round((todayCorrect / todayTotal) * 100) : 0;

  const totalWordsCount = words.length;
  const progressPercent = Math.round((masteredWords.length / totalWordsCount) * 100);

  // 计算总体正确率
  const totalCorrect = records.reduce((sum, r) => sum + r.correctCount, 0);
  const totalWrong = records.reduce((sum, r) => sum + r.wrongCount, 0);
  const totalAttempts = totalCorrect + totalWrong;
  const overallAccuracy = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;

  const quickActions = [
    {
      title: '开始听写',
      description: '练习单词拼写',
      icon: PenTool,
      path: '/dictation',
      color: 'from-blue-500 to-blue-600',
    },
    {
      title: '单词库',
      description: '浏览所有单词',
      icon: BookOpen,
      path: '/library',
      color: 'from-emerald-500 to-teal-500',
    },
    {
      title: '错题本',
      description: '复习易错单词',
      icon: AlertCircle,
      path: '/mistakes',
      color: 'from-rose-500 to-red-500',
      badge: mistakes.length,
    },
    {
      title: '学习统计',
      description: '查看学习进度',
      icon: BarChart3,
      path: '/statistics',
      color: 'from-amber-500 to-yellow-500',
    },
  ];

  return (
    <div className="space-y-8">
      {/* 欢迎区域 */}
      <div className="bg-gradient-to-r from-[#1e3a5f] to-[#2a4a73] rounded-2xl p-8 text-white shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Willkommen! 欢迎回来</h1>
            <p className="text-white/70 text-lg">继续你的德语学习之旅吧！</p>
            {streak > 0 && (
              <div className="flex items-center gap-2 mt-4">
                <Flame className="w-5 h-5 text-orange-400" />
                <span className="text-[#d4a853] font-medium">
                  已连续学习 {streak} 天
                </span>
              </div>
            )}
          </div>
          <div className="text-right">
            <div className="text-5xl font-bold text-[#d4a853]">{progressPercent}%</div>
            <p className="text-white/60 text-sm mt-1">学习进度</p>
          </div>
        </div>
        {/* 进度条 */}
        <div className="mt-6">
          <div className="h-3 bg-white/20 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#d4a853] to-[#e8c170] rounded-full transition-all duration-700"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <p className="text-xs text-white/50 mt-2">
            已掌握 {masteredWords.length} / {totalWordsCount} 个单词
          </p>
        </div>
      </div>

      {/* 今日数据 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="今日学习"
          value={todayTotal}
          subtitle="个单词"
          icon={<Target className="w-6 h-6" />}
          color="blue"
        />
        <StatCard
          title="今日正确率"
          value={`${todayAccuracy}%`}
          subtitle={todayTotal > 0 ? '继续保持' : '开始学习吧'}
          icon={<TrendingUp className="w-6 h-6" />}
          color="green"
        />
        <StatCard
          title="已掌握单词"
          value={masteredWords.length}
          subtitle={`共 ${totalWordsCount} 个`}
          icon={<Award className="w-6 h-6" />}
          color="gold"
        />
        <StatCard
          title="错题数量"
          value={mistakes.length}
          subtitle="需要复习"
          icon={<AlertCircle className="w-6 h-6" />}
          color="red"
        />
      </div>

      {/* 快速开始 */}
      <div>
        <h2 className="text-xl font-bold text-[#1e3a5f] mb-4">快速开始</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {quickActions.map(action => (
            <button
              key={action.path}
              onClick={() => navigate(action.path)}
              className="group bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 p-6 text-left hover:-translate-y-1"
            >
              <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${action.color} text-white flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform`}>
                <action.icon className="w-7 h-7" />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-[#1e3a5f]">{action.title}</h3>
                  <p className="text-sm text-gray-500 mt-1">{action.description}</p>
                </div>
                {action.badge !== undefined && action.badge > 0 && (
                  <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                    {action.badge}
                  </span>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* 总体数据 */}
      {totalAttempts > 0 && (
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold text-[#1e3a5f] mb-4">学习概览</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center">
              <p className="text-3xl font-bold text-[#1e3a5f]">{totalCorrect}</p>
              <p className="text-sm text-gray-500 mt-1">答对次数</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-[#ff6b6b]">{totalWrong}</p>
              <p className="text-sm text-gray-500 mt-1">答错次数</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-[#d4a853]">{records.length}</p>
              <p className="text-sm text-gray-500 mt-1">学习天数</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-[#4ecdc4]">{overallAccuracy}%</p>
              <p className="text-sm text-gray-500 mt-1">总正确率</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
