import React, { useState, useRef } from 'react';
import { UploadCloud, Image as ImageIcon, Wand2, AlertCircle, CheckCircle, RefreshCcw, Download } from 'lucide-react';
import { analyzeImage, enhanceImage } from './services/geminiService';
import { AppState, EnhancementConfig, AnalysisResult, ComparisonState } from './types';
import AnalysisPanel from './components/AnalysisPanel';
import ComparisonSlider from './components/ComparisonSlider';
import ApiKeyModal from './components/ApiKeyModal';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<EnhancementConfig | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [apiKeyReady, setApiKeyReady] = useState(false);

  // Trigger analysis
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Reset state
    setAppState(AppState.ANALYZING);
    setAnalysis(null);
    setResultImage(null);
    setError(null);

    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64 = event.target?.result as string;
      setOriginalImage(base64);

      try {
        const config = await analyzeImage(base64);
        setAnalysis(config);
        setAppState(AppState.READY_TO_ENHANCE);
      } catch (err: any) {
        console.error(err);
        setError(err.message || "Failed to analyze image");
        setAppState(AppState.ERROR);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleEnhance = async () => {
    if (!originalImage || !analysis) return;
    setAppState(AppState.ENHANCING);
    setError(null);

    try {
      const enhancedBase64 = await enhanceImage(originalImage, analysis);
      setResultImage(enhancedBase64);
      setAppState(AppState.COMPLETED);
    } catch (err: any) {
      console.error(err);
      setError("Enhancement failed. Please try again or check your API key quotas.");
      setAppState(AppState.ERROR);
    }
  };

  const resetApp = () => {
    setAppState(AppState.IDLE);
    setOriginalImage(null);
    setAnalysis(null);
    setResultImage(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const downloadImage = () => {
    if (!resultImage) return;
    const link = document.createElement('a');
    link.href = resultImage;
    link.download = 'remini-x-enhanced.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 selection:bg-blue-500 selection:text-white pb-20">
      <ApiKeyModal onKeySelected={() => setApiKeyReady(true)} />
      
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-tr from-blue-600 to-purple-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Wand2 className="text-white w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white">Remini-X <span className="text-blue-400 font-light">AI</span></h1>
              <p className="text-xs text-slate-500 font-mono">POWERED BY ABDUL WAHID</p>
            </div>
          </div>
          {appState !== AppState.IDLE && (
            <button 
              onClick={resetApp}
              className="p-2 hover:bg-slate-800 rounded-full transition-colors text-slate-400 hover:text-white"
              title="Start Over"
            >
              <RefreshCcw className="w-5 h-5" />
            </button>
          )}
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10 space-y-12">
        
        {/* State: IDLE / Upload */}
        {appState === AppState.IDLE && apiKeyReady && (
          <div className="flex flex-col items-center justify-center min-h-[60vh] animate-fade-in text-center space-y-8">
            <div className="space-y-4 max-w-2xl">
              <h2 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white via-blue-100 to-slate-400 pb-2">
                Maximum HD Quality Restoration
              </h2>
              <p className="text-lg text-slate-400">
                Upload your low-res, blurry photos. Our AI controller analyzes defects and uses <span className="text-blue-400 font-mono">Real-ESRGAN</span> simulation to restore faces and upscale details by 400%.
              </p>
            </div>

            <div 
              className="w-full max-w-xl group relative cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-500"></div>
              <div className="relative bg-slate-800 border-2 border-dashed border-slate-600 group-hover:border-blue-500 rounded-2xl p-12 flex flex-col items-center gap-4 transition-all duration-300">
                <div className="w-20 h-20 bg-slate-900 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <UploadCloud className="w-10 h-10 text-blue-400" />
                </div>
                <div className="space-y-1">
                   <p className="text-xl font-semibold text-white">Click or Drop Image</p>
                   <p className="text-sm text-slate-500">Supports JPG, PNG, WEBP</p>
                </div>
              </div>
              <input 
                type="file" 
                ref={fileInputRef}
                onChange={handleFileUpload}
                accept="image/*"
                className="hidden" 
              />
            </div>
          </div>
        )}

        {/* State: Analyzing / Ready */}
        {(appState === AppState.ANALYZING || appState === AppState.READY_TO_ENHANCE || appState === AppState.ENHANCING) && originalImage && (
          <div className="space-y-8 animate-fade-in">
            {/* Image Preview */}
            <div className="w-full h-64 md:h-80 bg-slate-950 rounded-xl overflow-hidden relative shadow-inner border border-slate-800">
               <img src={originalImage} alt="Original" className="w-full h-full object-contain opacity-50" />
               <div className="absolute inset-0 flex items-center justify-center">
                  {appState === AppState.ANALYZING && (
                    <div className="flex flex-col items-center gap-4">
                      <div className="relative w-20 h-20">
                         <div className="absolute inset-0 border-4 border-slate-700 rounded-full"></div>
                         <div className="absolute inset-0 border-4 border-blue-500 rounded-full border-t-transparent animate-spin"></div>
                      </div>
                      <p className="text-blue-400 font-mono text-sm animate-pulse">ANALYZING PIXELS...</p>
                    </div>
                  )}
                  {appState === AppState.ENHANCING && (
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center z-10">
                       <div className="w-full max-w-md space-y-4 px-8">
                         <div className="flex justify-between text-xs font-mono text-blue-300 mb-1">
                            <span>RESTORING FACES</span>
                            <span>UPSCALING 4X</span>
                         </div>
                         <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                            <div className="h-full bg-blue-500 animate-[progress_2s_ease-in-out_infinite] w-full origin-left"></div>
                         </div>
                         <p className="text-center text-slate-400 text-sm">Generating high-fidelity details...</p>
                       </div>
                    </div>
                  )}
               </div>
               {appState === AppState.ANALYZING && (
                 <div className="absolute inset-0 bg-gradient-to-b from-blue-500/10 to-transparent pointer-events-none animate-scan"></div>
               )}
            </div>

            {/* Analysis Result */}
            {analysis && (
              <AnalysisPanel 
                config={analysis} 
                onEnhance={handleEnhance} 
                isEnhancing={appState === AppState.ENHANCING}
              />
            )}
          </div>
        )}

        {/* State: Completed */}
        {appState === AppState.COMPLETED && originalImage && resultImage && (
          <div className="space-y-8 animate-fade-in">
             <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                <div>
                   <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                     <CheckCircle className="text-green-500" /> Enhancement Complete
                   </h2>
                   <p className="text-slate-400 text-sm mt-1">
                     Upscaled to {analysis?.upscale || '4x'} • {analysis?.face_restore ? 'Face Restoration Applied' : 'Standard Enhancement'}
                   </p>
                </div>
                <div className="flex gap-3">
                   <button 
                     onClick={resetApp}
                     className="px-4 py-2 rounded-lg border border-slate-600 hover:bg-slate-800 text-slate-300 transition-colors"
                   >
                     Process New
                   </button>
                   <button 
                     onClick={downloadImage}
                     className="px-6 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold flex items-center gap-2 shadow-lg shadow-blue-900/20"
                   >
                     <Download className="w-4 h-4" /> Download HD
                   </button>
                </div>
             </div>

             <ComparisonSlider before={originalImage} after={resultImage} />

             {analysis?.issues && analysis.issues.length > 0 && (
                <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
                   <h4 className="text-sm font-semibold text-slate-300 mb-2">Correction Report</h4>
                   <ul className="list-disc list-inside text-sm text-slate-400 space-y-1">
                      {analysis.issues.map((issue, idx) => (
                        <li key={idx} className="capitalize">Fixed detected {issue}</li>
                      ))}
                      <li>Enhanced resolution to 2048px+</li>
                      <li>Optimized sharpness and micro-contrast</li>
                   </ul>
                </div>
             )}
          </div>
        )}

        {/* State: Error */}
        {appState === AppState.ERROR && (
          <div className="flex flex-col items-center justify-center p-12 bg-red-500/10 border border-red-500/20 rounded-2xl text-center space-y-4">
             <div className="bg-red-500/20 p-4 rounded-full">
               <AlertCircle className="w-8 h-8 text-red-500" />
             </div>
             <h3 className="text-xl font-bold text-white">Processing Error</h3>
             <p className="text-red-200 max-w-md">{error}</p>
             <button 
               onClick={resetApp}
               className="px-6 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-white transition-colors"
             >
               Try Again
             </button>
          </div>
        )}

      </main>
    </div>
  );
};

export default App;