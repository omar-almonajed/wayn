import React, { useState } from 'react';
import { Search, Mic, Sparkles, AlertCircle, RefreshCw, X } from 'lucide-react';

interface AISearchProps {
  onSearch: (query: string) => void;
  isLoading: boolean;
  language: 'ar' | 'en';
}

const SYRIAN_DIALECT_CHIPS = [
  { textAr: "وين بلاقي شاشة iPhone 14 بدمشق؟", textEn: "Where to find iPhone 14 screen in Damascus?" },
  { textAr: "بدي لابتوب للبرمجة تحت 500 دولار", textEn: "Need laptop under $500 for coding" },
  { textAr: "وين متوفر دواء أوكمنتين بدمشق؟", textEn: "Where is Augmentin medicine available?" },
  { textAr: "أرخص محل يبيع قطع غيار هيونداي؟", textEn: "Cheapest Hyundai auto spare parts?" }
];

export default function AISearch({ onSearch, isLoading, language }: AISearchProps) {
  const [val, setVal] = useState('');
  const [voiceRecording, setVoiceRecording] = useState(false);
  const [voiceNote, setVoiceNote] = useState('');

  const isAr = language === 'ar';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!val.trim()) return;
    onSearch(val);
  };

  const handleChipClick = (txt: string) => {
    setVal(txt);
    onSearch(txt);
  };

  const handleVoiceTrigger = () => {
    setVoiceRecording(true);
    setVoiceNote(isAr ? 'جاري الاستماع للنبّه باللهجة السورية...' : 'Listening to Syrian voice expression...');
    
    // Simulate real speech-to-text response
    setTimeout(() => {
      setVoiceRecording(false);
      const textCollected = isAr ? 'وين متوفر دواء باندول مع الأسعار بدمشق؟' : 'Where is Panadol available in Damascus?';
      setVal(textCollected);
      onSearch(textCollected);
    }, 2500);
  };

  return (
    <div id="ai-search-widget" className="w-full bg-slate-900 border border-teal-500/10 p-5 lg:p-7 rounded-2xl shadow-xl space-y-4">
      
      {/* Title Header with Glowing Sparkles logo */}
      <div className="flex items-center gap-2 justify-end text-right">
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5 justify-end">
            <span className="text-xs text-teal-400 font-bold uppercase tracking-wider">
              {isAr ? 'محرك بحث اللهجة السورية بالذكاء الاصطناعي' : 'Syrian Dialect AI Search Engine'}
            </span>
            <Sparkles className="h-4 w-4 text-teal-400 animate-pulse" />
          </div>
          <h2 className="text-lg lg:text-xl font-sans font-extrabold text-white mt-1">
            {isAr ? 'عن شو عم تدوّر بالبلد اليوم؟' : 'What are you searching for in the country today?'}
          </h2>
        </div>
      </div>

      {/* Primary Search Input form */}
      <form onSubmit={handleSubmit} className="relative mt-2">
        <input
          id="nlp-search-input"
          type="text"
          value={val}
          onChange={(e) => setVal(e.target.value)}
          placeholder={isAr ? 'جرب البحث: "بدي لابتوب مستعمل كفالة وممتاز للشغل بدمشق" ...' : 'Search local: "Need a used laptop with warranty in Damascus"...'}
          className="w-full pr-12 pl-24 py-4 rounded-xl text-sm bg-slate-950 border border-gray-800 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all duration-300 text-right font-sans"
        />

        {/* Search Submission magnifier */}
        <button
          type="submit"
          disabled={isLoading}
          className="absolute right-3.5 top-3.5 text-gray-400 hover:text-white transition duration-200"
        >
          {isLoading ? (
            <RefreshCw className="h-5 w-5 animate-spin text-teal-400" />
          ) : (
            <Search className="h-5 w-5 text-gray-400" />
          )}
        </button>

        {/* Audio Recording overlay trigger inside input */}
        <div className="absolute left-3.5 top-2.5 flex items-center gap-1.5 direction-ltr">
          <button
            type="button"
            onClick={handleVoiceTrigger}
            disabled={isLoading || voiceRecording}
            className={`p-2 rounded-lg transition-all ${
              voiceRecording
                ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                : 'bg-gray-800/60 text-gray-300 hover:text-white hover:bg-gray-700'
            }`}
            title={isAr ? 'بث صوتي بالعامية' : 'Voice search'}
          >
            <Mic className={`h-4 w-4 ${voiceRecording ? 'animate-bounce' : ''}`} />
          </button>
        </div>
      </form>

      {/* Voice feedback animation */}
      {voiceRecording && (
        <div className="bg-red-950/20 border border-red-500/20 rounded-lg p-2.5 flex items-center justify-between text-xs text-red-300 animate-pulse">
          <span>{voiceNote}</span>
          <div className="flex gap-0.5 items-end h-3">
            <span className="w-1 h-2 bg-red-400 rounded-full animate-bounce" />
            <span className="w-1 h-3 bg-red-400 rounded-full animate-bounce [animation-delay:0.2s]" />
            <span className="w-1 h-1 bg-red-400 rounded-full animate-bounce [animation-delay:0.4s]" />
          </div>
        </div>
      )}

      {/* Dialect Fast Chips collection */}
      <div className="pt-2">
        <p className="text-xs text-gray-400 text-right mb-2">
          {isAr ? 'أسئلة حية شائعة بلهجتنا السورية المعتادة:' : 'Popular local lookup inquiries:'}
        </p>
        <div className="flex flex-wrap gap-2 justify-end">
          {SYRIAN_DIALECT_CHIPS.map((chip, idx) => (
            <button
              id={`dialect-chip-${idx}`}
              key={idx}
              type="button"
              onClick={() => handleChipClick(isAr ? chip.textAr : chip.textEn)}
              className="px-3.5 py-1.5 text-[11px] lg:text-xs rounded-full border border-gray-800 bg-gray-950 text-slate-300 hover:text-teal-400 hover:border-teal-500/30 hover:bg-slate-900 transition-all duration-300 cursor-pointer font-sans"
            >
              {isAr ? chip.textAr : chip.textEn}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
