import { create } from 'zustand';
import { Material, HistoryRecord } from '../db/schema';

interface CalculationState {
  currentName: string;
  width: number;           // 宽度 (mm)
  height: number;          // 高度 (mm)
  items: (Material & { quantity: number })[];
  history: HistoryRecord[];
  materials: Material[];
  
  // 费率配置
  managementFeeRate: number;
  profitRate: number;
  taxRate: number;
  laborFee: number;     
  installFee: number;
  isPreciseMode: boolean; 
  draggingItem: Material | null;
  
  // Actions
  init: () => Promise<void>;
  setDimensions: (w: number, h: number) => void;
  setDraggingItem: (item: Material | null) => void;
  addItem: (material: Material) => void;
  removeItem: (id: number) => void;
  updateQuantity: (id: number, quantity: number) => void;
  updateRates: (rates: any) => Promise<void>;
  upsertMaterial: (material: Material) => Promise<void>;
  deleteMaterial: (id: number) => Promise<void>;
  saveToHistory: (name: string) => Promise<void>;
  loadFromHistory: (record: HistoryRecord) => void;
  deleteHistory: (id: number) => Promise<void>;
  calculateTotal: () => any;
}

declare global {
  interface Window {
    db: any;
  }
}

export const useCalculationStore = create<CalculationState>((set, get) => ({
  currentName: '未命名方案',
  width: 1000,
  height: 1000,
  items: [],
  history: [],
  materials: [],
  managementFeeRate: 0.04,
  profitRate: 0.04,
  taxRate: 0.0348,
  laborFee: 20,
  installFee: 38,
  isPreciseMode: true,
  draggingItem: null,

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
      isPreciseMode: configs.is_precise_mode === 'true',
    });
  },

  setDimensions: (width, height) => set({ width, height }),
  setDraggingItem: (draggingItem) => set({ draggingItem }),

  addItem: (material) => set((state) => {
    const existing = state.items.find(i => i.id === material.id);
    if (existing) {
      return { items: state.items.map(i => i.id === material.id ? { ...i, quantity: i.quantity + 1 } : i) };
    }
    return { items: [...state.items, { ...material, quantity: 1 }] };
  }),

  removeItem: (id) => set((state) => ({ items: state.items.filter(i => i.id !== id) })),

  updateQuantity: (id, quantity) => set((state) => ({
    items: state.items.map(i => i.id === id ? { ...i, quantity } : i)
  })),

  updateRates: async (rates) => {
    set((state) => ({ ...state, ...rates }));
    const newState = get();
    await window.db.saveConfigs({
      management_fee: newState.managementFeeRate,
      profit_rate: newState.profitRate,
      tax_rate: newState.taxRate,
      labor_fee: newState.laborFee,
      install_fee: newState.installFee,
      is_precise_mode: String(newState.isPreciseMode)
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
    const record = { name, description, itemsJson: JSON.stringify(items), totalPrice: totals.finalTotal };
    await window.db.saveHistory(record);
    const history = await window.db.getHistory();
    set({ history: history.map((h: any) => ({ ...h, itemsJson: h.items_json, totalPrice: h.total_price })), currentName: name });
  },

  loadFromHistory: (record) => set({ currentName: record.name, items: JSON.parse(record.itemsJson) }),

  deleteHistory: async (id) => {
    await window.db.deleteHistory(id);
    const history = await window.db.getHistory();
    set({ history: history.map((h: any) => ({ ...h, itemsJson: h.items_json, totalPrice: h.total_price })) });
  },

  calculateTotal: () => {
    const { items, width, height, managementFeeRate, profitRate, taxRate, laborFee, installFee, isPreciseMode } = get();
    const area = (width * height) / 1000000;
    const perimeter = ((width + height) * 2) / 1000;
    
    const baseTotal = items.reduce((sum, item) => {
      const factor = item.categoryId === 3 ? perimeter : area;
      return sum + (item.guidePrice * (item.lossRate || 1) * item.quantity * factor);
    }, 0);

    const serviceTotal = (laborFee + installFee) * area;
    const beforeTax = (baseTotal + serviceTotal) * (1 + managementFeeRate + profitRate);
    const finalTotalRaw = beforeTax * (1 + taxRate);

    const format = (val: number) => isPreciseMode ? Number(val.toFixed(2)) : Math.round(val);

    return {
      area: Number(area.toFixed(3)),
      perimeter: Number(perimeter.toFixed(2)),
      baseTotal: format(baseTotal),
      serviceTotal: format(serviceTotal),
      finalTotal: format(finalTotalRaw)
    };
  }
}));