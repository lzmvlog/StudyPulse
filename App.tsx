
import React, { useState, useEffect, useCallback } from 'react';
import { StudyLog } from './types';
import { formatDate, calculateStreak } from './utils';
import ContributionGraph from './components/ContributionGraph';
import { getMotivationalQuote } from './services/gemini';
import { Calendar, Flame, BookOpen, Trophy, Plus, Check, X, ChevronLeft, ChevronRight, MessageSquareQuote } from 'lucide-react';

const App: React.FC = () => {
  const [logs, setLogs] = useState<Record<string, StudyLog>>({});
  const [selectedDate, setSelectedDate] = useState<string>(formatDate(new Date()));
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [quote, setQuote] = useState<string>("正在思考一句能触动你的话...");
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());

  // Load from local storage
  useEffect(() => {
    const saved = localStorage.getItem('study_pulse_logs');
    if (saved) {
      try {
        setLogs(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse logs", e);
      }
    }
  }, []);

  // Save to local storage
  useEffect(() => {
    localStorage.setItem('study_pulse_logs', JSON.stringify(logs));
  }, [logs]);

  // Fetch AI quote
  const fetchQuote = useCallback(async () => {
    const streak = calculateStreak(logs);
    const total = Object.values(logs).filter(l => l.status).length;
    const msg = await getMotivationalQuote(streak, total);
    setQuote(msg);
  }, [logs]);

  useEffect(() => {
    fetchQuote();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleStudy = (date: string, intensity: number = 3) => {
    setLogs(prev => {
      const current = prev[date];
      if (current?.status && current.intensity === intensity) {
        const newLogs = { ...prev };
        delete newLogs[date];
        return newLogs;
      }
      return {
        ...prev,
        [date]: {
          date,
          status: true,
          intensity: intensity
        }
      };
    });
  };

  const streak = calculateStreak(logs);
  const totalDays = Object.values(logs).filter(l => l.status).length;
  const isTodayLogged = !!logs[formatDate(new Date())]?.status;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <BookOpen className="text-white w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-800">StudyPulse</h1>
          </div>
          <button 
            onClick={() => { setSelectedDate(formatDate(new Date())); setIsModalOpen(true); }}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2 transition-colors shadow-md shadow-indigo-100"
          >
            <Plus className="w-4 h-4" />
            <span>今日打卡</span>
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8 space-y-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
            <div className="bg-orange-100 p-3 rounded-xl text-orange-600">
              <Flame className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">连续天数</p>
              <p className="text-2xl font-bold">{streak} <span className="text-sm font-normal text-gray-400">天</span></p>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
            <div className="bg-indigo-100 p-3 rounded-xl text-indigo-600">
              <Calendar className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">总打卡天数</p>
              <p className="text-2xl font-bold">{totalDays} <span className="text-sm font-normal text-gray-400">天</span></p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
            <div className="bg-yellow-100 p-3 rounded-xl text-yellow-600">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">年度目标</p>
              <p className="text-2xl font-bold">{Math.round((totalDays / 365) * 100)}%</p>
            </div>
          </div>
        </div>

        {/* AI Insight Card */}
        <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden group">
          <MessageSquareQuote className="absolute -right-4 -bottom-4 w-32 h-32 opacity-10 group-hover:scale-110 transition-transform duration-500" />
          <div className="relative z-10 space-y-2">
            <div className="flex items-center gap-2 text-indigo-100 text-sm font-semibold uppercase tracking-wider">
              <span>AI 激励</span>
              <div className="w-1 h-1 bg-indigo-100 rounded-full"></div>
              <button onClick={fetchQuote} className="hover:text-white transition-colors underline decoration-indigo-300">刷新</button>
            </div>
            <p className="text-lg font-medium leading-relaxed italic">
              "{quote}"
            </p>
          </div>
        </div>

        {/* Main Chart Section */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-indigo-500" />
              学习热力图
            </h2>
            <div className="flex items-center gap-2 bg-white rounded-lg border border-gray-100 p-1">
              <button 
                onClick={() => setCurrentYear(y => y - 1)}
                className="p-1.5 hover:bg-gray-50 rounded text-gray-500"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-sm font-semibold px-2">{currentYear}</span>
              <button 
                onClick={() => setCurrentYear(y => y + 1)}
                className="p-1.5 hover:bg-gray-50 rounded text-gray-500"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
          
          <ContributionGraph 
            logs={logs} 
            year={currentYear} 
            onSelectDate={(date) => {
              setSelectedDate(date);
              setIsModalOpen(true);
            }} 
          />
        </section>

        {/* Today Action Card */}
        {!isTodayLogged && (
          <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="bg-white p-3 rounded-full shadow-sm">
                <Plus className="w-6 h-6 text-indigo-600" />
              </div>
              <div>
                <h3 className="font-bold text-indigo-900">还没打卡吗？</h3>
                <p className="text-sm text-indigo-700">记录一下今天的学习进度，保持你的连胜记录！</p>
              </div>
            </div>
            <button 
              onClick={() => toggleStudy(formatDate(new Date()), 3)}
              className="w-full md:w-auto bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200"
            >
              一键学习打卡
            </button>
          </div>
        )}
      </main>

      {/* Manual Input Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
          <div className="relative bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-gray-50 flex items-center justify-between bg-indigo-50/50">
              <div>
                <h3 className="text-lg font-bold text-indigo-900">记录学习</h3>
                <p className="text-xs text-indigo-600 font-medium">{selectedDate}</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-white rounded-full transition-colors">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-4">学习强度</label>
                <div className="grid grid-cols-4 gap-3">
                  {[1, 2, 3, 4].map(level => (
                    <button
                      key={level}
                      onClick={() => toggleStudy(selectedDate, level)}
                      className={`h-12 rounded-xl border-2 flex items-center justify-center transition-all ${
                        logs[selectedDate]?.status && logs[selectedDate]?.intensity === level
                        ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg'
                        : 'border-gray-100 hover:border-indigo-200 text-gray-400'
                      }`}
                    >
                      {logs[selectedDate]?.status && logs[selectedDate]?.intensity === level ? (
                        <Check className="w-6 h-6" />
                      ) : (
                        <div className={`w-4 h-4 rounded-sm ${
                          level === 1 ? 'bg-green-200' :
                          level === 2 ? 'bg-green-400' :
                          level === 3 ? 'bg-green-600' : 'bg-green-800'
                        }`} />
                      )}
                    </button>
                  ))}
                </div>
                <div className="flex justify-between text-[10px] text-gray-400 mt-2 px-1">
                  <span>轻微阅读</span>
                  <span>深度钻研</span>
                </div>
              </div>

              <div className="flex gap-3">
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-3 px-4 rounded-xl border border-gray-200 text-gray-600 font-semibold hover:bg-gray-50 transition-colors"
                >
                  关闭
                </button>
                <button 
                  onClick={() => {
                    if (!logs[selectedDate]) toggleStudy(selectedDate, 3);
                    setIsModalOpen(false);
                  }}
                  className="flex-1 py-3 px-4 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-100"
                >
                  确定
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sticky Mobile Add Button */}
      <div className="fixed bottom-6 right-6 md:hidden">
         <button 
          onClick={() => { setSelectedDate(formatDate(new Date())); setIsModalOpen(true); }}
          className="bg-indigo-600 text-white w-14 h-14 rounded-full flex items-center justify-center shadow-2xl shadow-indigo-400 active:scale-90 transition-transform"
         >
           <Plus className="w-7 h-7" />
         </button>
      </div>
    </div>
  );
};

export default App;
