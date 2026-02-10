import React from 'react';
import { useCalculationStore } from '../../store/calculationStore';
import { Reorder, AnimatePresence } from 'framer-motion';
import { Trash2, Plus, Minus } from 'lucide-react';
import { GlassCard } from '../ui/GlassBase';

export const DesignCanvas = () => {
  const { items, removeItem, updateQuantity } = useCalculationStore();

  return (
    <div className="flex-1 p-8 flex flex-col items-center justify-center">
      {items.length === 0 ? (
        <div className="text-white/20 text-center">
          <Layers className="w-16 h-16 mx-auto mb-4 opacity-10" />
          <p>从左侧拖入或点击物料开始设计组合</p>
        </div>
      ) : (
        <div className="w-full max-w-lg space-y-4">
          <AnimatePresence>
            {items.map((item) => (
              <GlassCard key={item.id} className="flex items-center justify-between group">
                <div className="flex items-center gap-4">
                  <div className="w-2 h-12 rounded-full bg-blue-500/50" />
                  <div>
                    <h4 className="text-white font-medium">{item.name}</h4>
                    <p className="text-xs text-white/40">单价: ¥{item.guidePrice} (损耗: {item.lossRate})</p>
                  </div>
                </div>

                <div className="flex items-center gap-6">
                  <div className="flex items-center bg-black/20 rounded-lg p-1">
                    <button 
                      onClick={() => updateQuantity(item.id!, Math.max(1, item.quantity - 1))}
                      className="p-1 hover:bg-white/10 rounded"
                    >
                      <Minus className="w-3 h-3 text-white/60" />
                    </button>
                    <span className="w-8 text-center text-white text-sm">{item.quantity}</span>
                    <button 
                      onClick={() => updateQuantity(item.id!, item.quantity + 1)}
                      className="p-1 hover:bg-white/10 rounded"
                    >
                      <Plus className="w-3 h-3 text-white/60" />
                    </button>
                  </div>
                  
                  <button 
                    onClick={() => removeItem(item.id!)}
                    className="text-white/20 hover:text-red-400 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </GlassCard>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};

// 补一个简单的 Layers 图标引用
import { Layers } from 'lucide-react';
