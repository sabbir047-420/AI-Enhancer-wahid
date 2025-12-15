import React from 'react';
import { EnhancementConfig } from '../types';
import { CheckCircle2, AlertTriangle, Cpu, ScanFace, Gauge, MonitorPlay } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

interface AnalysisPanelProps {
  config: EnhancementConfig;
  onEnhance: () => void;
  isEnhancing: boolean;
}

const AnalysisPanel: React.FC<AnalysisPanelProps> = ({ config, onEnhance, isEnhancing }) => {
  const qualityData = [
    { name: 'Quality', value: config.quality_score || 50 },
    { name: 'Remaining', value: 100 - (config.quality_score || 50) },
  ];
  const COLORS = ['#6366f1', '#1e293b'];

  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 backdrop-blur-sm w-full animate-fade-in-up">
      <div className="flex flex-col md:flex-row gap-6">
        
        {/* Left Col: Stats */}
        <div className="flex-1 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <Cpu className="text-blue-400" />
              AI Controller Output
            </h3>
            <span className="text-xs font-mono text-slate-400 border border-slate-600 px-2 py-1 rounded">
              JSON_MODE: ACTIVE
            </span>
          </div>
          
          <div className="bg-slate-900 rounded-lg p-4 font-mono text-sm text-green-400 shadow-inner overflow-hidden relative">
            <div className="absolute top-2 right-2 flex gap-1">
               <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
               <div className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse delay-75"></div>
               <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse delay-150"></div>
            </div>
            <pre className="whitespace-pre-wrap">
{JSON.stringify({
  mode: config.mode,
  upscale: config.upscale,
  face_restore: config.face_restore,
  model: config.model,
  priority: config.priority
}, null, 2)}
            </pre>
          </div>

          <div className="grid grid-cols-2 gap-3">
             <div className="bg-slate-800 p-3 rounded-lg border border-slate-700">
                <div className="text-slate-400 text-xs mb-1">Detected Model</div>
                <div className="text-white font-semibold flex items-center gap-2">
                  <MonitorPlay className="w-4 h-4 text-purple-400" />
                  {config.model}
                </div>
             </div>
             <div className="bg-slate-800 p-3 rounded-lg border border-slate-700">
                <div className="text-slate-400 text-xs mb-1">Upscale Factor</div>
                <div className="text-white font-semibold flex items-center gap-2">
                  <Gauge className="w-4 h-4 text-cyan-400" />
                  {config.upscale}
                </div>
             </div>
             <div className="bg-slate-800 p-3 rounded-lg border border-slate-700">
                <div className="text-slate-400 text-xs mb-1">Face Restoration</div>
                <div className={`font-semibold flex items-center gap-2 ${config.face_restore ? 'text-green-400' : 'text-slate-400'}`}>
                  <ScanFace className="w-4 h-4" />
                  {config.face_restore ? 'Active' : 'Disabled'}
                </div>
             </div>
             <div className="bg-slate-800 p-3 rounded-lg border border-slate-700">
                <div className="text-slate-400 text-xs mb-1">Issues Found</div>
                <div className="text-yellow-400 font-semibold text-xs capitalize flex flex-wrap gap-1">
                   {config.issues?.length ? config.issues.slice(0, 2).join(', ') : 'None'}
                </div>
             </div>
          </div>
        </div>

        {/* Right Col: Score & Action */}
        <div className="flex-1 flex flex-col items-center justify-center space-y-6 border-l border-slate-700 pl-0 md:pl-6">
          <div className="relative w-40 h-40">
             <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                   <Pie
                      data={qualityData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      startAngle={90}
                      endAngle={-270}
                      paddingAngle={5}
                      dataKey="value"
                      stroke="none"
                   >
                      {qualityData.map((entry, index) => (
                         <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                   </Pie>
                </PieChart>
             </ResponsiveContainer>
             <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-3xl font-bold text-white">{config.quality_score}</span>
                <span className="text-xs text-slate-400">Quality Score</span>
             </div>
          </div>

          <div className="w-full text-center space-y-2">
             <p className="text-sm text-slate-400">Analysis complete. Ready to restore.</p>
             <button
               onClick={onEnhance}
               disabled={isEnhancing}
               className={`w-full py-4 rounded-xl font-bold text-lg transition-all transform shadow-lg flex items-center justify-center gap-2
                 ${isEnhancing 
                   ? 'bg-slate-700 text-slate-400 cursor-not-allowed' 
                   : 'bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white hover:scale-[1.02] shadow-blue-500/25'
                 }`}
             >
               {isEnhancing ? (
                 <>
                   <div className="w-5 h-5 border-2 border-slate-400 border-t-transparent rounded-full animate-spin"></div>
                   Running Real-ESRGAN...
                 </>
               ) : (
                 <>
                   Execute Enhancement
                   <Cpu className="w-5 h-5" />
                 </>
               )}
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalysisPanel;