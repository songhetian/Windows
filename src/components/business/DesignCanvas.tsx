import React from 'react';
import { useCalculationStore } from '../../store/calculationStore';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, Plus, Minus, Maximize2, MoveHorizontal } from 'lucide-react';
import { GlassCard } from '../ui/GlassBase';

export const DesignCanvas = () => {
  const { items, removeItem, updateQuantity, width, height, setDimensions, calculateTotal } = useCalculationStore();
  const totals = calculateTotal();

  return (
    <div className="flex-1 p-8 flex flex-col gap-8">
      {/* 尺寸输入区 */}
      <div className="flex gap-4 justify-center">
        <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex items-center gap-6 backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <MoveHorizontal className="w-4 h-4 text-blue-400" />
            <div className="flex flex-col">
              <span className="text-[10px] text-white/40 uppercase">宽度 (mm)</span>
              <input 
                type="number" value={width} 
                onChange={e => setDimensions(Number(e.target.value), height)}
                className="bg-transparent text-white font-bold w-20 focus:outline-none"
              />
            </div>
          </div>
          <div className="h-8 w-px bg-white/10" />
          <div className="flex items-center gap-3">
            <Maximize2 className="w-4 h-4 text-blue-400 rotate-90" />
            <div className="flex flex-col">
              <span className="text-[10px] text-white/40 uppercase">高度 (mm)</span>
              <input 
                type="number" value={height} 
                onChange={e => setDimensions(width, Number(e.target.value))}
                className="bg-transparent text-white font-bold w-20 focus:outline-none"
              />
            </div>
          </div>
          <div className="h-8 w-px bg-white/10" />
          <div className="flex flex-col">
            <span className="text-[10px] text-white/40 uppercase">当前面积</span>
            <span className="text-white font-mono">{totals.area} ㎡</span>
          </div>
        </div>
      </div>

      {/* 玻璃叠加预览区 */}
      <div className="flex-1 relative flex items-center justify-center perspective-1000">
        <AnimatePresence mode="popLayout">
          {items.length === 0 ? (
            <motion.p initial={{opacity:0}} animate={{opacity:1}} className="text-white/20">添加组件开始设计</motion.p>
          ) : (
            <div className="relative w-full max-w-md">
              {items.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -50, z: -100 }}
                  animate={{ 
                    opacity: 1, 
                    x: index * 4, 
                    y: index * -4,
                    z: index * 10,
                    rotateX: 15,
                    rotateY: -15,
                  }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  className="absolute inset-0"
                  style={{ zIndex: items.length - index }}
                >
                  <GlassCard className="flex items-center justify-between group h-24 border-white/30 bg-white/5 shadow-2xl overflow-hidden relative">
                    {/* 玻璃质感条 */}
                    <div className={`absolute left-0 top-0 bottom-0 w-2 ${item.categoryId === 3 ? 'bg-blue-400' : 'bg-white/40'}`} />
                    
                    <div className="ml-4">
                      <h4 className="text-white font-bold">{item.name}</h4>
                      <p className="text-[10px] text-white/40">{item.categoryId === 3 ? '中空/暖边' : '玻璃层'}</p>
                    </div>

                    <div className="flex items-center gap-4 mr-2">
                      <div className="flex items-center bg-black/40 rounded-lg p-1">
                        <button onClick={() => updateQuantity(item.id!, Math.max(1, item.quantity - 1))} className="p-1 hover:bg-white/10 rounded"><Minus className="w-3 h-3 text-white/60" /></button>
                        <span className="w-8 text-center text-white text-xs font-mono">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.id!, item.quantity + 1)} className="p-1 hover:bg-white/10 rounded"><Plus className="w-3 h-3 text-white/60" /></button>
                      </div>
                      <button onClick={() => removeItem(item.id!)} className="text-white/20 hover:text-red-400 transition-colors"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </GlassCard>
                </motion.div>
              ))}
              {/* 占位符以撑开容器 */}
              <div className="h-32 invisible" />
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};