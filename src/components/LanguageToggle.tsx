import React from 'react';
import { Globe } from 'lucide-react';

interface LanguageToggleProps {
  currentLanguage: 'ar' | 'en';
  onToggle: (lang: 'ar' | 'en') => void;
}

export default function LanguageToggle({ currentLanguage, onToggle }: LanguageToggleProps) {
  return (
    <button
      id="lang-toggle-btn"
      onClick={() => onToggle(currentLanguage === 'ar' ? 'en' : 'ar')}
      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-full border border-gray-700 bg-gray-900/40 text-gray-200 hover:text-white hover:border-teal-500 hover:bg-gray-800 transition duration-300"
    >
      <Globe className="h-3.5 w-3.5 text-teal-400" />
      <span>{currentLanguage === 'ar' ? 'English' : 'العربية (RTL)'}</span>
    </button>
  );
}
