import { create } from 'zustand';
import { Material, HistoryRecord } from '../db/schema';

interface CalculationState {
  currentName: string;
  items: (Material & { quantity: number })[];
  history: HistoryRecord[];
  materials: Material[];
  
  // 费率配置
  managementFeeRate: number;
  profitRate: number;
  taxRate: number;
  laborFee: number;     // 基础制作费
  installFee: number;   // 基础安装费
  
  // Actions
  addItem: (material: Material) => void;
  removeItem: (id: number) => void;
  updateQuantity: (id: number, quantity: number) => void;
  
  // 费率更新 Actions
  updateRates: (rates: Partial<{ 
    managementFeeRate: number, 
    profitRate: number, 
    taxRate: number,
    laborFee: number,
    installFee: number
  }>) => void;
  
  // 物料管理 Actions
  upsertMaterial: (material: Material) => void;
  deleteMaterial: (id: number) => void;
  
  // 历史管理
  saveToHistory: (name: string) => void;
  loadFromHistory: (record: HistoryRecord) => void;
  deleteHistory: (id: number) => void;
  
  calculateTotal: () => any;
}

export const useCalculationStore = create<CalculationState>((set, get) => ({
  currentName: '未命名方案',
  items: [],
  history: [],
  materials: [
    { id: 1, categoryId: 1, name: '5mm 钢化', guidePrice: 132, agencyPrice: 55, lossRate: 1.03, unit: '㎡' },
    { id: 2, categoryId: 1, name: '6mm 钢化', guidePrice: 156, agencyPrice: 65, lossRate: 1.03, unit: '㎡' },
    { id: 3, categoryId: 3, name: '12A铝条', guidePrice: 108, agencyPrice: 45, lossRate: 1.13, unit: 'm' },
    { id: 4, categoryId: 3, name: '12A暖边条', guidePrice: 192, agencyPrice: 80, lossRate: 1.13, unit: 'm' },
    { id: 5, categoryId: 4, name: '氩气', guidePrice: 25, agencyPrice: 10.42, lossRate: 1.0, unit: '项' },
  ],
  managementFeeRate: 0.04,
  profitRate: 0.04,
  taxRate: 0.0348,
  laborFee: 20,
  installFee: 38,

  updateRates: (rates) => set((state) => ({ ...state, ...rates })),

  upsertMaterial: (material) => set((state) => {
    const exists = state.materials.find(m => m.id === material.id);
    if (exists) {
      return { materials: state.materials.map(m => m.id === material.id ? material : m) };
    }
    return { materials: [...state.materials, { ...material, id: Date.now() }] };
  }),

  deleteMaterial: (id) => set((state) => ({
    materials: state.materials.filter(m => m.id !== id)
  })),

  addItem: (material) => set((state) => {
    const existing = state.items.find(i => i.id === material.id);
    if (existing) {
      return { items: state.items.map(i => i.id === material.id ? { ...i, quantity: i.quantity + 1 } : i) };
    }
    return { items: [...state.items, { ...material, quantity: 1 }] };
  }),

  removeItem: (id) => set((state) => ({
    items: state.items.filter(i => i.id !== id)
  })),

  updateQuantity: (id, quantity) => set((state) => ({
    items: state.items.map(i => i.id === id ? { ...i, quantity } : i)
  })),

  // 保存当前设计到历史记录
  saveToHistory: (name) => {
    const { items, calculateTotal } = get();
    const totals = calculateTotal();
    const description = items.map(i => i.name).join('+');
    
    // 这里未来会通过 IPC 发送给 Electron 后端写入 SQLite
    const newRecord: HistoryRecord = {
      name,
      description,
      itemsJson: JSON.stringify(items),
      totalPrice: totals.finalTotal,
      createdAt: new Date().toISOString()
    };
    
    set(state => ({ 
      history: [newRecord, ...state.history],
      currentName: name 
    }));
    
    console.log('Saved to history:', newRecord);
  },

  // 调取历史记录进行修改
  loadFromHistory: (record) => {
    set({
      currentName: record.name,
      items: JSON.parse(record.itemsJson)
    });
  },

  deleteHistory: (id) => set(state => ({
    history: state.history.filter(h => h.id !== id)
  })),

  calculateTotal: () => {
    const { items } = get();
    const baseTotal = items.reduce((sum, item) => sum + (item.guidePrice * (item.lossRate || 1) * item.quantity), 0);
    const finalTotal = baseTotal * 1.08 * 1.0348; // 简易演示逻辑
    return { baseTotal, finalTotal: Number(finalTotal.toFixed(2)) };
  }
}));