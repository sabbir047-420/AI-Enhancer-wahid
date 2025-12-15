import React, { useEffect, useState } from 'react';
import { Key, ExternalLink, ShieldCheck } from 'lucide-react';

interface ApiKeyModalProps {
  onKeySelected: () => void;
}

const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ onKeySelected }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    checkKey();
  }, []);

  const checkKey = async () => {
    if (window.aistudio && window.aistudio.hasSelectedApiKey) {
      const hasKey = await window.aistudio.hasSelectedApiKey();
      if (!hasKey) {
        setIsOpen(true);
      } else {
        onKeySelected();
      }
    } else {
      // Not in the specific environment, assume default env var works or handled elsewhere
      onKeySelected();
    }
  };

  const handleConnect = async () => {
    if (window.aistudio) {
      setLoading(true);
      try {
        await window.aistudio.openSelectKey();
        // Assuming success if we return, but strictly we should check again.
        // The prompt says "assume the key selection was successful".
        setIsOpen(false);
        onKeySelected();
      } catch (e) {
        console.error("Key selection failed", e);
        // If failed with specific error, might need reset, but for now we let user try again
      } finally {
        setLoading(false);
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-8 shadow-2xl">
        <div className="flex flex-col items-center text-center space-y-6">
          <div className="w-16 h-16 bg-blue-500/10 rounded-full flex items-center justify-center border border-blue-500/20">
            <Key className="w-8 h-8 text-blue-400" />
          </div>
          
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-white">Unlock Pro Enhancement</h2>
            <p className="text-slate-400 text-sm">
              To use the <strong>Gemini 3 Pro</strong> high-definition imaging model (similar to Real-ESRGAN), 
              you need to connect a paid Google Cloud Project API key.
            </p>
          </div>

          <button
            onClick={handleConnect}
            disabled={loading}
            className="w-full py-3 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold rounded-lg transition-all transform hover:scale-[1.02] flex items-center justify-center gap-2"
          >
            {loading ? (
              <span className="animate-pulse">Connecting...</span>
            ) : (
              <>
                <ShieldCheck className="w-5 h-5" />
                Connect API Key
              </>
            )}
          </button>

          <a 
            href="https://ai.google.dev/gemini-api/docs/billing" 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-300 transition-colors"
          >
            View billing documentation <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    </div>
  );
};

export default ApiKeyModal;