
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { StudyLog, StudyGoal, GoalType } from './types';
import { formatDate, calculateStreak } from './utils';
import ContributionGraph from './components/ContributionGraph';
import { getMotivationalQuote } from './services/gemini';
import { 
  Calendar, Flame, BookOpen, Trophy, Plus, Check, X, 
  ChevronLeft, ChevronRight, MessageSquareQuote, Download, 
  Clock, Target, Settings2, Sparkles, TrendingUp, Star
} from 'lucide-react';

const App: React.FC = () => {
  const [logs, setLogs] = useState<Record<string, StudyLog>>({});
  const [goal, setGoal] = useState<StudyGoal>({ type: 'daily', targetMinutes: 60 });
  const [selectedDate, setSelectedDate] = useState<string>(formatDate(new Date()));
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false); // 成功动效状态
  const [quote, setQuote] = useState<string>("正在思考一句能触动你的话...");
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  
  // Modal State for adding/editing logs
  const [tempDuration, setTempDuration] = useState<number>(30);
  const [tempIntensity, setTempIntensity] = useState<number>(3);

  // Load from local storage
  useEffect(() => {
    const savedLogs = localStorage.getItem('study_pulse_logs');
    if (savedLogs) {
      try { setLogs(JSON.parse(savedLogs)); } catch (e) { console.error(e); }
    }
    const savedGoal = localStorage.getItem('study_pulse_goal');
    if (savedGoal) {
      try { setGoal(JSON.parse(savedGoal)); } catch (e) { console.error(e); }
    }
  }, []);

  // Save to local storage
  useEffect(() => {
    localStorage.setItem('study_pulse_logs', JSON.stringify(logs));
  }, [logs]);

  useEffect(() => {
    localStorage.setItem('study_pulse_goal', JSON.stringify(goal));
  }, [goal]);

  // Sync log modal state
  useEffect(() => {
    if (isModalOpen) {
      const existing = logs[selectedDate];
      if (existing) {
        setTempDuration(existing.duration || 30);
        setTempIntensity(existing.intensity || 3);
      } else {
        setTempDuration(30);
        setTempIntensity(3);
      }
    }
  }, [isModalOpen, selectedDate, logs]);

  // Fetch AI quote
  const fetchQuote = useCallback(async () => {
    const streakValue = calculateStreak(logs);
    const total = Object.values(logs).filter(l => l.status).length;
    const msg = await getMotivationalQuote(streakValue, total);
    setQuote(msg);
  }, [logs]);

  useEffect(() => {
    fetchQuote();
  }, [fetchQuote]);

  // Goal calculations
  const goalProgress = useMemo(() => {
    const todayStr = formatDate(new Date());
    if (goal.type === 'daily') {
      const todayDuration = logs[todayStr]?.duration || 0;
      return {
        current: todayDuration,
        percent: Math.min(100, Math.round((todayDuration / goal.targetMinutes) * 100)),
        remaining: Math.max(0, goal.targetMinutes - todayDuration)
      };
    } else {
      let weeklySum = 0;
      const d = new Date();
      const day = d.getDay();
      const diff = d.getDate() - day + (day === 0 ? -6 : 1);
      const monday = new Date(d.setDate(diff));
      
      Object.keys(logs).forEach(dateKey => {
        const logDate = new Date(dateKey);
        if (logDate >= monday && logs[dateKey].status) {
          weeklySum += logs[dateKey].duration;
        }
      });

      return {
        current: weeklySum,
        percent: Math.min(100, Math.round((weeklySum / goal.targetMinutes) * 100)),
        remaining: Math.max(0, goal.targetMinutes - weeklySum)
      };
    }
  }, [logs, goal]);

  const saveStudy = (date: string, duration: number, intensity: number) => {
    setLogs(prev => ({
      ...prev,
      [date]: { date, status: true, intensity, duration }
    }));
    setIsModalOpen(false);
    
    // 触发成功动效
    setShowSuccess(true);
    setTimeout(() => {
      setShowSuccess(false);
      fetchQuote(); // 重新生成激励语
    }, 2500);
  };

  const deleteEntry = (date: string) => {
    setLogs(prev => {
      const next = { ...prev };
      delete next[date];
      return next;
    });
    setIsModalOpen(false);
  };

  const exportToJson = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(logs, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `study_pulse_backup.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const streakValue = calculateStreak(logs);
  const totalDays = Object.values(logs).filter(l => l.status).length;
  const totalMinutes = Object.values(logs).reduce((acc, log) => acc + (log.duration || 0), 0);
  const totalHours = (totalMinutes / 60).toFixed(1);
  const isTodayLogged = !!logs[formatDate(new Date())]?.status;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-24 md:pb-20 overflow-x-hidden">
      {/* 成功打卡动效 Overlay */}
      {showSuccess && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none">
          <div className="absolute inset-0 bg-white/40 backdrop-blur-[2px] animate-in fade-in duration-500" />
          
          {/* 星光粒子 - 简单的纯 CSS 实现 */}
          <div className="absolute inset-0 overflow-hidden">
            {[...Array(12)].map((_, i) => (
              <div 
                key={i}
                className="absolute left-1/2 top-1/2 text-yellow-400 animate-out fade-out slide-out-to-top-full duration-1000"
                style={{
                  transform: `translate(-50%, -50%) rotate(${i * 30}deg) translateY(-80px)`,
                  animationDelay: `${Math.random() * 0.5}s`,
                  animationFillMode: 'forwards'
                }}
              >
                <Star className="w-6 h-6 fill-current" />
              </div>
            ))}
          </div>

          {/* 成功卡片 */}
          <div className="relative bg-white rounded-3xl p-8 shadow-2xl border border-indigo-100 flex flex-col items-center gap-4 animate-in zoom-in bounce-in duration-500">
            <div className="bg-green-100 p-4 rounded-full text-green-600 animate-pulse">
              <Check className="w-10 h-10 stroke-[3]" />
            </div>
            <div className="text-center">
              <h2 className="text-2xl font-black text-slate-800">打卡成功!</h2>
              <p className="text-gray-500 font-medium">离梦想又近了一步 ✨</p>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-gray-100 sticky top-0 z-10 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 h-14 md:h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-1.5 md:p-2 rounded-lg">
              <BookOpen className="text-white w-4 h-4 md:w-5 md:h-5" />
            </div>
            <h1 className="text-lg md:text-xl font-bold tracking-tight text-slate-800">StudyPulse</h1>
          </div>
          <div className="flex items-center gap-1 md:gap-2">
            <button onClick={exportToJson} className="p-2 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors">
              <Download className="w-5 h-5" />
            </button>
            <button 
              onClick={() => { setSelectedDate(formatDate(new Date())); setIsModalOpen(true); }}
              className="hidden md:flex bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-full text-sm font-medium items-center gap-2 transition-colors shadow-md shadow-indigo-100"
            >
              <Plus className="w-4 h-4" />
              <span>今日打卡</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6 md:py-8 space-y-6 md:space-y-8">
        
        {/* Goal Progress Card */}
        <section className={`bg-white rounded-3xl p-5 md:p-8 shadow-sm border border-gray-100 overflow-hidden relative transition-all duration-500 ${showSuccess ? 'scale-[1.02] border-indigo-300' : ''}`}>
          <div className="absolute top-0 right-0 p-4">
            <button 
              onClick={() => setIsGoalModalOpen(true)}
              className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition-all"
            >
              <Settings2 className="w-5 h-5" />
            </button>
          </div>
          
          <div className="flex flex-col md:flex-row items-center gap-6 md:gap-10">
            {/* Circular Progress */}
            <div className="relative flex items-center justify-center shrink-0">
              <svg className="w-32 h-32 md:w-40 md:h-40 transform -rotate-90">
                <circle cx="50%" cy="50%" r="45%" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-gray-100" />
                <circle 
                  cx="50%" cy="50%" r="45%" stroke="currentColor" strokeWidth="8" fill="transparent" 
                  strokeDasharray={`${2 * Math.PI * 45}%`} 
                  strokeDashoffset={`${2 * Math.PI * 45 * (1 - goalProgress.percent / 100)}%`}
                  className={`text-indigo-600 transition-all duration-1000 ease-out stroke-round ${showSuccess ? 'animate-pulse' : ''}`}
                  style={{ strokeLinecap: 'round' }}
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className={`text-2xl md:text-3xl font-black text-indigo-900 transition-transform ${showSuccess ? 'scale-125' : ''}`}>
                  {goalProgress.percent}%
                </span>
                <span className="text-[10px] md:text-xs text-indigo-400 font-bold uppercase tracking-widest">完成度</span>
              </div>
            </div>

            <div className="flex-1 space-y-4 text-center md:text-left">
              <div>
                <div className="flex items-center justify-center md:justify-start gap-2 mb-1">
                  <Target className="w-5 h-5 text-indigo-500" />
                  <h2 className="text-xl font-bold text-slate-800">
                    {goal.type === 'daily' ? '每日' : '每周'}学习目标
                  </h2>
                </div>
                <p className="text-gray-500 text-sm">
                  目标: <span className="font-semibold text-slate-700">{goal.targetMinutes} 分钟</span> 
                  {goal.type === 'weekly' && ' (本周)'}
                </p>
              </div>

              <div className="bg-slate-50 rounded-2xl p-4 inline-block md:block w-full">
                <div className="flex flex-wrap justify-center md:justify-start gap-4">
                  <div className="flex flex-col">
                    <span className="text-xs text-gray-400 font-medium">当前已学</span>
                    <span className={`text-lg font-bold text-slate-800 transition-all ${showSuccess ? 'text-indigo-600 scale-110' : ''}`}>
                      {goalProgress.current} 分钟
                    </span>
                  </div>
                  <div className="w-px h-8 bg-gray-200 hidden md:block"></div>
                  <div className="flex flex-col">
                    <span className="text-xs text-gray-400 font-medium">剩余目标</span>
                    <span className={`text-lg font-bold ${goalProgress.remaining > 0 ? 'text-indigo-600' : 'text-green-600'}`}>
                      {goalProgress.remaining > 0 ? `${goalProgress.remaining} 分钟` : '已达成！'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-center md:justify-start gap-2 text-sm">
                {goalProgress.percent >= 100 ? (
                  <div className="flex items-center gap-1.5 text-green-600 font-bold animate-bounce">
                    <Trophy className="w-4 h-4" />
                    <span>目标达成！你真棒！</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5 text-indigo-500 font-medium">
                    <Sparkles className={`w-4 h-4 ${showSuccess ? 'animate-spin' : ''}`} />
                    <span>再坚持 {goalProgress.remaining} 分钟就能完成目标哦！</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6">
          <div className={`bg-white p-4 md:p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row items-start md:items-center gap-2 md:gap-4 transition-all duration-300 ${showSuccess ? 'translate-y-[-4px]' : ''}`}>
            <div className="bg-orange-100 p-2 md:p-3 rounded-xl text-orange-600">
              <Flame className={`w-5 h-5 md:w-6 md:h-6 ${showSuccess ? 'animate-bounce' : ''}`} />
            </div>
            <div>
              <p className="text-[10px] md:text-sm text-gray-400 font-medium uppercase tracking-wider">连续天数</p>
              <p className="text-xl md:text-2xl font-bold">{streakValue} <span className="text-xs font-normal text-gray-400">天</span></p>
            </div>
          </div>
          <div className="bg-white p-4 md:p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row items-start md:items-center gap-2 md:gap-4">
            <div className="bg-indigo-100 p-2 md:p-3 rounded-xl text-indigo-600">
              <Calendar className="w-5 h-5 md:w-6 md:h-6" />
            </div>
            <div>
              <p className="text-[10px] md:text-sm text-gray-400 font-medium uppercase tracking-wider">累计学习</p>
              <p className="text-xl md:text-2xl font-bold">{totalDays} <span className="text-xs font-normal text-gray-400">天</span></p>
            </div>
          </div>
          <div className="bg-white p-4 md:p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row items-start md:items-center gap-2 md:gap-4">
            <div className="bg-green-100 p-2 md:p-3 rounded-xl text-green-600">
              <Clock className="w-5 h-5 md:w-6 md:h-6" />
            </div>
            <div>
              <p className="text-[10px] md:text-sm text-gray-400 font-medium uppercase tracking-wider">学习时长</p>
              <p className="text-xl md:text-2xl font-bold">{totalHours} <span className="text-xs font-normal text-gray-400">小时</span></p>
            </div>
          </div>
          <div className="bg-white p-4 md:p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row items-start md:items-center gap-2 md:gap-4">
            <div className="bg-yellow-100 p-2 md:p-3 rounded-xl text-yellow-600">
              <TrendingUp className="w-5 h-5 md:w-6 md:h-6" />
            </div>
            <div>
              <p className="text-[10px] md:text-sm text-gray-400 font-medium uppercase tracking-wider">年度进度</p>
              <p className="text-xl md:text-2xl font-bold">{Math.min(100, Math.round((totalDays / 365) * 100))}%</p>
            </div>
          </div>
        </div>

        {/* AI Insight Card */}
        <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl p-5 md:p-6 text-white shadow-lg relative overflow-hidden group">
          <MessageSquareQuote className="absolute -right-4 -bottom-4 w-24 md:w-32 h-24 md:h-32 opacity-10 group-hover:scale-110 transition-transform duration-500" />
          <div className="relative z-10 space-y-2">
            <div className="flex items-center justify-between text-indigo-100 text-[10px] md:text-xs font-bold uppercase tracking-widest">
              <div className="flex items-center gap-1.5">
                <span>AI 激励导师</span>
                <div className="w-1 h-1 bg-indigo-100/50 rounded-full"></div>
              </div>
              <button onClick={fetchQuote} className="hover:text-white transition-colors underline decoration-indigo-300">刷新灵感</button>
            </div>
            <p className="text-base md:text-lg font-medium leading-relaxed italic">"{quote}"</p>
          </div>
        </div>

        {/* Heatmap Section */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base md:text-lg font-bold text-slate-800 flex items-center gap-2">
              <Calendar className="w-4 h-4 md:w-5 md:h-5 text-indigo-500" />
              学习热力图
            </h2>
            <div className="flex items-center gap-1 bg-white rounded-lg border border-gray-100 p-0.5 md:p-1">
              <button onClick={() => setCurrentYear(y => y - 1)} className="p-1 hover:bg-gray-50 rounded text-gray-400"><ChevronLeft className="w-4 h-4" /></button>
              <span className="text-xs md:text-sm font-semibold px-1 md:px-2">{currentYear}</span>
              <button onClick={() => setCurrentYear(y => y + 1)} className="p-1 hover:bg-gray-50 rounded text-gray-400"><ChevronRight className="w-4 h-4" /></button>
            </div>
          </div>
          <ContributionGraph logs={logs} year={currentYear} onSelectDate={(date) => { setSelectedDate(date); setIsModalOpen(true); }} />
        </section>

        {!isTodayLogged && (
          <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-5 md:p-6 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4 text-center md:text-left">
              <div className="bg-white p-3 rounded-full shadow-sm hidden md:block"><Plus className="w-6 h-6 text-indigo-600" /></div>
              <div>
                <h3 className="font-bold text-indigo-900 text-base">开启今日学习之旅</h3>
                <p className="text-xs md:text-sm text-indigo-700/80">记录今天的努力，离目标更近一步。</p>
              </div>
            </div>
            <button onClick={() => { setSelectedDate(formatDate(new Date())); setIsModalOpen(true); }} className="w-full md:w-auto bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-indigo-700 active:scale-95 transition-all shadow-lg shadow-indigo-200 text-sm md:text-base">打卡记录</button>
          </div>
        )}
      </main>

      {/* Goal Settings Modal */}
      {isGoalModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsGoalModalOpen(false)} />
          <div className="relative bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-gray-50 flex items-center justify-between bg-indigo-50">
              <h3 className="text-lg font-bold text-indigo-900">设定学习目标</h3>
              <button onClick={() => setIsGoalModalOpen(false)} className="p-2 hover:bg-white rounded-full"><X className="w-5 h-5 text-gray-500" /></button>
            </div>
            <div className="p-6 space-y-6">
              <div className="space-y-3">
                <label className="text-sm font-semibold text-gray-700">目标类型</label>
                <div className="grid grid-cols-2 gap-2">
                  <button 
                    onClick={() => setGoal(prev => ({ ...prev, type: 'daily' }))}
                    className={`py-2.5 rounded-xl border-2 font-bold transition-all ${goal.type === 'daily' ? 'bg-indigo-600 border-indigo-600 text-white' : 'border-gray-100 text-gray-400'}`}
                  >每日目标</button>
                  <button 
                    onClick={() => setGoal(prev => ({ ...prev, type: 'weekly' }))}
                    className={`py-2.5 rounded-xl border-2 font-bold transition-all ${goal.type === 'weekly' ? 'bg-indigo-600 border-indigo-600 text-white' : 'border-gray-100 text-gray-400'}`}
                  >每周目标</button>
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-semibold text-gray-700">目标时长</label>
                  <span className="text-indigo-600 font-black">{goal.targetMinutes} 分钟</span>
                </div>
                <input 
                  type="range" min="15" max={goal.type === 'daily' ? 480 : 3360} step="15"
                  value={goal.targetMinutes} onChange={(e) => setGoal(prev => ({ ...prev, targetMinutes: parseInt(e.target.value) }))}
                  className="w-full h-2 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
              </div>
              <button 
                onClick={() => setIsGoalModalOpen(false)}
                className="w-full py-4 rounded-2xl bg-indigo-600 text-white font-bold hover:bg-indigo-700 shadow-xl shadow-indigo-100 transition-all"
              >
                保存设置
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Manual Input Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
          <div className="relative bg-white rounded-t-3xl md:rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl animate-in slide-in-from-bottom md:slide-in-from-bottom-0 md:zoom-in-95 duration-300">
            <div className="p-5 md:p-6 border-b border-gray-50 flex items-center justify-between bg-indigo-50/50">
              <div>
                <h3 className="text-lg font-bold text-indigo-900">记录学习</h3>
                <p className="text-xs text-indigo-600 font-medium">{selectedDate}</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-white rounded-full transition-colors"><X className="w-5 h-5 text-gray-500" /></button>
            </div>
            <div className="p-5 md:p-6 space-y-6">
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-semibold text-gray-700 flex items-center gap-1"><Clock className="w-4 h-4 text-indigo-500" />学习时长</label>
                  <span className="text-indigo-600 font-bold bg-indigo-50 px-2 py-1 rounded-md text-sm">{tempDuration} 分钟</span>
                </div>
                <input type="range" min="5" max="480" step="5" value={tempDuration} onChange={(e) => setTempDuration(parseInt(e.target.value))} className="w-full h-2 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-indigo-600" />
                <div className="flex justify-between text-[10px] text-gray-400 px-1 font-medium"><span>5m</span><span>1h</span><span>2h</span><span>4h</span><span>8h</span></div>
              </div>
              <div className="space-y-3">
                <label className="block text-sm font-semibold text-gray-700">专注程度 (强度)</label>
                <div className="grid grid-cols-4 gap-3">
                  {[1, 2, 3, 4].map(level => (
                    <button key={level} onClick={() => setTempIntensity(level)} className={`h-12 rounded-xl border-2 flex items-center justify-center transition-all ${tempIntensity === level ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg' : 'border-gray-100 hover:border-indigo-100 text-gray-400'}`}>
                      {tempIntensity === level ? <Check className="w-5 h-5" /> : <div className={`w-4 h-4 rounded-sm ${level === 1 ? 'bg-green-200' : level === 2 ? 'bg-green-400' : level === 3 ? 'bg-green-600' : level === 4 ? 'bg-green-800' : 'bg-green-500'}`} />}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex flex-col gap-3 pb-4 md:pb-0">
                <button onClick={() => saveStudy(selectedDate, tempDuration, tempIntensity)} className="w-full py-3.5 md:py-3 px-4 rounded-xl bg-indigo-600 text-white font-bold hover:bg-indigo-700 active:scale-95 transition-all shadow-lg shadow-indigo-100">确认保存</button>
                {logs[selectedDate] && <button onClick={() => deleteEntry(selectedDate)} className="w-full py-2 px-4 rounded-xl text-red-500 text-xs font-semibold hover:bg-red-50 transition-colors">删除此记录</button>}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating Action Button */}
      <div className="fixed bottom-6 right-6 md:hidden z-30">
         <button onClick={() => { setSelectedDate(formatDate(new Date())); setIsModalOpen(true); }} className="bg-indigo-600 text-white w-14 h-14 rounded-full flex items-center justify-center shadow-2xl shadow-indigo-400 active:scale-90 transition-transform"><Plus className="w-7 h-7" /></button>
      </div>
    </div>
  );
};

export default App;
