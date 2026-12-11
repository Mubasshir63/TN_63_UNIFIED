import { EmojiIcon } from '../../components/icons/EmojiIcon';
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';
import { TN_MINISTRIES, TN_FEATURED_SCHEMES } from '../../data/tnMinistriesData';
import type { TNMinistry } from '../../types';

interface TNAIAssistantPageProps { onBack: () => void; onNavigateToMinistry?: (id: string) => void; }

interface Message { id: string; role: 'user' | 'assistant'; content: string; ministry?: TNMinistry; timestamp: Date; }

const QUICK_PROMPTS = [
  'I need a ration card', 'How to apply for patta?', 'Agriculture loan schemes',
  'School admission process', 'Housing scheme eligibility', 'Health insurance for poor families',
  'Driving license renewal', 'Business registration help',
];

const TNAIAssistantPage: React.FC<TNAIAssistantPageProps> = ({ onBack, onNavigateToMinistry }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '0', role: 'assistant', timestamp: new Date(),
      content: 'வணக்கம்! Welcome to TN Government AI Assistant 🏛️\n\nI can help you:\n• Find the right ministry for your needs\n• Know which schemes you qualify for\n• Guide you through application processes\n• Answer in Tamil or English\n\nWhat service do you need today?',
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;
    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: text, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const apiKey = (import.meta as any).env?.VITE_GEMINI_API_KEY || '';
      if (!apiKey) throw new Error('no key');

      const ministrySummary = TN_MINISTRIES.map(m => `- ${m.name} (${m.id}): ${m.description} — Services: ${m.services.map(s => s.name).join(', ')}`).join('\n');
      const schemesSummary = TN_FEATURED_SCHEMES.map(s => `- ${s.title}: ${s.description} (Ministry: ${s.ministryId})`).join('\n');

      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: 'gemini-2.0-flash',
        contents: [{
          role: 'user',
          parts: [{ text: `You are the Tamil Nadu Government AI Assistant helping citizens navigate government services.\n\nTamil Nadu has these 34 ministries and their services:\n${ministrySummary}\n\nActive Schemes:\n${schemesSummary}\n\nCitizen query: "${text}"\n\nPlease:\n1. Identify which ministry or department can help\n2. Suggest the specific service or scheme\n3. Provide step-by-step guidance\n4. Mention required documents\n5. Add helpline numbers if relevant (CM Helpline: 1916, Revenue: 1800-425-0441)\n\nIf query is in Tamil, respond in Tamil. Keep it concise and helpful with emojis.` }]
        }],
      });

      const responseText = response.text || '';
      let routedMinistry: TNMinistry | undefined;
      TN_MINISTRIES.forEach(m => {
        if (responseText.toLowerCase().includes(m.name.toLowerCase().split(' ')[0]) || responseText.toLowerCase().includes(m.id)) {
          routedMinistry = m;
        }
      });

      setMessages(prev => [...prev, { id: (Date.now() + 1).toString(), role: 'assistant', content: responseText, ministry: routedMinistry, timestamp: new Date() }]);
    } catch {
      const lowerText = text.toLowerCase();
      let routedMinistry: TNMinistry | undefined;
      let fallbackResponse = '';

      if (lowerText.includes('ration') || lowerText.includes('food') || lowerText.includes('pds')) {
        routedMinistry = TN_MINISTRIES.find(m => m.id === 'food');
        fallbackResponse = '🛒 For ration card services, contact the **Food, Civil Supplies and Consumer Protection** department.\n\n📋 To apply for a new ration card:\n1. Visit nearest ration shop or e-Sevai center\n2. Documents: Aadhaar, Address proof, Income certificate\n3. Apply online at tnpds.gov.in\n\n📞 Helpline: 1967';
      } else if (lowerText.includes('patta') || lowerText.includes('land')) {
        routedMinistry = TN_MINISTRIES.find(m => m.id === 'revenue');
        fallbackResponse = '📊 For land records and patta, contact the **Revenue and Disaster Management** department.\n\n📋 To apply for patta:\n1. Visit district collectorate or apply online\n2. Documents: Old patta, Aadhaar, Survey sketch\n3. Processing time: 15 working days\n\n📞 Revenue Helpline: 1800-425-0441';
      } else if (lowerText.includes('farm') || lowerText.includes('crop') || lowerText.includes('agri')) {
        routedMinistry = TN_MINISTRIES.find(m => m.id === 'agriculture-ministry');
        fallbackResponse = '🌱 For agriculture services, contact the **Agriculture and Farmers Welfare** department.\n\n🎁 Key schemes available:\n• PM-KISAN: ₹6,000/year for all farmers\n• PMFBY: Crop insurance at subsidized rates\n• Soil Health Card: Free soil testing\n\n📞 TNAU Helpline: 1800-425-1551';
      } else if (lowerText.includes('health') || lowerText.includes('hospital') || lowerText.includes('insurance')) {
        routedMinistry = TN_MINISTRIES.find(m => m.id === 'health');
        fallbackResponse = '🏥 For health services, contact the **Health, Medical Education and Family Welfare** department.\n\n💊 Key schemes:\n• CMCHIS: Free treatment up to ₹5L/year\n• 108 Ambulance: Free emergency ambulance\n• TB Free TN: Free TB treatment\n\n📞 Health Helpline: 104';
      } else {
        fallbackResponse = `🏛️ I'll help you find the right government department for "${text}".\n\nTamil Nadu has 34 ministries covering all citizen services. For immediate assistance:\n\n📞 CM Helpline: **1916** (24×7)\n📞 e-Sevai: **1100**\n🌐 Portal: www.tnega.tn.gov.in\n\nBrowse all ministries to find the exact service you need!`;
      }

      setMessages(prev => [...prev, { id: (Date.now() + 1).toString(), role: 'assistant', content: fallbackResponse, ministry: routedMinistry, timestamp: new Date() }]);
    }
    setIsLoading(false);
  };

  return (
    <div className="h-full flex flex-col bg-gray-50 animate-page-enter">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 px-4 pt-4 pb-4 flex-shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 -ml-1 text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-primary-600 rounded-full animate-pulse" />
              <h1 className="text-gray-800 font-bold">TN Gov AI Assistant</h1>
            </div>
            <p className="text-crimson-700 text-xs">Routing engine for all 34 TN Ministries • Tamil & English</p>
          </div>
          <span className="text-2xl">🏛️</span>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {messages.map(msg => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'assistant' && (
              <div className="w-8 h-8 bg-gradient-to-br from-crimson-500 to-crimson-700 rounded-full flex items-center justify-center text-sm mr-2 flex-shrink-0 mt-1 shadow-sm">🏛️</div>
            )}
            <div className="max-w-[85%] space-y-2">
              <div className={`rounded-2xl px-4 py-3 ${msg.role === 'user' ? 'bg-primary-600 text-white rounded-tr-sm' : 'bg-white text-gray-800 rounded-tl-sm shadow-sm border border-gray-100'}`}>
                <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                <p className={`text-xs mt-1 ${msg.role === 'user' ? 'text-white/60' : 'text-gray-400'}`}>
                  {msg.timestamp.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
              {msg.ministry && onNavigateToMinistry && (
                <button
                  onClick={() => onNavigateToMinistry(msg.ministry!.id)}
                  className={`bg-gradient-to-r ${msg.ministry.color} rounded-2xl px-4 py-2.5 flex items-center gap-3 active:scale-95 transition-transform shadow-sm`}
                >
                  <span className="text-xl"><EmojiIcon emoji={msg.ministry.icon} className="w-5 h-5" /></span>
                  <div className="text-left">
                    <p className="text-white text-xs font-bold">Go to Ministry →</p>
                    <p className="text-white/70 text-xs">{msg.ministry.name}</p>
                  </div>
                </button>
              )}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center text-sm mr-2 shadow-sm">🏛️</div>
            <div className="bg-white rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm border border-gray-100">
              <div className="flex gap-1">
                {[0, 150, 300].map(d => <div key={d} className="w-2 h-2 bg-primary-600 rounded-full animate-bounce" style={{ animationDelay: `${d}ms` }} />)}
              </div>
            </div>
          </div>
        )}

        {messages.length === 1 && (
          <div className="space-y-2">
            <p className="text-gray-400 text-xs">Common requests:</p>
            <div className="flex flex-wrap gap-2">
              {QUICK_PROMPTS.map((q, i) => (
                <button key={i} onClick={() => sendMessage(q)}
                  className="text-xs bg-white border border-brand-200 text-crimson-700 px-3 py-1.5 rounded-full active:scale-95 transition-transform shadow-sm font-medium">
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="flex-shrink-0 px-4 pb-4 pt-3 bg-white border-t border-gray-100">
        <div className="flex gap-2">
          <input type="text" value={input} onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(input); } }}
            placeholder="Ask in Tamil or English..."
            className="flex-1 bg-gray-50 text-gray-800 text-sm rounded-2xl px-4 py-3 border-2 border-gray-200 focus:outline-none focus:border-primary-500 transition-colors" />
          <button onClick={() => sendMessage(input)} disabled={!input.trim() || isLoading}
            className="w-12 h-12 bg-primary-600 rounded-2xl flex items-center justify-center active:scale-95 transition-transform disabled:opacity-50 shadow-sm">
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default TNAIAssistantPage;
