
import React, { useState } from 'react';
import { VisionEngine } from '../services/visionEngine';

interface Props {
  onSuccess: (key: string) => void;
  onCancel: () => void;
}

const APIConfiguration: React.FC<Props> = ({ onSuccess, onCancel }) => {
  const [key, setKey] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'error' | 'success'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleValidate = async () => {
    if (!key) return;
    setStatus('loading');
    setErrorMsg('');
    
    const engine = new VisionEngine(key);
    const isValid = await engine.validateKey();
    
    if (isValid) {
      localStorage.setItem('culinarylens_api_key', key);
      localStorage.setItem('culinarylens_api_key_configured', 'true');
      setStatus('success');
      setTimeout(() => onSuccess(key), 800);
    } else {
      setStatus('error');
      setErrorMsg('Invalid API Key or Network Error. Ensure the key is from Google AI Studio.');
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center">
      <div className="glass p-8 rounded-3xl w-full max-w-md border border-white/10 shadow-2xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">🍳 Culinary Lens</h1>
          <p className="text-slate-400">API Configuration Setup</p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-mono uppercase tracking-widest text-slate-500 mb-2">Gemini API Key</label>
            <input 
              type="password" 
              value={key}
              onChange={(e) => setKey(e.target.value)}
              placeholder="AIzaSy..."
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 focus:ring-2 focus:ring-amber-500 outline-none transition-all"
            />
          </div>

          <p className="text-xs text-slate-500 text-center">
            Obtain your key from <a href="https://ai.google.dev" target="_blank" className="text-amber-500 underline">Google AI Studio</a>.
          </p>

          {status === 'error' && (
            <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm">
              {errorMsg}
            </div>
          )}

          <button
            onClick={handleValidate}
            disabled={status === 'loading' || !key}
            className={`w-full py-4 rounded-xl font-bold transition-all ${
              status === 'loading' ? 'bg-slate-700' : 'bg-gradient-to-r from-amber-600 to-orange-600 hover:shadow-lg hover:shadow-orange-600/20'
            }`}
          >
            {status === 'loading' ? 'Validating...' : 'Validate & Configure'}
          </button>
          
          <button 
            onClick={onCancel}
            className="w-full py-2 text-slate-400 hover:text-white text-sm transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default APIConfiguration;
