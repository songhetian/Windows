import React from 'react';
import { useCalculationStore } from '../../store/calculationStore';
import { motion } from 'framer-motion';
import { Search, Layers, Wind, Zap } from 'lucide-react';

const CATEGORY_ICONS: any = {
  'GLASS_BASE': <Layers className="w-4 h-4" />,
  'GLASS_COATING': <Layers className="w-4 h-4 text-blue-400" />,
  'SPACER': <Zap className="w-4 h-4 text-yellow-400" />,
  'GAS': <Wind className="w-4 h-4 text-cyan-400" />,
};

export const MaterialSidebar = () => {
  const { addItem, materials, setDraggingItem } = useCalculationStore();
  
  const categories = [
    { type: 'GLASS_BASE', label: '玻璃基材', id: 1 },
    { type: 'GLASS_COATING', label: 'Low-E 涂层', id: 2 },
    { type: 'SPACER', label: '中空/暖边', id: 3 },
    { type: 'GAS', label: '气体/辅料', id: 4 },
  ];

  return (
    <div className="w-80 h-full flex flex-col gap-4 p-4 border-r border-white/10 select-none">
      <div className="relative">
        <Search className="absolute left-3 top-2.5 w-4 h-4 text-white/40" />
        <input
          placeholder="搜索物料..."
          className="w-full bg-white/5 border border-white/10 rounded-xl py-2 pl-10 pr-4 text-white text-sm focus:outline-none"
        />
      </div>

      <div className="flex-1 overflow-y-auto space-y-6">
        {categories.map(cat => (
          <div key={cat.type} className="space-y-2">
            <h3 className="text-xs font-semibold text-white/40 uppercase flex items-center gap-2">
              {CATEGORY_ICONS[cat.type] || <Layers className="w-4 h-4" />}
              {cat.label}
            </h3>
            <div className="grid grid-cols-1 gap-2">
              {materials.filter(m => m.categoryId === cat.id).map(material => (
                <motion.div
                  key={material.id}
                  draggable
                  onDragStart={() => setDraggingItem(material)}
                  onDragEnd={() => setDraggingItem(null)}
                  onClick={() => addItem(material)}
                  whileHover={{ x: 4 }}
                  className="group cursor-pointer bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl p-3 transition-all active:scale-95"
                >
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-white/80 group-hover:text-white">{material.name}</span>
                    <span className="text-xs text-white/40 font-mono">¥{material.guidePrice}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};