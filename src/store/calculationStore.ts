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

// 声明全局 db 接口
declare global {
  interface Window {
    db: any;
  }
}

export const useCalculationStore = create<CalculationState>((set, get) => ({
  currentName: '未命名方案',
  items: [],
  history: [],
  materials: [],
  managementFeeRate: 0.04,
  profitRate: 0.04,
  taxRate: 0.0348,
  laborFee: 20,
  installFee: 38,

  // 初始化加载
  init: async () => {
    const materials = await window.db.getMaterials();
    const history = await window.db.getHistory();
    const configs = await window.db.getConfigs();
    
    set({ 
      materials, 
      history: history.map((h: any) => ({ ...h, itemsJson: h.items_json, totalPrice: h.total_price })),
      managementFeeRate: Number(configs.management_fee || 0.04),
      profitRate: Number(configs.profit_rate || 0.04),
      taxRate: Number(configs.tax_rate || 0.0348),
      laborFee: Number(configs.labor_fee || 20),
      installFee: Number(configs.install_fee || 38),
    });
  },

  updateRates: async (rates) => {
    set((state) => ({ ...state, ...rates }));
    const newState = get();
    await window.db.saveConfigs({
      management_fee: newState.managementFeeRate,
      profit_rate: newState.profitRate,
      tax_rate: newState.taxRate,
      labor_fee: newState.laborFee,
      install_fee: newState.installFee
    });
  },

  upsertMaterial: async (material) => {
    await window.db.upsertMaterial(material);
    const materials = await window.db.getMaterials();
    set({ materials });
  },

  deleteMaterial: async (id) => {
    await window.db.deleteMaterial(id);
    const materials = await window.db.getMaterials();
    set({ materials });
  },

  saveToHistory: async (name) => {
    const { items, calculateTotal } = get();
    const totals = calculateTotal();
    const description = items.map(i => i.name).join('+');
    
    const record = {
      name,
      description,
      itemsJson: JSON.stringify(items),
      totalPrice: totals.finalTotal
    };
    
    await window.db.saveHistory(record);
    const history = await window.db.getHistory();
    set({ 
      history: history.map((h: any) => ({ ...h, itemsJson: h.items_json, totalPrice: h.total_price })),
      currentName: name 
    });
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