import React, { useState } from 'react';
import { useCalculationStore } from '../../store/calculationStore';
import { GlassCard, GlassButton } from '../ui/GlassBase';
import { GlassModal } from '../ui/GlassModal';
import { Save, History, Search, FileDown, Trash2 } from 'lucide-react';
import * as XLSX from 'xlsx';

export const SummaryPanel = () => {
  const { calculateTotal, saveToHistory, currentName, history, loadFromHistory, items, width, height, deleteHistory } = useCalculationStore();
  const totals = calculateTotal();
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [saveName, setSaveName] = useState('');

  const handleSave = async () => {
    if (!saveName.trim()) return;
    await saveToHistory(saveName);
    setIsSaveModalOpen(false);
    setSaveName('');
  };

  const handleExport = () => {
    const data = [
      ['MoserGlassPro 精算报表', '', '', ''],
      ['方案名称', currentName, '日期', new Date().toLocaleDateString()],
      ['尺寸规格', `${width} x ${height} mm`, '面积', `${totals.area} ㎡`],
      ['', '', '', ''],
      ['序号', '物料名称', '规格/单位', '单价', '数量', '损耗系数', '小计'],
      ...items.map((item, idx) => [
        idx + 1,
        item.name,
        item.categoryId === 3 ? 'm' : '㎡',
        item.guidePrice,
        item.quantity,
        item.lossRate,
        (item.guidePrice * item.quantity * (item.categoryId === 3 ? totals.perimeter : totals.area) * (item.lossRate || 1)).toFixed(2)
      ]),
      ['', '', '', '', '', '基础成本合计', totals.baseTotal],
      ['', '', '', '', '', '服务费(制作+安装)', totals.serviceTotal],
      ['', '', '', '', '', '最终预估单价', totals.finalTotal],
    ];

    const ws = XLSX.utils.aoa_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, '精算清单');
    XLSX.writeFile(wb, `${currentName || '玻璃精算方案'}.xlsx`);
  };

  return (
    <div className="w-96 h-full flex flex-col gap-6 p-6 border-l border-white/10">
      {/* 结算区 */}
      <GlassCard className="bg-blue-600/20 border-blue-500/30">
        <div className="flex justify-between items-start mb-4">
          <h3 className="text-white/60 text-xs uppercase tracking-tighter">实时精算结果</h3>
          <div className="flex gap-2">
            <button onClick={handleExport} className="p-2 hover:bg-white/10 rounded-full text-blue-400 transition-all" title="导出 Excel">
              <FileDown className="w-4 h-4" />
            </button>
          </div>
        </div>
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
        
        <div className="mt-6">
          <GlassButton className="w-full" onClick={() => setIsSaveModalOpen(true)}>
            <Save className="w-4 h-4 mr-2 inline" /> 保存方案记录
          </GlassButton>
        </div>
      </GlassCard>

      {/* 历史记录区 */}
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
            history.map((record) => (
              <div
                key={record.id}
                className="bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl p-3 cursor-pointer transition-all group relative"
              >
                <div onClick={() => loadFromHistory(record)}>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm text-white/80 group-hover:text-blue-400 font-medium">{record.name}</span>
                    <span className="text-xs text-blue-500/80 font-mono">¥{record.totalPrice}</span>
                  </div>
                  <p className="text-[10px] text-white/20 truncate pr-6">{record.description}</p>
                </div>
                <button 
                  onClick={(e) => { e.stopPropagation(); deleteHistory(record.id!); }}
                  className="absolute right-2 top-3 p-1 opacity-0 group-hover:opacity-100 hover:bg-red-500/20 rounded transition-all text-red-400"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* 保存方案模态框 */}
      <GlassModal
        isOpen={isSaveModalOpen}
        onClose={() => setIsSaveModalOpen(false)}
        title="保存精算方案"
        footer={
          <>
            <GlassButton variant="secondary" onClick={() => setIsSaveModalOpen(false)}>取消</GlassButton>
            <GlassButton onClick={handleSave}>确认保存</GlassButton>
          </>
        }
      >
        <div className="space-y-4">
          <p className="text-sm text-white/60">为当前组合命名，以便日后快速调取：</p>
          <input
            autoFocus
            placeholder="例如：5G+12A+5G 客厅大窗"
            value={saveName}
            onChange={(e) => setSaveName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSave()}
            className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500/50 transition-all"
          />
        </div>
      </GlassModal>
    </div>
  );
};