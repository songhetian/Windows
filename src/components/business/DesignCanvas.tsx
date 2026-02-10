import React, { useState } from 'react';
import { useCalculationStore } from '../../store/calculationStore';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, Plus, Minus, Maximize2, MoveHorizontal, Download } from 'lucide-react';
import { GlassCard } from '../ui/GlassBase';

export const DesignCanvas = () => {
  const { 
    items, removeItem, updateQuantity, width, height, 
    setDimensions, calculateTotal, draggingItem, addItem 
  } = useCalculationStore();
  const [isOver, setIsOver] = useState(false);
  const totals = calculateTotal();

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsOver(false);
    if (draggingItem) {
      addItem(draggingItem);
    }
  };

  return (
    <div 
      className={`flex-1 p-8 flex flex-col gap-8 transition-colors duration-300 ${isOver ? 'bg-blue-500/5' : ''}`}
      onDragOver={(e) => { e.preventDefault(); setIsOver(true); }}
      onDragLeave={() => setIsOver(false)}
      onDrop={handleDrop}
    >
      {/* 尺寸输入区 */}
      <div className="flex gap-4 justify-center">
        <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex items-center gap-6 backdrop-blur-xl shadow-lg">
          <div className="flex items-center gap-3">
            <MoveHorizontal className="w-4 h-4 text-blue-400" />
            <div className="flex flex-col">
              <span className="text-[10px] text-white/40 uppercase font-bold">宽度 (mm)</span>
              <input 
                type="number" value={width} 
                onChange={e => setDimensions(Number(e.target.value), height)}
                className="bg-transparent text-white font-mono font-bold w-20 focus:outline-none"
              />
            </div>
          </div>
          <div className="h-8 w-px bg-white/10" />
          <div className="flex items-center gap-3">
            <Maximize2 className="w-4 h-4 text-blue-400 rotate-90" />
            <div className="flex flex-col">
              <span className="text-[10px] text-white/40 uppercase font-bold">高度 (mm)</span>
              <input 
                type="number" value={height} 
                onChange={e => setDimensions(width, Number(e.target.value))}
                className="bg-transparent text-white font-mono font-bold w-20 focus:outline-none"
              />
            </div>
          </div>
          <div className="h-8 w-px bg-white/10" />
          <div className="flex flex-col">
            <span className="text-[10px] text-white/40 uppercase font-bold text-blue-400">当前面积</span>
            <span className="text-white font-mono font-bold">{totals.area} ㎡</span>
          </div>
        </div>
      </div>

      {/* 放置反馈提示 */}
      <AnimatePresence>
        {isOver && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="absolute inset-0 m-12 border-2 border-dashed border-blue-500/40 rounded-3xl flex items-center justify-center pointer-events-none z-50 bg-blue-500/5 backdrop-blur-[2px]"
          >
            <div className="bg-blue-500 text-white px-6 py-3 rounded-2xl shadow-xl flex items-center gap-3 font-bold">
              <Download className="w-5 h-5 animate-bounce" /> 松开放置物料
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 玻璃叠加预览区 */}
      <div className="flex-1 relative flex items-center justify-center perspective-1000">
        <AnimatePresence mode="popLayout">
          {items.length === 0 ? (
            <motion.div initial={{opacity:0}} animate={{opacity:1}} className="text-white/10 flex flex-col items-center gap-4">
              <div className="w-24 h-24 border-2 border-dashed border-white/5 rounded-3xl flex items-center justify-center">
                <Plus className="w-8 h-8 opacity-20" />
              </div>
              <p className="text-sm tracking-widest uppercase">拖拽或点击左侧物料</p>
            </motion.div>
          ) : (
            <div className="relative w-full max-w-md">
              {items.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -50, z: -100 }}
                  animate={{ 
                    opacity: 1, 
                    x: index * 6, 
                    y: index * -6,
                    z: index * 12,
                    rotateX: 12,
                    rotateY: -12,
                  }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="absolute inset-0"
                  style={{ zIndex: items.length - index }}
                >
                  <GlassCard className="flex items-center justify-between group h-20 border-white/30 bg-white/5 shadow-2xl relative">
                    <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${item.categoryId === 3 ? 'bg-blue-400' : 'bg-white/40'}`} />
                    <div className="ml-4">
                      <h4 className="text-white text-sm font-bold">{item.name}</h4>
                      <p className="text-[9px] text-white/30 uppercase tracking-tighter">
                        {item.categoryId === 3 ? 'Spacer / 间隔条' : 'Glass Layer / 玻璃'}
                      </p>
                    </div>
                    <div className="flex items-center gap-4 mr-2">
                      <div className="flex items-center bg-black/40 rounded-lg p-1 scale-90">
                        <button onClick={() => updateQuantity(item.id!, Math.max(1, item.quantity - 1))} className="p-1 hover:bg-white/10 rounded"><Minus className="w-3 h-3" /></button>
                        <span className="w-8 text-center text-xs font-mono font-bold">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.id!, item.quantity + 1)} className="p-1 hover:bg-white/10 rounded"><Plus className="w-3 h-3" /></button>
                      </div>
                      <button onClick={() => removeItem(item.id!)} className="text-white/20 hover:text-red-400"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </GlassCard>
                </motion.div>
              ))}
              <div className="h-32 invisible" />
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
