import React from 'react';
import { WordData } from '../types';
import PhonicsVisualizer from './PhonicsVisualizer';
import { SpeakerWaveIcon, EyeIcon, ArrowPathIcon } from '@heroicons/react/24/solid';

interface WordCardProps {
  data: WordData;
  isRevealed: boolean;
  onReveal: () => void;
  onNext: () => void;
  loading: boolean;
}

const WordCard: React.FC<WordCardProps> = ({ data, isRevealed, onReveal, onNext, loading }) => {
  
  const handleSpeak = (e: React.MouseEvent) => {
    e.stopPropagation();
    const utterance = new SpeechSynthesisUtterance(data.word);
    utterance.lang = 'en-US';
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  };

  return (
    // Changed h-[600px] to h-full and added flex layout
    <div className="w-full h-full bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100 transition-all duration-500 flex flex-col">
      
      {/* Top Section: Word and IPA (Fixed/Shrinkable but visible) */}
      <div className="shrink-0 relative p-6 bg-gradient-to-br from-indigo-50 to-blue-50 flex flex-col items-center justify-center">
        <div className="absolute top-4 right-4">
          <span className="inline-block px-2 py-1 bg-white/60 rounded-md text-[10px] font-bold text-indigo-400 uppercase tracking-wider border border-indigo-100">
            {data.partOfSpeech}
          </span>
        </div>

        <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-800 tracking-tight mb-1 text-center break-words max-w-full">
          {data.word}
        </h1>
        
        <div className="flex items-center gap-2 mt-2">
           <span className="text-slate-500 font-mono text-base sm:text-lg bg-white/50 px-3 py-0.5 rounded-full">
            /{data.ipa}/
           </span>
           <button 
             onClick={handleSpeak}
             className="p-1.5 bg-indigo-100 hover:bg-indigo-200 text-indigo-600 rounded-full transition-colors"
             aria-label="Pronounce word"
           >
             <SpeakerWaveIcon className="w-4 h-4" />
           </button>
        </div>
      </div>

      {/* Middle Section: Phonics Visualizer (Fixed/Shrinkable) */}
      <div className="shrink-0 px-4 py-2 bg-white flex flex-col items-center justify-center border-b border-slate-50">
        <div className="w-full text-center mt-2">
            <span className="text-[10px] font-semibold text-slate-300 uppercase tracking-widest">Natural Phonics</span>
        </div>
        {/* Always set isRevealed to true for PhonicsVisualizer so it's accessible immediately */}
        <PhonicsVisualizer parts={data.phonics} isRevealed={true} />
      </div>

      {/* Bottom Section: Definition & Context (Scrollable Content) */}
      <div className={`
        flex-grow overflow-y-auto relative bg-slate-50 p-5 transition-all duration-500
      `}>
        {isRevealed ? (
            <div className="space-y-4 fade-in pb-2">
                <div>
                    <h3 className="text-[10px] font-bold text-slate-400 uppercase mb-1">Definition</h3>
                    <p className="text-lg font-medium text-slate-800 font-serif leading-snug">{data.definition}</p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                    <h3 className="text-[10px] font-bold text-slate-400 uppercase mb-1">Example</h3>
                    <p className="text-slate-600 italic text-sm leading-relaxed">"{data.exampleSentence}"</p>
                </div>
            </div>
        ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-slate-50 z-10">
                 <p className="text-slate-400 text-sm font-medium">Tap 'Reveal' for Meaning</p>
            </div>
        )}
      </div>

      {/* Action Buttons (Fixed at bottom) */}
      <div className="shrink-0 p-4 bg-white border-t border-slate-100 flex gap-3 z-20">
        {!isRevealed ? (
            <button 
                onClick={onReveal}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3.5 rounded-xl shadow-lg shadow-indigo-200 flex items-center justify-center gap-2 transition-all active:scale-95 text-sm sm:text-base"
            >
                <EyeIcon className="w-5 h-5" />
                Reveal Meaning
            </button>
        ) : (
            <button 
                onClick={onNext}
                disabled={loading}
                className="flex-1 bg-slate-800 hover:bg-slate-900 text-white font-semibold py-3.5 rounded-xl shadow-lg shadow-slate-200 flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed text-sm sm:text-base"
            >
                {loading ? (
                   <ArrowPathIcon className="w-5 h-5 animate-spin" />
                ) : (
                   <span>Next Word &rarr;</span>
                )}
            </button>
        )}
      </div>

    </div>
  );
};

export default WordCard;