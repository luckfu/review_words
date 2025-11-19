import React, { useState, useCallback } from 'react';
import { fetchVocabularyBatch } from './services/geminiService';
import WordCard from './components/WordCard';
import { DifficultyLevel, WordData } from './types';
import { BookOpenIcon, SparklesIcon, AcademicCapIcon, TrophyIcon, RocketLaunchIcon, StarIcon } from '@heroicons/react/24/outline';

const App: React.FC = () => {
  const [hasStarted, setHasStarted] = useState(false);
  const [words, setWords] = useState<WordData[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [isRevealed, setIsRevealed] = useState(false);
  const [level, setLevel] = useState<DifficultyLevel>(DifficultyLevel.Level3);
  const [error, setError] = useState<string | null>(null);

  // Function to load words
  const loadWords = useCallback(async (targetLevel: DifficultyLevel, append: boolean = false) => {
    setLoading(true);
    setError(null);
    try {
      const newWords = await fetchVocabularyBatch(targetLevel, 3); // Fetch 3 at a time
      if (append) {
        setWords(prev => [...prev, ...newWords]);
      } else {
        setWords(newWords);
        setCurrentIndex(0);
        setIsRevealed(false);
      }
    } catch (err) {
      setError("Failed to load words. Please check your connection or API key.");
    } finally {
      setLoading(false);
    }
  }, []);

  const handleStart = (selectedLevel: DifficultyLevel) => {
    setLevel(selectedLevel);
    setHasStarted(true);
    loadWords(selectedLevel);
  };

  const handleNext = () => {
    setIsRevealed(false);
    // Pre-fetch more if getting close to end
    if (currentIndex === words.length - 2) {
        loadWords(level, true);
    }

    if (currentIndex >= words.length - 1) {
      // Wait for loading if we ran out
      if (!loading) {
         loadWords(level, true);
      }
    } else {
      setCurrentIndex(prev => prev + 1);
    }
  };

  const handleBackToMenu = () => {
    setHasStarted(false);
    setWords([]);
    setCurrentIndex(0);
    setIsRevealed(false);
  };

  const currentWord = words[currentIndex];

  // Onboarding Screen
  if (!hasStarted) {
    return (
      <div className="min-h-[100dvh] bg-slate-50 flex flex-col items-center justify-center p-4 overflow-y-auto">
        <div className="w-full max-w-md space-y-6 my-auto">
          
          <div className="text-center space-y-3">
             <div className="inline-flex items-center justify-center w-16 h-16 rounded-3xl bg-indigo-600 text-white shadow-xl shadow-indigo-200 mb-2">
                <BookOpenIcon className="w-8 h-8" />
             </div>
             <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Phonics Master</h1>
             <p className="text-slate-500 text-base px-4">Choose your proficiency level to begin your vocabulary journey.</p>
          </div>

          <div className="grid gap-3 pb-6">
            {[
              { l: DifficultyLevel.Level1, icon: StarIcon, title: "Beginner", desc: "Basic words & objects", color: "bg-emerald-50 text-emerald-600 border-emerald-200 hover:border-emerald-400" },
              { l: DifficultyLevel.Level2, icon: SparklesIcon, title: "Elementary", desc: "Daily conversation", color: "bg-cyan-50 text-cyan-600 border-cyan-200 hover:border-cyan-400" },
              { l: DifficultyLevel.Level3, icon: RocketLaunchIcon, title: "Intermediate", desc: "Standard text coverage", color: "bg-blue-50 text-blue-600 border-blue-200 hover:border-blue-400" },
              { l: DifficultyLevel.Level4, icon: AcademicCapIcon, title: "Advanced", desc: "Professional & Academic", color: "bg-indigo-50 text-indigo-600 border-indigo-200 hover:border-indigo-400" },
              { l: DifficultyLevel.Level5, icon: TrophyIcon, title: "Mastery", desc: "Literature & GRE", color: "bg-purple-50 text-purple-600 border-purple-200 hover:border-purple-400" },
            ].map((item) => (
              <button
                key={item.l}
                onClick={() => handleStart(item.l)}
                className={`flex items-center p-3 rounded-2xl border transition-all duration-300 group hover:shadow-md text-left ${item.color} bg-opacity-50 bg-white hover:bg-white`}
              >
                <div className={`p-2.5 rounded-xl mr-3 ${item.color.split(' ')[0]} bg-opacity-100`}>
                   <item.icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-bold text-slate-800 text-sm group-hover:text-black">{item.l}</div>
                  <div className="text-xs font-medium opacity-70 text-slate-600">{item.title}</div>
                </div>
                <div className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity text-slate-400">
                  &rarr;
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Main App Screen
  return (
    <div className="h-[100dvh] bg-slate-100 flex flex-col items-center overflow-hidden">
      
      {/* Header */}
      <header className="shrink-0 w-full max-w-md flex justify-between items-center p-4 pt-5 z-10">
        <div className="flex items-center gap-2 cursor-pointer active:opacity-70 transition-opacity" onClick={handleBackToMenu}>
          <div className="p-1.5 bg-indigo-600 rounded-lg shadow-md">
            <BookOpenIcon className="w-4 h-4 text-white" />
          </div>
          <div className="block">
            <h1 className="font-bold text-base text-slate-800 leading-none">Phonics Master</h1>
          </div>
        </div>

        <button 
          onClick={handleBackToMenu}
          className="flex items-center gap-1.5 text-[10px] font-bold text-indigo-600 bg-white px-2.5 py-1 rounded-full border border-indigo-100 shadow-sm hover:bg-indigo-50 transition-colors"
        >
           <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></span>
           {level}
        </button>
      </header>

      {/* Main Content - Flex Grow to fill remaining space */}
      <main className="w-full max-w-md flex-grow flex flex-col px-4 pb-4 overflow-hidden">
        {error ? (
           <div className="m-auto w-full bg-red-50 border border-red-200 text-red-700 p-6 rounded-3xl text-center shadow-sm">
             <p className="font-medium mb-2">Connection Error</p>
             <p className="text-sm opacity-80 mb-4">{error}</p>
             <button onClick={() => loadWords(level)} className="px-6 py-2 bg-red-100 hover:bg-red-200 text-red-800 rounded-full text-sm font-bold transition-colors">Try Again</button>
             <button onClick={handleBackToMenu} className="block w-full mt-4 text-xs text-red-400 underline">Change Level</button>
           </div>
        ) : !currentWord ? (
          <div className="w-full h-full bg-white rounded-3xl shadow-xl flex flex-col items-center justify-center space-y-6 animate-pulse p-8 border border-slate-100">
             <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center">
                <SparklesIcon className="w-8 h-8 text-indigo-200" />
             </div>
             <div className="space-y-3 w-full flex flex-col items-center">
                <div className="w-3/4 h-6 bg-slate-100 rounded-full"></div>
                <div className="w-1/2 h-3 bg-slate-100 rounded-full"></div>
             </div>
             <p className="text-slate-400 font-medium text-xs mt-4 uppercase tracking-wider">Curating {level}...</p>
          </div>
        ) : (
          <div className="w-full h-full relative">
            <WordCard 
              data={currentWord}
              isRevealed={isRevealed}
              onReveal={() => setIsRevealed(true)}
              onNext={handleNext}
              loading={loading && currentIndex >= words.length - 1}
            />
          </div>
        )}
      </main>
    </div>
  );
};

export default App;