
import React from 'react';
import { formatDate, getDaysInYear, getWeeks } from '../utils';
import { StudyLog } from '../types';

interface ContributionGraphProps {
  logs: Record<string, StudyLog>;
  year: number;
  onSelectDate: (date: string) => void;
}

const ContributionGraph: React.FC<ContributionGraphProps> = ({ logs, year, onSelectDate }) => {
  const days = getDaysInYear(year);
  const weeks = getWeeks(days);
  const months = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'];
  const dayLabels = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

  const getIntensityClass = (dateStr: string) => {
    const log = logs[dateStr];
    if (!log || !log.status) return 'bg-gray-100';
    switch (log.intensity) {
      case 1: return 'bg-green-200';
      case 2: return 'bg-green-400';
      case 3: return 'bg-green-600';
      case 4: return 'bg-green-800';
      default: return 'bg-green-500';
    }
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 overflow-x-auto">
      <div className="min-w-[800px]">
        {/* Month labels */}
        <div className="flex text-xs text-gray-400 mb-2 ml-10">
          {months.map((month, idx) => (
            <div key={idx} className="flex-1 text-left">{month}</div>
          ))}
        </div>

        <div className="flex">
          {/* Day labels */}
          <div className="flex flex-col justify-between text-[10px] text-gray-400 mr-2 py-1 h-[112px]">
            {dayLabels.map((label, idx) => (
              <span key={idx} className={idx % 2 === 0 ? 'invisible' : ''}>{label}</span>
            ))}
          </div>

          {/* The Grid */}
          <div className="flex gap-1">
            {weeks.map((week, weekIdx) => (
              <div key={weekIdx} className="flex flex-col gap-1">
                {week.map((day, dayIdx) => {
                  if (!day) return <div key={dayIdx} className="w-3 h-3 rounded-sm bg-transparent" />;
                  const dateStr = formatDate(day);
                  const isToday = dateStr === formatDate(new Date());
                  
                  return (
                    <button
                      key={dayIdx}
                      onClick={() => onSelectDate(dateStr)}
                      className={`w-3 h-3 rounded-sm transition-all hover:ring-2 hover:ring-indigo-400 cursor-pointer ${getIntensityClass(dateStr)} ${isToday ? 'ring-1 ring-offset-1 ring-indigo-500' : ''}`}
                      title={`${dateStr}: ${logs[dateStr]?.status ? '已学习' : '未记录'}`}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
        
        <div className="flex justify-end items-center mt-4 gap-2 text-[10px] text-gray-400">
          <span>少</span>
          <div className="w-3 h-3 rounded-sm bg-gray-100" />
          <div className="w-3 h-3 rounded-sm bg-green-200" />
          <div className="w-3 h-3 rounded-sm bg-green-400" />
          <div className="w-3 h-3 rounded-sm bg-green-600" />
          <div className="w-3 h-3 rounded-sm bg-green-800" />
          <span>多</span>
        </div>
      </div>
    </div>
  );
};

export default ContributionGraph;
