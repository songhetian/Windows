import { create } from 'zustand';
import { Material, HistoryRecord } from '../db/schema';

interface CalculationState {
  currentName: string;      // 当前方案名
  items: (Material & { quantity: number })[];
  history: HistoryRecord[];
  
  // Actions
  addItem: (material: Material) => void;
  removeItem: (id: number) => void;
  updateQuantity: (id: number, quantity: number) => void;
  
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