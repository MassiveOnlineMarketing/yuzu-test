'use client';

import React, { useState, useRef, useEffect } from 'react';

interface Message {
  id: string;
  content: string;
  sender: 'user' | 'assistant';
  timestamp: Date;
  channel?: string;
}

interface LeadContext {
  status: string;
  phase: string;
  painPointsCount: number;
  objectionsCount: number;
  qualificationScore: number;
  conversationLength: number;
}

interface SingleAgentResponse {
  message: string;
  context: LeadContext;
  error?: string;
}

interface BusinessContext {
  companyName: string;
  industry: string;
  valueProposition: string;
  targetMarket: string;
  competitiveAdvantages: string[];
  products: Array<{
    name: string;
    description: string;
    benefits: string[];
    pricing?: string;
  }>;
}

interface ChatInterfaceSingleAgentProps {
  businessContext: BusinessContext;
  selectedChannel: 'whatsapp' | 'email' | 'webchat' | 'social';
}

export function ChatInterfaceSingleAgent({ businessContext, selectedChannel }: ChatInterfaceSingleAgentProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      content: `Hallo! 🚀 Ik ben je AI sales agent voor ${businessContext.companyName}. 

Appointiplier is dé AI-gedreven sales funnel platform dat bedrijven helpt van lead discovery tot conversie. Ik gebruik de SPIN-methodologie om natuurlijke gesprekken te voeren via verschillende kanalen.

${businessContext.valueProposition}

🎯 **Wat maken wij mogelijk?**
• Automatisch leads vinden via Google Maps, website bezoekers en social media
• 24/7 gesprekken voeren via WhatsApp, Instagram, LinkedIn en email
• Leads kwalificeren met AI-analyse (fit score, intent, authority, budget)
• Afspraken boeken, producten verkopen, reviews genereren

💪 **Onze specialisaties:**
${businessContext.competitiveAdvantages.map(advantage => `• ${advantage}`).join('\n')}

🏢 **Perfect voor:** ${businessContext.targetMarket}

**In één zin:** Stel je voor dat je een perfecte sales medewerker hebt die 24/7 werkt, nooit moe wordt, altijd vriendelijk is, en elke lead precies de juiste informatie geeft om een afspraak te boeken of een product te kopen.

Hoe kan ik je vandaag helpen met het automatiseren van jouw sales proces?`,
      sender: 'assistant',
      timestamp: new Date(),
      channel: selectedChannel
    }
  ]);

  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [context, setContext] = useState<LeadContext>({
    status: 'new',
    phase: 'situation',
    painPointsCount: 0,
    objectionsCount: 0,
    qualificationScore: 0,
    conversationLength: 1
  });
  const [leadId] = useState(() => `lead_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      content: inputValue.trim(),
      sender: 'user',
      timestamp: new Date(),
      channel: selectedChannel
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/single-agent/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: userMessage.content,
          leadId,
          channel: selectedChannel,
          businessContext: businessContext
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: SingleAgentResponse = await response.json();

      if (data.error) {
        throw new Error(data.error);
      }

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: data.message,
        sender: 'assistant',
        timestamp: new Date(),
        channel: selectedChannel
      };

      setMessages(prev => [...prev, assistantMessage]);
      setContext(data.context);

    } catch (error) {
      console.error('Chat error:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: 'Sorry, er is een fout opgetreden. Probeer het opnieuw.',
        sender: 'assistant',
        timestamp: new Date(),
        channel: selectedChannel
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const getChannelBadgeColor = (channel: string) => {
    switch (channel) {
      case 'whatsapp': return 'bg-green-100 text-green-800';
      case 'email': return 'bg-blue-100 text-blue-800';
      case 'webchat': return 'bg-purple-100 text-purple-800';
      case 'social': return 'bg-pink-100 text-pink-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new': return 'text-gray-600';
      case 'contacted': return 'text-blue-600';
      case 'qualified': return 'text-green-600';
      case 'proposal': return 'text-yellow-600';
      case 'negotiation': return 'text-orange-600';
      case 'closed_won': return 'text-green-700';
      case 'closed_lost': return 'text-red-600';
      case 'nurture': return 'text-purple-600';
      default: return 'text-gray-600';
    }
  };

  const getPhaseColor = (phase: string) => {
    switch (phase) {
      case 'situation': return 'text-blue-600';
      case 'problem': return 'text-red-600';
      case 'implication': return 'text-orange-600';
      case 'need_payoff': return 'text-green-600';
      case 'closing': return 'text-purple-600';
      default: return 'text-gray-600';
    }
  };

  return (
    <div className="flex h-[calc(100vh-2rem)] max-h-[800px] bg-white rounded-lg shadow-lg overflow-hidden">
      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold">AI Sales Agent - {businessContext.companyName}</h2>
              <p className="text-blue-100 text-sm">SPIN Methodology • Multi-Channel Support</p>
            </div>
            <div className="text-right">
              <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${getChannelBadgeColor(selectedChannel)}`}>
                {selectedChannel.toUpperCase()}
              </span>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-lg p-3 ${
                  message.sender === 'user'
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-900'
                }`}
              >
                <div className="whitespace-pre-wrap">{message.content}</div>
                <div className="text-xs mt-2 opacity-75">
                  {message.timestamp.toLocaleTimeString()}
                  {message.channel && (
                    <span className="ml-2 px-1.5 py-0.5 bg-black bg-opacity-20 rounded text-xs">
                      {message.channel}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-gray-100 text-gray-900 rounded-lg p-3">
                <div className="flex space-x-2">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <form onSubmit={handleSubmit} className="p-4 border-t border-gray-200">
          <div className="flex space-x-2">
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={`Type your message for ${selectedChannel}...`}
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={isLoading || !inputValue.trim()}
              className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Send
            </button>
          </div>
        </form>
      </div>

      {/* Context Panel */}
      <div className="w-80 bg-gray-50 border-l border-gray-200 p-4 overflow-y-auto">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Lead Context</h3>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Lead ID</label>
            <p className="text-sm text-gray-600 font-mono break-all">{leadId}</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <p className={`text-sm font-medium capitalize ${getStatusColor(context.status)}`}>
              {context.status.replace('_', ' ')}
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">SPIN Phase</label>
            <p className={`text-sm font-medium capitalize ${getPhaseColor(context.phase)}`}>
              {context.phase.replace('_', ' ')}
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Qualification Score</label>
            <div className="flex items-center">
              <div className="flex-1 bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${context.qualificationScore}%` }}
                ></div>
              </div>
              <span className="ml-2 text-sm text-gray-600">{context.qualificationScore}%</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Pain Points</label>
              <p className="text-2xl font-bold text-red-600">{context.painPointsCount}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Objections</label>
              <p className="text-2xl font-bold text-orange-600">{context.objectionsCount}</p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Conversation Length</label>
            <p className="text-2xl font-bold text-gray-600">{context.conversationLength}</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Channel</label>
            <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${getChannelBadgeColor(selectedChannel)}`}>
              {selectedChannel.toUpperCase()}
            </span>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-gray-200">
          <h4 className="text-sm font-semibold text-gray-900 mb-2">Business Context</h4>
          <div className="text-xs text-gray-600 space-y-1">
            <p><strong>Industry:</strong> {businessContext.industry}</p>
            <p><strong>Target:</strong> {businessContext.targetMarket}</p>
            <p><strong>Products:</strong> {businessContext.products.length} configured</p>
          </div>
        </div>
      </div>
    </div>
  );
}