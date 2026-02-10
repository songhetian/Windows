import React, { useState } from 'react';
import { useCalculationStore } from '../../store/calculationStore';
import { GlassCard, GlassButton } from '../ui/GlassBase';
import { Edit3, Trash2, Plus, Filter, Save, X } from 'lucide-react';
import { Material } from '../../db/schema';

export const MaterialManagement = () => {
  const { materials, upsertMaterial, deleteMaterial } = useCalculationStore();
  const [editingMaterial, setEditingMaterial] = useState<Partial<Material> | null>(null);
  const [filterType, setFilterType] = useState<number | null>(null);

  const categories = [
    { id: 1, name: '玻璃基材' },
    { id: 3, name: '间隔条' },
    { id: 4, name: '气体/辅料' }
  ];

  return (
    <div className="flex-1 p-8 flex gap-8 overflow-hidden">
      {/* 列表区 */}
      <div className="flex-1 flex flex-col gap-6 overflow-hidden">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Filter className="w-5 h-5 text-blue-400" /> 物料库管理
          </h2>
          <GlassButton onClick={() => setEditingMaterial({ name: '', guidePrice: 0, agencyPrice: 0, lossRate: 1, categoryId: 1 })}>
            <Plus className="w-4 h-4 mr-2" /> 新增物料
          </GlassButton>
        </div>

        {/* 分类过滤器 */}
        <div className="flex gap-2">
          <button 
            onClick={() => setFilterType(null)}
            className={`px-3 py-1 rounded-full text-xs border transition-all ${!filterType ? 'bg-blue-500/40 border-blue-400' : 'bg-white/5 border-white/10 text-white/40'}`}
          >
            全部
          </button>
          {categories.map(cat => (
            <button 
              key={cat.id}
              onClick={() => setFilterType(cat.id)}
              className={`px-3 py-1 rounded-full text-xs border transition-all ${filterType === cat.id ? 'bg-blue-500/40 border-blue-400' : 'bg-white/5 border-white/10 text-white/40'}`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* 表格 */}
        <div className="flex-1 overflow-y-auto pr-2 space-y-2">
          <div className="grid grid-cols-6 gap-4 px-4 py-2 text-[10px] uppercase tracking-widest text-white/20">
            <div className="col-span-2">名称</div>
            <div>代理价</div>
            <div>指导价</div>
            <div>损耗系数</div>
            <div className="text-right">操作</div>
          </div>
          {materials.filter(m => !filterType || m.categoryId === filterType).map(m => (
            <GlassCard key={m.id} className="grid grid-cols-6 gap-4 items-center py-3 hover:bg-white/15 transition-colors">
              <div className="col-span-2 text-sm font-medium">{m.name}</div>
              <div className="text-sm text-white/60">¥{m.agencyPrice}</div>
              <div className="text-sm text-blue-400">¥{m.guidePrice}</div>
              <div className="text-sm text-white/40">{m.lossRate}</div>
              <div className="flex justify-end gap-2">
                <button onClick={() => setEditingMaterial(m)} className="p-2 hover:bg-blue-500/20 rounded-lg text-blue-400 transition-colors">
                  <Edit3 className="w-4 h-4" />
                </button>
                <button onClick={() => deleteMaterial(m.id!)} className="p-2 hover:bg-red-500/20 rounded-lg text-red-400 transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>

      {/* 编辑侧边栏 (如果有编辑项) */}
      {editingMaterial && (
        <motion.div 
          initial={{ x: 300, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="w-80"
        >
          <GlassCard className="h-full border-blue-500/30 bg-blue-500/5">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-lg">{editingMaterial.id ? '编辑物料' : '新增物料'}</h3>
              <button onClick={() => setEditingMaterial(null)}><X className="w-5 h-5 text-white/20 hover:text-white" /></button>
            </div>
            
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] text-white/40 uppercase">物料名称</label>
                <input 
                  value={editingMaterial.name} 
                  onChange={e => setEditingMaterial({...editingMaterial, name: e.target.value})}
                  className="w-full bg-black/20 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500/50" 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-white/40 uppercase">代理价</label>
                  <input 
                    type="number"
                    value={editingMaterial.agencyPrice} 
                    onChange={e => setEditingMaterial({...editingMaterial, agencyPrice: Number(e.target.value)})}
                    className="w-full bg-black/20 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none" 
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-white/40 uppercase">指导价</label>
                  <input 
                    type="number"
                    value={editingMaterial.guidePrice} 
                    onChange={e => setEditingMaterial({...editingMaterial, guidePrice: Number(e.target.value)})}
                    className="w-full bg-black/20 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none" 
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] text-white/40 uppercase">损耗系数</label>
                <input 
                  type="number"
                  step="0.01"
                  value={editingMaterial.lossRate} 
                  onChange={e => setEditingMaterial({...editingMaterial, lossRate: Number(e.target.value)})}
                  className="w-full bg-black/20 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none" 
                />
              </div>
              
              <div className="pt-6">
                <GlassButton className="w-full" onClick={() => {
                  upsertMaterial(editingMaterial as Material);
                  setEditingMaterial(null);
                }}>
                  <Save className="w-4 h-4 mr-2 inline" /> 保存更改
                </GlassButton>
              </div>
            </div>
          </GlassCard>
        </motion.div>
      )}
    </div>
  );
};
