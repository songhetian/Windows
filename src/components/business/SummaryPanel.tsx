import React, { useState } from 'react';
import { useCalculationStore } from '../../store/calculationStore';
import { GlassCard, GlassButton } from '../ui/GlassBase';
import { Save, History, Search } from 'lucide-react';

export const SummaryPanel = () => {
  const { calculateTotal, saveToHistory, currentName, history, loadFromHistory } = useCalculationStore();
  const totals = calculateTotal();
  const [saveName, setSaveName] = useState('');

  return (
    <div className="w-96 h-full flex flex-col gap-6 p-6 border-l border-white/10">
      {/* 结算区 */}
      <GlassCard className="bg-blue-600/20 border-blue-500/30">
        <h3 className="text-white/60 text-xs uppercase tracking-tighter mb-4">实时精算结果</h3>
        <div className="space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-white/40">物料成本(含损耗)</span>
            <span className="text-white">¥{totals.baseTotal}</span>
          </div>
          <div className="flex justify-between text-lg font-bold">
            <span className="text-white/60">预计单价</span>
            <span className="text-blue-400">¥{totals.finalTotal}</span>
          </div>
        </div>
        
        <div className="mt-6 flex flex-col gap-2">
          <input
            placeholder="方案名称..."
            value={saveName}
            onChange={(e) => setSaveName(e.target.value)}
            className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none"
          />
          <GlassButton onClick={() => saveToHistory(saveName || '未命名方案')}>
            <Save className="w-4 h-4 mr-2 inline" /> 保存方案
          </GlassButton>
        </div>
      </GlassCard>

      {/* 历史记录快速搜索 */}
      <div className="flex-1 flex flex-col gap-4 overflow-hidden">
        <div className="flex items-center justify-between">
          <h3 className="text-white/60 text-xs uppercase flex items-center gap-2">
            <History className="w-4 h-4" /> 历史方案
          </h3>
          <Search className="w-3 h-3 text-white/40" />
        </div>
        
        <div className="flex-1 overflow-y-auto space-y-2 pr-2">
          {history.length === 0 ? (
            <p className="text-white/10 text-xs text-center py-8">暂无历史记录</p>
          ) : (
            history.map((record, idx) => (
              <div
                key={idx}
                onClick={() => loadFromHistory(record)}
                className="bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl p-3 cursor-pointer transition-all group"
              >
                <div className="flex justify-between mb-1">
                  <span className="text-sm text-white/80 group-hover:text-blue-400">{record.name}</span>
                  <span className="text-xs text-blue-500/80">¥{record.totalPrice}</span>
                </div>
                <p className="text-[10px] text-white/20 truncate">{record.description}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
