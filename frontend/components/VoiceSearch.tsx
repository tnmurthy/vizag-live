'use client';

import { useState } from 'react';
import { Mic, MicOff, Globe } from 'lucide-react';
import CivicCard from './ui/CivicCard';

export default function VoiceSearch() {
  const [isListening, setIsListening] = useState(false);
  const [lang, setLang] = useState<'EN' | 'TE'>('EN');
  const [transcript, setTranscript] = useState('');

  const toggleListening = () => {
    if (isListening) {
      setIsListening(false);
    } else {
      setIsListening(true);
      setTranscript('Listening...');
      setTimeout(() => {
        setTranscript(lang === 'EN' ? 'Show GVMC water bill payment page' : 'జీవీఎంసీ నీటి బిల్లు పేజీ చూపించు');
        setIsListening(false);
      }, 2000);
    }
  };

  return (
    <CivicCard className="p-5 space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white">Voice Assistant</h3>
        <button
          onClick={() => setLang(l => l === 'EN' ? 'TE' : 'EN')}
          className="flex items-center gap-1.5 px-2 py-1 bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 rounded text-[9px] font-black uppercase tracking-wider"
        >
          <Globe size={10} />
          <span>{lang === 'EN' ? 'English' : 'తెలుగు'}</span>
        </button>
      </div>

      <div className="flex items-center gap-4">
        <button
          onClick={toggleListening}
          className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
            isListening ? 'bg-rose-500 text-white animate-pulse' : 'bg-indigo-600 text-white hover:bg-indigo-700'
          }`}
        >
          {isListening ? <MicOff size={20} /> : <Mic size={20} />}
        </button>
        <div className="flex-1">
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Speech-to-Text Transcript</p>
          <p className="text-xs font-bold text-slate-700 dark:text-slate-300 mt-1 italic">
            {transcript || 'Tap mic to speak...'}
          </p>
        </div>
      </div>
    </CivicCard>
  );
}
