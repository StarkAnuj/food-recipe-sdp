
import React, { useState, useRef, useEffect } from 'react';
import { Recipe } from '../types';
import { VisionEngine } from '../services/visionEngine';
import { ChevronLeft, ChevronRight, Info, ArrowLeft, CheckCircle, Volume2, VolumeX } from 'lucide-react';

interface Props {
  recipe: Recipe;
  engine: VisionEngine;
  onComplete: () => void;
  onBack: () => void;
}

const CookingMode: React.FC<Props> = ({ recipe, engine, onComplete, onBack }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const progress = ((currentStep + 1) / recipe.steps.length) * 100;

  useEffect(() => {
    // Cleanup on unmount
    return () => {
      stopAudio();
    };
  }, []);

  const stopAudio = () => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  const handleSpeak = () => {
    if (isSpeaking) {
      stopAudio();
      return;
    }

    if (!window.speechSynthesis) {
      console.error("Speech Synthesis not supported in this browser.");
      return;
    }

    // Cancel any current speech
    window.speechSynthesis.cancel();

    const textToSpeak = recipe.steps[currentStep];
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    
    // Optional: Try to find a good sounding voice
    const voices = window.speechSynthesis.getVoices();
    const premiumVoice = voices.find(v => v.name.includes('Google') || v.name.includes('Premium') || v.lang === 'en-US');
    if (premiumVoice) utterance.voice = premiumVoice;

    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  };

  const changeStep = (newStep: number) => {
    stopAudio();
    setCurrentStep(newStep);
  };

  return (
    <div className="flex-1 flex flex-col space-y-14 animate-in fade-in duration-700">
      <div className="flex justify-between items-start">
        <div className="space-y-1">
          <button onClick={onBack} className="text-slate-500 hover:text-slate-700 flex items-center gap-2 mb-2 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Exit Execution Mode
          </button>
          <div className="flex items-center gap-3">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">{recipe.name}</h2>
            <div className="px-3 py-1 glass rounded-lg text-[10px] font-mono uppercase tracking-widest text-amber-500">Adaptive Mode: {recipe.difficulty}</div>
          </div>
          <p className="text-slate-600 font-mono text-[10px] uppercase tracking-widest">Cognitive Instruction Stream :: Local Synthesis Active</p>
        </div>

        <div className="flex items-center gap-4">
           <button 
            onClick={handleSpeak}
            className={`glass p-4 rounded-2xl transition-all ${isSpeaking ? 'bg-amber-500/20 text-amber-500' : 'text-slate-400 hover:bg-white/10'}`}
            title={isSpeaking ? "Stop Speaking" : "Start Speaking"}
           >
             {isSpeaking ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
           </button>
           <div className="text-right">
             <div className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Step Counter</div>
             <div className="text-xl font-bold text-slate-900">{currentStep + 1} / {recipe.steps.length}</div>
           </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center max-w-4xl mx-auto w-full">
        <div className="step-panel w-full glass p-12 rounded-[3rem] border-white/10 shadow-3xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-amber-600/5 blur-[80px] rounded-full -mr-20 -mt-20"></div>
          
          <div className="relative space-y-8">
            <div className="step-heading text-[10px] font-mono uppercase tracking-[0.4em] text-amber-500/70 mb-6">Instruction Block {currentStep + 1}</div>
            
            <p className="step-content text-3xl sm:text-4xl font-light leading-snug tracking-tight text-white/90">
              {recipe.steps[currentStep]}
            </p>

            <div className="flex items-center gap-4 pt-8">
              <div className="step-chip flex items-center gap-2 px-4 py-2 bg-slate-900 rounded-xl border border-white/5 text-xs text-slate-400 font-mono uppercase">
                <Info className="w-4 h-4" />
                Est Time: ~5M
              </div>
              {isSpeaking && (
                <div className="flex items-center gap-1">
                  {[1,2,3,4,5].map(i => (
                    <div key={i} className="w-1 bg-amber-500/60 rounded-full animate-pulse" style={{ height: `${Math.random() * 16 + 8}px`, animationDelay: `${i * 0.1}s` }}></div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="w-full flex items-center justify-between mt-12 gap-8">
          <button 
            onClick={() => changeStep(Math.max(0, currentStep - 1))}
            disabled={currentStep === 0}
            className="group flex items-center gap-3 px-8 py-5 glass rounded-3xl font-bold text-white disabled:opacity-30 transition-all hover:bg-white/10"
          >
            <ChevronLeft className="w-6 h-6 group-hover:-translate-x-1 transition-transform" />
            Previous Step
          </button>

          <div className="flex-1 max-w-md h-2 bg-slate-900 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-amber-600 to-orange-600 transition-all duration-500" style={{ width: `${progress}%` }}></div>
          </div>

          {currentStep === recipe.steps.length - 1 ? (
            <button 
              onClick={onComplete}
              className="flex items-center gap-3 px-10 py-5 bg-green-600 rounded-3xl font-bold text-white text-lg hover:shadow-2xl hover:shadow-green-600/30 transition-all"
            >
              Complete Sequence
              <CheckCircle className="w-6 h-6" />
            </button>
          ) : (
            <button 
              onClick={() => changeStep(Math.min(recipe.steps.length - 1, currentStep + 1))}
              className="group flex items-center gap-3 px-10 py-5 bg-white text-black rounded-3xl font-bold text-lg hover:shadow-2xl transition-all"
            >
              Next Intelligence Mode
              <ChevronRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default CookingMode;
