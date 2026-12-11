import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';

interface AgriAIAssistantPageProps { onBack: () => void; }
interface Message { id: string; role: 'user' | 'assistant'; content: string; timestamp: Date; }

const SUGGESTED_QUERIES = [
  'Best crops to grow in July in Tamil Nadu?',
  'How to prevent paddy blast disease?',
  'PM-KISAN scheme eligibility?',
  'Soil health card apply panalama?',
  'Tomato yellowing leaves treatment?',
  'Kharif season subsidy apply pannunga',
];

const AgriAIAssistantPage: React.FC<AgriAIAssistantPageProps> = ({ onBack }) => {
  const [messages, setMessages] = useState<Message[]>([
    { id: '0', role: 'assistant', timestamp: new Date(),
      content: 'வணக்கம்! I am your TNAU Agriculture AI 🌱\n\nI can help with:\n• Crop advice & disease treatment\n• Government scheme information\n• Market price queries\n• Soil & fertilizer guidance\n\nAsk me anything in English or Tamil!' },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [language, setLanguage] = useState<'en' | 'ta'>('en');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;
    setMessages(prev => [...prev, { id: Date.now().toString(), role: 'user', content: text, timestamp: new Date() }]);
    setInput('');
    setIsLoading(true);

    try {
      const apiKey = (import.meta as any).env?.VITE_GEMINI_API_KEY || '';
      if (!apiKey) throw new Error('no key');
      const ai = new GoogleGenAI({ apiKey });
      const systemContext = `You are an expert agricultural AI assistant for Tamil Nadu farmers, powered by TNAU. ${language === 'ta' ? 'Respond primarily in Tamil but include English technical terms.' : 'Respond in English but include Tamil translations for key terms.'} Keep responses concise and practical. Use emojis. Always recommend TNAU Helpline: 1800-425-1551 for field verification.`;
      const response = await ai.models.generateContent({ model: 'gemini-2.0-flash', contents: [{ role: 'user', parts: [{ text: systemContext + '\n\nFarmer query: ' + text }] }] });
      setMessages(prev => [...prev, { id: (Date.now() + 1).toString(), role: 'assistant', content: response.text || 'Sorry, could not process your query.', timestamp: new Date() }]);
    } catch {
      const fallbacks: Record<string, string> = {
        'blast': '🌾 Rice Blast Treatment:\n1. Apply Tricyclazole 75% WP @ 0.6g/L\n2. Spray Propiconazole 25% EC @ 1ml/L\n3. Remove infected debris\n\nPrevention: Use resistant varieties ADT 43, CO 51',
        'subsidy': '🎁 Agricultural Subsidies:\n• Seed: 50% on HYV seeds\n• Fertilizer: 75% on Urea\n• Equipment: Up to ₹1L on tractors\n\nApply at nearest Agriculture Office: 1800-425-1551',
        'pm-kisan': '💰 PM-KISAN:\n• ₹6,000/year in 3 installments\n• Eligibility: All farmer families with land\n• Documents: Aadhaar, Land Records, Bank Account\n• Apply: pmkisan.gov.in or nearest CSC',
      };
      const matchKey = Object.keys(fallbacks).find(k => text.toLowerCase().includes(k));
      setMessages(prev => [...prev, { id: (Date.now() + 1).toString(), role: 'assistant', timestamp: new Date(),
        content: matchKey ? fallbacks[matchKey] : `🌱 For detailed guidance about "${text}":\n\n📞 TNAU Helpline: 1800-425-1551\n🌐 tnau.ac.in\n📍 Contact nearest Agricultural Extension Office`,
      }]);
    }
    setIsLoading(false);
  };

  return (
    <div className="h-full flex flex-col bg-stone-50 animate-page-enter">
      {/* Premium Header */}
      <div className="bg-gradient-to-br from-crimson-900 to-crimson-700 px-4 pt-5 pb-4 flex-shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={onBack} className="w-10 h-10 bg-white/15 backdrop-blur-sm rounded-full flex items-center justify-center active:scale-95 transition-transform">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
            </button>
            <div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-amber-400 rounded-full animate-pulse" />
                <h1 className="text-white font-black">Agri AI Assistant</h1>
              </div>
              <p className="text-amber-400 text-xs font-semibold">TNAU Powered • Tamil & English</p>
            </div>
          </div>
          <div className="flex bg-white/10 backdrop-blur-sm rounded-full p-1 border border-white/20">
            <button onClick={() => setLanguage('en')} className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${language === 'en' ? 'bg-white text-crimson-800' : 'text-white/70'}`}>EN</button>
            <button onClick={() => setLanguage('ta')} className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${language === 'ta' ? 'bg-white text-crimson-800' : 'text-white/70'}`}>தமிழ்</button>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {messages.map(msg => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'assistant' && (
              <div className="w-8 h-8 bg-gradient-to-br from-crimson-700 to-crimson-600 rounded-full flex items-center justify-center text-sm mr-2 flex-shrink-0 mt-1 shadow-sm">🌱</div>
            )}
            <div className={`max-w-[85%] rounded-2xl px-4 py-3 ${
              msg.role === 'user'
                ? 'bg-primary-700 text-white rounded-tr-sm shadow-sm'
                : 'bg-white text-stone-800 rounded-tl-sm shadow-sm border border-stone-100'
            }`}>
              <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.content}</p>
              <p className={`text-xs mt-1 ${msg.role === 'user' ? 'text-white/60' : 'text-stone-400'}`}>
                {msg.timestamp.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="w-8 h-8 bg-primary-700 rounded-full flex items-center justify-center text-sm mr-2 shadow-sm">🌱</div>
            <div className="bg-white rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm border border-stone-100">
              <div className="flex gap-1">
                {[0, 150, 300].map(d => <div key={d} className="w-2 h-2 bg-primary-600 rounded-full animate-bounce" style={{ animationDelay: `${d}ms` }} />)}
              </div>
            </div>
          </div>
        )}

        {messages.length === 1 && (
          <div className="mt-2 space-y-2">
            <p className="text-stone-400 text-xs">Quick Questions:</p>
            <div className="flex flex-wrap gap-2">
              {SUGGESTED_QUERIES.map((q, i) => (
                <button key={i} onClick={() => sendMessage(q)}
                  className="text-xs bg-white border border-brand-200 text-crimson-800 px-3 py-1.5 rounded-full active:scale-95 transition-transform shadow-sm font-medium">
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="flex-shrink-0 px-4 pb-4 pt-3 bg-white border-t border-stone-100">
        <div className="flex gap-2">
          <input type="text" value={input} onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(input); } }}
            placeholder={language === 'ta' ? 'உங்கள் கேள்வியை தமிழில் கேளுங்கள்...' : 'Ask about crops, schemes, diseases...'}
            className="flex-1 bg-stone-50 text-stone-800 text-sm rounded-2xl px-4 py-3 border-2 border-stone-200 focus:outline-none focus:border-crimson-700 transition-colors" />
          <button onClick={() => sendMessage(input)} disabled={!input.trim() || isLoading}
            className="w-12 h-12 bg-primary-700 hover:bg-primary-800 rounded-2xl flex items-center justify-center active:scale-95 transition-all disabled:opacity-50 shadow-sm">
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default AgriAIAssistantPage;
