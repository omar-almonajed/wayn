import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Sparkles, RefreshCw, Bot } from 'lucide-react';
import { ChatMessage } from '../types';

interface AIChatbotProps {
  language: 'ar' | 'en';
}

export default function AIChatbot({ language }: AIChatbotProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init',
      sender: 'ai',
      text: language === 'ar' 
        ? 'أهلين بك يا طيب! أنا مساعد وين؟ الذكي، فيني ساعدك تلاقي مستلزمات طبية، قطع سيارات مفقودة، تسعير التقنيات بدمشق وحلب، أو أي خدمة تانية. شلون حابب ساعدك اليوم؟'
        : 'Welcome! I am your Wayn? AI personal shopper. I can help find medicines, car parts, electronics, and overall local pricing. How can I serve you today?',
      timestamp: new Date().toISOString()
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  
  const bottomRef = useRef<HTMLDivElement>(null);
  const isAr = language === 'ar';

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: 'usr-' + Math.random().toString(36).substring(2),
      sender: 'user',
      text: input,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [...messages, userMsg] })
      });
      const data = await response.json();
      
      const aiReply: ChatMessage = {
        id: 'ai-' + Math.random().toString(36).substring(2),
        sender: 'ai',
        text: data.text || 'عذراً يا طيب، واجهت مشكلة صغيرة بالاتصال. جرب تسألني مرة تانية!',
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, aiReply]);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="ai-chatbot-root" className="fixed bottom-6 left-6 z-50 font-sans text-right">
      {/* Floating Action Button */}
      {!isOpen && (
        <button
          id="chat-toggle-floating-btn"
          onClick={() => setIsOpen(true)}
          className="bg-gradient-to-tr from-teal-500 to-emerald-500 text-white p-4 rounded-full shadow-2xl hover:scale-110 active:scale-95 transition-all duration-300 flex items-center gap-2 group border border-teal-400/40 cursor-pointer"
        >
          <Sparkles className="h-4 w-4 text-emerald-100 animate-pulse" />
          <span className="text-xs font-bold max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-500 ease-out whitespace-nowrap">
            {isAr ? 'اسأل مساعد وين؟ الشامي' : 'Ask Wayn? AI'}
          </span>
          <MessageSquare className="h-5.5 w-5.5" />
        </button>
      )}

      {/* Main Chat Drawer */}
      {isOpen && (
        <div className="w-[340px] sm:w-[380px] h-[500px] bg-gray-950 border border-gray-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col transition-all duration-300">
          
          {/* Header */}
          <div className="bg-gradient-to-r from-gray-900 to-slate-900 border-b border-gray-800 px-4 py-3 flex items-center justify-between">
            <button
              onClick={() => setIsOpen(false)}
              className="text-gray-400 hover:text-white p-1 rounded-lg hover:bg-gray-800/60 transition"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2">
              <div className="text-right">
                <h4 className="text-xs font-bold text-white flex items-center gap-1 justify-end">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping inline-block" />
                  <span>{isAr ? 'مساعد وين؟ الذكي' : 'Wayn? AI Assistant'}</span>
                </h4>
                <p className="text-[10px] text-teal-400 font-medium">
                  {isAr ? 'خبير السوق السورية والأدوية والأسعار' : 'Syrian Market & Pricing Expert'}
                </p>
              </div>
              <div className="w-9 h-9 rounded-full bg-teal-950/60 border border-teal-500/20 flex items-center justify-center text-teal-400 font-bold shrink-0">
                <Bot className="h-4.5 w-4.5" />
              </div>
            </div>
          </div>

          {/* Message scroll container */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-950/40">
            {messages.map((m) => {
              const isAI = m.sender === 'ai';
              return (
                <div
                  key={m.id}
                  className={`flex items-start gap-2.5 ${isAI ? 'flex-row' : 'flex-row-reverse'}`}
                >
                  {isAI ? (
                    <div className="w-7 h-7 rounded-full bg-teal-900/30 border border-teal-500/10 flex items-center justify-center text-[10px] text-teal-400 shrink-0 select-none">
                      W?
                    </div>
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center text-[10px] text-gray-300 shrink-0 select-none">
                      {isAr ? 'أنت' : 'You'}
                    </div>
                  )}
                  
                  <div className={`p-3 rounded-2xl max-w-[80%] text-xs font-sans leading-relaxed ${
                    isAI
                      ? 'bg-gray-900 border border-gray-850 text-gray-100 rounded-tr-none'
                      : 'bg-teal-500 text-white rounded-tl-none font-medium text-left'
                  }`}>
                    {m.text}
                  </div>
                </div>
              );
            })}
            
            {loading && (
              <div className="flex items-start gap-2">
                <div className="w-7 h-7 rounded-full bg-teal-900/30 flex items-center justify-center text-[10px] text-teal-400 shrink-0 select-none">
                  W?
                </div>
                <div className="bg-gray-900 border border-gray-850 p-3 rounded-2xl rounded-tr-none text-xs text-gray-400 flex items-center gap-1.5">
                  <RefreshCw className="h-3.5 w-3.5 animate-spin text-teal-400" />
                  <span>{isAr ? 'جاري كتابة الرد بالعامية السورية...' : 'Drafting response in Syrian...'}</span>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Form input */}
          <form onSubmit={handleSend} className="p-3 border-t border-gray-800 bg-gray-950 flex gap-2">
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="bg-teal-500 hover:bg-teal-600 disabled:opacity-40 disabled:hover:bg-teal-500 text-white p-2 px-3 rounded-xl transition cursor-pointer"
            >
              <Send className="h-4 w-4" />
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={isAr ? 'اسألني: "شقد سعر فحمات الزيت بالبلد؟"' : 'Ask: "What is oil filter pricing here?"'}
              className="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-gray-800 text-xs text-white focus:outline-none focus:ring-1 focus:ring-teal-500 text-right"
            />
          </form>
        </div>
      )}
    </div>
  );
}
