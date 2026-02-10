import React from 'react';
import { useCalculationStore } from '../../store/calculationStore';
import { GlassCard, GlassButton } from '../ui/GlassBase';
import { Percent, Wallet, HardHat, Info } from 'lucide-react';

export const RateSettings = () => {
  const { 
    managementFeeRate, profitRate, taxRate, 
    laborFee, installFee, updateRates 
  } = useCalculationStore();

  const RateInput = ({ label, value, icon, suffix, onChange }: any) => (
    <div className="space-y-2">
      <label className="text-[10px] text-white/40 uppercase font-bold flex items-center gap-2">
        {icon} {label}
      </label>
      <div className="relative">
        <input
          type="number"
          step="0.0001"
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white font-medium focus:outline-none focus:border-blue-500/50 transition-all"
        />
        {suffix && <span className="absolute right-4 top-3.5 text-white/20 text-xs">{suffix}</span>}
      </div>
    </div>
  );

  return (
    <div className="flex-1 p-12 max-w-4xl mx-auto space-y-8">
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-bold">费率与成本预设</h2>
        <p className="text-sm text-white/40">在这里调整的全局参数将直接影响“组合设计”中的实时精算总价。</p>
      </div>

      <div className="grid grid-cols-2 gap-8">
        {/* 比例费率 */}
        <div className="space-y-6">
          <h3 className="text-xs text-blue-400 font-bold uppercase tracking-widest flex items-center gap-2">
            <Percent className="w-4 h-4" /> 比例系数
          </h3>
          <GlassCard className="space-y-6 p-6">
            <RateInput 
              label="管理费率" 
              value={managementFeeRate} 
              icon={<Info className="w-3 h-3"/>}
              suffix={`${(managementFeeRate * 100).toFixed(1)}%`}
              onChange={(v: number) => updateRates({ managementFeeRate: v })}
            />
            <RateInput 
              label="利润率" 
              value={profitRate} 
              icon={<Info className="w-3 h-3"/>}
              suffix={`${(profitRate * 100).toFixed(1)}%`}
              onChange={(v: number) => updateRates({ profitRate: v })}
            />
            <RateInput 
              label="税率" 
              value={taxRate} 
              icon={<Info className="w-3 h-3"/>}
              suffix={`${(taxRate * 100).toFixed(2)}%`}
              onChange={(v: number) => updateRates({ taxRate: v })}
            />
          </GlassCard>
        </div>

        {/* 固定单价 */}
        <div className="space-y-6">
          <h3 className="text-xs text-blue-400 font-bold uppercase tracking-widest flex items-center gap-2">
            <Wallet className="w-4 h-4" /> 人工与服务单价
          </h3>
          <GlassCard className="space-y-6 p-6">
            <RateInput 
              label="基础制作费" 
              value={laborFee} 
              icon={<HardHat className="w-3 h-3"/>}
              suffix="元/㎡"
              onChange={(v: number) => updateRates({ laborFee: v })}
            />
            <RateInput 
              label="基础安装费" 
              value={installFee} 
              icon={<HardHat className="w-3 h-3"/>}
              suffix="元/㎡"
              onChange={(v: number) => updateRates({ installFee: v })}
            />
            
            <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl">
              <p className="text-[10px] text-blue-300 leading-relaxed">
                提示：基础制作费和安装费通常按平方米计算，已包含在最终指导价的自动叠加公式中。
              </p>
            </div>
          </GlassCard>
        </div>
      </div>

      <div className="pt-4 flex justify-end">
        <GlassButton className="px-8 py-3 bg-blue-600 hover:bg-blue-500">
          保存并应用到所有方案
        </GlassButton>
      </div>
    </div>
  );
};
