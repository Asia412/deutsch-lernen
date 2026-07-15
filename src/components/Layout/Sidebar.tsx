import { NavLink } from 'react-router-dom';
import { Home, BookOpen, PenTool, AlertCircle, BarChart3, BookMarked } from 'lucide-react';
import { useAppStore } from '../../store/appStore';

const navItems = [
  { path: '/', icon: Home, label: '首页' },
  { path: '/library', icon: BookOpen, label: '单词库' },
  { path: '/dictation', icon: PenTool, label: '听写练习' },
  { path: '/mistakes', icon: AlertCircle, label: '错题本' },
  { path: '/statistics', icon: BarChart3, label: '学习统计' },
];

const Sidebar = () => {
  const mistakes = useAppStore(state => state.mistakes);

  return (
    <aside className="w-64 bg-gradient-to-b from-[#1e3a5f] to-[#0f2744] text-white min-h-screen flex flex-col shadow-xl">
      <div className="p-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#d4a853] rounded-lg flex items-center justify-center">
            <BookMarked className="w-6 h-6 text-[#1e3a5f]" />
          </div>
          <div>
            <h1 className="text-xl font-bold">德语背单词</h1>
            <p className="text-xs text-white/60">Deutsch lernen</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {navItems.map(item => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                    isActive
                      ? 'bg-white/20 text-white shadow-lg'
                      : 'text-white/70 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <item.icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
                {item.path === '/mistakes' && mistakes.length > 0 && (
                  <span className="ml-auto bg-[#ff6b6b] text-white text-xs px-2 py-0.5 rounded-full">
                    {mistakes.length}
                  </span>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="p-4 border-t border-white/10">
        <div className="bg-white/5 rounded-lg p-4">
          <p className="text-sm text-white/60 mb-1">B1 级别词汇</p>
          <p className="text-lg font-semibold">120 个常用单词</p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
