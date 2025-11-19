import React from 'react';
import { PhonicsPart } from '../types';
import { SpeakerWaveIcon } from '@heroicons/react/24/solid';

interface PhonicsVisualizerProps {
  parts: PhonicsPart[];
  isRevealed: boolean;
}

const PhonicsVisualizer: React.FC<PhonicsVisualizerProps> = ({ parts, isRevealed }) => {
  
  const playSound = (text: string, e: React.MouseEvent) => {
    e.stopPropagation();
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    // Lower rate slightly for individual sounds to be clearer
    utterance.rate = 0.8; 
    utterance.pitch = 1.1;
    window.speechSynthesis.speak(utterance);
  };

  // Reduced margin-y from my-6 to my-3 for better mobile fit
  return (
    <div className="flex flex-wrap justify-center items-end gap-2 sm:gap-3 my-3 w-full px-1">
      {parts.map((part, index) => {
        let colorClass = "bg-slate-100 text-slate-400 border-slate-200";
        let hoverClass = "";
        
        if (isRevealed) {
          switch (part.type) {
            case 'vowel':
              colorClass = "bg-red-50 text-red-600 border-red-200";
              hoverClass = "hover:bg-red-100 hover:border-red-300";
              break;
            case 'consonant':
              colorClass = "bg-blue-50 text-blue-600 border-blue-200";
              hoverClass = "hover:bg-blue-100 hover:border-blue-300";
              break;
            case 'silent':
              colorClass = "bg-gray-50 text-gray-400 border-gray-200 opacity-60";
              hoverClass = "hover:bg-gray-100";
              break;
            case 'combo':
              colorClass = "bg-purple-50 text-purple-600 border-purple-200";
              hoverClass = "hover:bg-purple-100 hover:border-purple-300";
              break;
          }
        }

        // Use the 'reading' property for TTS if available, otherwise fallback to grapheme
        // If it's silent, we might simply play nothing or the grapheme, but let's use the reading provided by AI (which might be empty or silent)
        const textToSpeak = part.reading || part.grapheme;
        const isClickable = isRevealed && part.type !== 'silent';

        return (
          <div key={index} className="flex flex-col items-center group relative">
             {/* Phoneme (Sound) */}
            <div 
              className={`
                mb-1 text-xs sm:text-sm font-mono transition-all duration-500 
                ${isRevealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}
                ${part.type === 'silent' ? 'line-through decoration-red-400' : ''}
                text-slate-500
              `}
            >
              /{part.phoneme}/
            </div>

            {/* Grapheme (Letters) - Compact padding on mobile */}
            <button 
              onClick={(e) => isClickable && playSound(textToSpeak, e)}
              disabled={!isClickable}
              className={`
                relative px-3 py-2 sm:px-4 sm:py-3 rounded-xl text-xl sm:text-2xl font-bold border-b-4 shadow-sm transition-all duration-200
                ${colorClass}
                ${isClickable ? `cursor-pointer active:scale-95 active:border-b-0 active:translate-y-1 ${hoverClass}` : 'cursor-default'}
              `}
              title={isClickable ? `Click to hear "${textToSpeak}"` : ""}
            >
              {part.grapheme}
              
              {isClickable && (
                <div className="absolute -top-2 -right-2 bg-white rounded-full p-0.5 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity border border-slate-100 hidden sm:block">
                   <SpeakerWaveIcon className="w-3 h-3 text-indigo-500" />
                </div>
              )}
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default PhonicsVisualizer;