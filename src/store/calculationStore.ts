import { create } from 'zustand';
import { Material, CombinationItem } from '../db/schema';

interface CalculationState {
  items: (Material & { quantity: number })[];
  managementFeeRate: number; // 4%
  profitRate: number;       // 4%
  taxRate: number;          // 3.48%
  
  // Actions
  addItem: (material: Material) => void;
  removeItem: (id: number) => void;
  updateQuantity: (id: number, quantity: number) => void;
  
  // Computed
  calculateTotal: () => {
    baseTotal: number;      // 基础物料总价 (含损耗)
    processTotal: number;   // 加工费总价
    finalTotal: number;     // 最终含税指导价
  };
}

export const useCalculationStore = create<CalculationState>((set, get) => ({
  items: [],
  managementFeeRate: 0.04,
  profitRate: 0.04,
  taxRate: 0.0348,

  addItem: (material) => set((state) => {
    const existing = state.items.find(i => i.id === material.id);
    if (existing) {
      return {
        items: state.items.map(i => i.id === material.id ? { ...i, quantity: i.quantity + 1 } : i)
      };
    }
    return { items: [...state.items, { ...material, quantity: 1 }] };
  }),

  removeItem: (id) => set((state) => ({
    items: state.items.filter(i => i.id !== id)
  })),

  updateQuantity: (id, quantity) => set((state) => ({
    items: state.items.map(i => i.id === id ? { ...i, quantity } : i)
  })),

  calculateTotal: () => {
    const { items, managementFeeRate, profitRate, taxRate } = get();
    
    // 1. 计算基础物料 (乘以各自的损耗率)
    const baseTotal = items.reduce((sum, item) => {
      return sum + (item.guidePrice * item.lossRate * item.quantity);
    }, 0);

    // 2. 叠加管理费和利润 (基数 * (1 + 4% + 4%))
    const beforeTax = baseTotal * (1 + managementFeeRate + profitRate);

    // 3. 加上税金
    const finalTotal = beforeTax * (1 + taxRate);

    return {
      baseTotal: Number(baseTotal.toFixed(2)),
      processTotal: 0, // 待细化加工费分类
      finalTotal: Number(finalTotal.toFixed(2))
    };
  }
}));
