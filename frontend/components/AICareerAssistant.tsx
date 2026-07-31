'use client';

import { useState } from 'react';
import { Bot, Send, Sparkles, X, Minimize2, Maximize2, MessageSquare, ChevronRight, User } from 'lucide-react';
import CivicCard from '@/components/ui/CivicCard';

interface Message {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  suggestedActions?: string[];
}

const QUICK_PROMPTS = [
  "What skills should I learn?",
  "What companies hired Python developers this week?",
  "What companies laid off employees?",
  "What AI jobs are trending?",
  "Show remote internships.",
  "Suggest companies matching my resume."
];

export default function AICareerAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'm1',
      sender: 'assistant',
      text: 'Hello! I am your AI Career Assistant. I monitor real-time hiring trends, tech news, skill demands, and layoffs. How can I accelerate your tech career today?',
      timestamp: 'Just now',
      suggestedActions: [
        "Top Remote AI Internships",
        "High Paying Python Jobs",
        "Layoff Summary This Month"
      ]
    }
  ]);

  const handleSend = (textToSend?: string) => {
    const query = textToSend || input;
    if (!query.trim()) return;

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInput('');

    // Generate intelligent AI response based on query keywords
    setTimeout(() => {
      let replyText = "Based on our live market intelligence, prompt engineering, AI agent development (LangGraph/CrewAI), and FastAPI remain the fastest-growing skillsets across Microsoft, OpenAI, and NVIDIA.";
      let suggestions: string[] = [];

      const lower = query.toLowerCase();
      if (lower.includes('python')) {
        replyText = "This week, Microsoft, Amazon, OpenAI, and Razorpay listed 120+ open positions requiring Python, FastAPI, and PyTorch. Average salary ranges from ₹22L to ₹55L PA.";
        suggestions = ["View Microsoft Jobs", "Learn FastAPI & LangGraph"];
      } else if (lower.includes('layoff')) {
        replyText = "Layoff activity remains targeted rather than widespread. Amazon AWS reallocated 180 positions from physical store tech to AI datacenters, while Cisco adjusted 350 roles towards AI networking.";
        suggestions = ["View Verified Layoffs", "Trending Resilient Skills"];
      } else if (lower.includes('internship') || lower.includes('remote')) {
        replyText = "We have 140+ verified remote AI internships open across OpenAI, Anthropic, and Hyderabad innovation labs with stipends ranging from ₹35,000 to ₹60,000/month.";
        suggestions = ["Apply for Anthropic Remote", "Apply for OpenAI Internships"];
      } else if (lower.includes('skill') || lower.includes('learn')) {
        replyText = "We recommend learning Model Context Protocol (MCP) alongside LangGraph and Next.js 15. Engineers with these skills saw a 42% spike in recruiter outreach this month.";
        suggestions = ["Skill Roadmap for MCP", "Top Certifications 2026"];
      }

      const botMsg: Message = {
        id: `b-${Date.now()}`,
        sender: 'assistant',
        text: replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestedActions: suggestions
      };

      setMessages(prev => [...prev, botMsg]);
    }, 600);
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-20 right-6 z-50 flex items-center gap-2.5 px-4 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full shadow-2xl shadow-indigo-600/50 transition-all transform hover:scale-105"
      >
        <div className="relative">
          <Bot size={22} />
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 rounded-full animate-ping" />
        </div>
        <span className="text-xs font-black uppercase tracking-wider hidden sm:inline">AI Career Assistant</span>
      </button>
    );
  }

  return (
    <div className="fixed bottom-20 right-4 sm:right-6 z-50 w-[calc(100vw-2rem)] sm:w-[400px] max-h-[580px] flex flex-col rounded-2xl shadow-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden transition-all">
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
            <Sparkles size={18} />
          </div>
          <div>
            <h3 className="text-xs font-black uppercase tracking-wider">AI Career Assistant</h3>
            <p className="text-[10px] text-indigo-100 font-medium">Real-time Hiring & Market Intelligence</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button 
            onClick={() => setIsMinimized(!isMinimized)} 
            className="p-1 hover:bg-white/10 rounded text-white/80"
          >
            {isMinimized ? <Maximize2 size={16} /> : <Minimize2 size={16} />}
          </button>
          <button 
            onClick={() => setIsOpen(false)} 
            className="p-1 hover:bg-white/10 rounded text-white/80"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {!isMinimized && (
        <>
          {/* Chat Messages */}
          <div className="flex-1 p-4 space-y-4 overflow-y-auto max-h-[360px] bg-slate-50/50 dark:bg-slate-950/40">
            {messages.map((m) => (
              <div key={m.id} className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}>
                <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs ${
                  m.sender === 'user' 
                    ? 'bg-indigo-600 text-white rounded-br-none' 
                    : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700/60 rounded-bl-none shadow-sm'
                }`}>
                  <p className="leading-relaxed">{m.text}</p>
                  <span className="text-[9px] opacity-60 mt-1.5 block text-right">{m.timestamp}</span>
                </div>

                {m.suggestedActions && m.suggestedActions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {m.suggestedActions.map((action, i) => (
                      <button
                        key={i}
                        onClick={() => handleSend(action)}
                        className="text-[10px] font-bold px-2.5 py-1 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 rounded-full border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100 transition-colors"
                      >
                        {action}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Quick Prompts Carousel */}
          <div className="px-3 py-2 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex gap-1.5 overflow-x-auto no-scrollbar">
            {QUICK_PROMPTS.map((qp, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(qp)}
                className="whitespace-nowrap px-2.5 py-1 text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              >
                {qp}
              </button>
            ))}
          </div>

          {/* Input Box */}
          <div className="p-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2">
            <input
              type="text"
              placeholder="Ask career, hiring, or skills questions..."
              className="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-900 dark:text-white focus:outline-none focus:border-indigo-600"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            />
            <button
              onClick={() => handleSend()}
              className="p-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-all"
            >
              <Send size={16} />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
