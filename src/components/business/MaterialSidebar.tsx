import React from 'react';
import { useCalculationStore } from '../../store/calculationStore';
import { GlassCard } from '../ui/GlassBase';
import { Search, Layers, Wind, Zap } from 'lucide-react';

const CATEGORY_ICONS: any = {
  'GLASS_BASE': <Layers className="w-4 h-4" />,
  'SPACER': <Zap className="w-4 h-4" />,
  'GAS': <Wind className="w-4 h-4" />,
};

export const MaterialSidebar = () => {
  const addItem = useCalculationStore((state) => state.addItem);
  
  // 模拟数据 (后续通过 react-query 从 sqlite 获取)
  const mockMaterials = [
    { id: 1, name: '5mm 钢化', guidePrice: 132, categoryType: 'GLASS_BASE', lossRate: 1.03 },
    { id: 2, name: '6mm 钢化', guidePrice: 156, categoryType: 'GLASS_BASE', lossRate: 1.03 },
    { id: 3, name: '12A铝条', guidePrice: 108, categoryType: 'SPACER', lossRate: 1.13 },
    { id: 4, name: '12A暖边条', guidePrice: 192, categoryType: 'SPACER', lossRate: 1.13 },
    { id: 5, name: '氩气', guidePrice: 25, categoryType: 'GAS', lossRate: 1.0 },
  ];

  return (
    <div className="w-80 h-full flex flex-col gap-4 p-4 border-r border-white/10">
      <div className="relative">
        <Search className="absolute left-3 top-2.5 w-4 h-4 text-white/40" />
        <input
          placeholder="搜索物料..."
          className="w-full bg-white/5 border border-white/10 rounded-xl py-2 pl-10 pr-4 text-white text-sm focus:outline-none focus:border-blue-500/50"
        />
      </div>

      <div className="flex-1 overflow-y-auto space-y-6">
        {['GLASS_BASE', 'SPACER', 'GAS'].map(type => (
          <div key={type} className="space-y-2">
            <h3 className="text-xs font-semibold text-white/40 uppercase tracking-wider flex items-center gap-2">
              {CATEGORY_ICONS[type]}
              {type === 'GLASS_BASE' ? '玻璃基材' : type === 'SPACER' ? '中空/暖边' : '气体/辅料'}
            </h3>
            <div className="grid grid-cols-1 gap-2">
              {mockMaterials.filter(m => m.categoryType === type).map(material => (
                <div
                  key={material.id}
                  onClick={() => addItem(material as any)}
                  className="group cursor-pointer bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl p-3 transition-all active:scale-95"
                >
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-white/80 group-hover:text-white">{material.name}</span>
                    <span className="text-xs text-white/40">¥{material.guidePrice}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
