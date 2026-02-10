import React, { useState, useEffect } from 'react';
import { useCalculationStore } from './store/calculationStore';
import { MaterialSidebar } from './components/business/MaterialSidebar';
import { DesignCanvas } from './components/business/DesignCanvas';
import { SummaryPanel } from './components/business/SummaryPanel';
import { MaterialManagement } from './components/business/MaterialManagement';
import { RateSettings } from './components/business/RateSettings';

function App() {
  const [activeTab, setActiveTab] = useState<'design' | 'management' | 'rates'>('design');
  const init = useCalculationStore(state => state.init);

  useEffect(() => {
    init();
  }, [init]);

  return (
    <div className="h-screen w-screen bg-mesh-gradient overflow-hidden flex flex-col text-white">
      {/* 顶部导航 */}
      <header className="h-14 border-b border-white/10 flex items-center px-6 justify-between backdrop-blur-xl z-10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center font-bold text-white">M</div>
          <span className="font-semibold tracking-tight">MoserGlassPro <span className="text-blue-400 font-normal">精算大师</span></span>
        </div>
        <nav className="flex gap-6 text-sm">
          <button 
            onClick={() => setActiveTab('design')}
            className={activeTab === 'design' ? "text-white" : "text-white/40 hover:text-white transition-colors"}
          >
            组合设计
          </button>
          <button 
            onClick={() => setActiveTab('management')}
            className={activeTab === 'management' ? "text-white" : "text-white/40 hover:text-white transition-colors"}
          >
            物料管理
          </button>
          <button 
            onClick={() => setActiveTab('rates')}
            className={activeTab === 'rates' ? "text-white" : "text-white/40 hover:text-white transition-colors"}
          >
            费率设置
          </button>
        </nav>
      </header>

      {/* 主体布局 */}
      <main className="flex-1 flex overflow-hidden">
        {activeTab === 'design' && (
          <>
            <MaterialSidebar />
            <DesignCanvas />
            <SummaryPanel />
          </>
        )}
        {activeTab === 'management' && <MaterialManagement />}
        {activeTab === 'rates' && <RateSettings />}
      </main>

      {/* 底部状态栏 */}
      <footer className="h-8 border-t border-white/5 bg-black/20 flex items-center px-4 justify-between text-[10px] text-white/20">
        <div className="flex gap-4">
          <span>状态: 就绪</span>
          <span>数据库: SQLite (Local)</span>
        </div>
        <div>v1.0.0</div>
      </footer>
    </div>
  );
}

export default App;