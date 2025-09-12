'use client';

import React, { useState } from 'react';
import { ChatInterfaceSingleAgent } from '../../components/ChatInterfaceSingleAgent';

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

const defaultBusinessContext: BusinessContext = {
  companyName: "Appointiplier",
  industry: "AI-Powered Sales Automation",
  valueProposition: "Appointiplier is een intelligente SaaS-platform dat de volledige sales journey automatiseert. We bouwen AI-agents die autonoom leads vinden, verrijken, kwalificeren, en converteren via gesprekken over meerdere kanalen zoals WhatsApp, Instagram, LinkedIn en email.",
  targetMarket: "Installatiebedrijven (Zonnepanelen, Airco, Keukens), SaaS & Tech Bedrijven, Consultants & Coaches, E-commerce & Retail bedrijven die hun sales proces willen automatiseren",
  competitiveAdvantages: [
    "24/7 beschikbare AI-agents die natuurlijke gesprekken voeren",
    "Multi-channel support: WhatsApp, Instagram, LinkedIn, email, SMS",
    "Automatische lead discovery via Google Maps, website tracking en social media",
    "Advanced lead qualification met AI-analyse (fit, intent, authority, budget scores)",
    "6 gespecialiseerde agents: Qualification, Sales, Appointment, Closing, Support & Nurture",
    "ROI van 200-500% bewezen bij bestaande klanten"
  ],
  products: [
    {
      name: "AI Lead Discovery",
      description: "Automatische lead generation via Google Maps scraping, website bezoekers identificatie en social media mining",
      benefits: [
        "Vind potentiële klanten in elke industrie + locatie",
        "Identificeer website bezoekers en hun contactgegevens", 
        "Monitor vacaturesites voor bedrijven met budget",
        "Social media engagement tracking"
      ],
      pricing: "Vanaf €199/maand voor 1000 leads"
    },
    {
      name: "Multi-Agent AI Conversations",
      description: "6 gespecialiseerde AI-agents die de volledige sales funnel beheren via alle communicatiekanalen",
      benefits: [
        "Qualification Agent voor lead scoring en intake",
        "Sales Agent voor objection handling en overtuigen",
        "Appointment Agent voor agenda management",
        "Closing Agent voor deal management",
        "Support Agent voor klantservice",
        "Nurture Agent voor lange termijn relaties"
      ],
      pricing: "Vanaf €499/maand voor onbeperkte gesprekken"
    },
    {
      name: "Complete Sales Automation Platform",
      description: "End-to-end platform van lead discovery tot conversie met dashboard, analytics en integraties",
      benefits: [
        "Real-time dashboard met lead pipeline overzicht",
        "Volledige gesprek analytics en performance tracking", 
        "Manual override en AI coaching mogelijkheden",
        "Integratie met CRM, agenda en betaalsystemen",
        "Custom branding en tone-of-voice per bedrijf"
      ],
      pricing: "Vanaf €999/maand voor complete automation"
    }
  ]
};

export default function SingleAgentPage() {
  const [showChat, setShowChat] = useState(false);
  const [businessContext, setBusinessContext] = useState<BusinessContext>(defaultBusinessContext);
  const [selectedChannel, setSelectedChannel] = useState<'whatsapp' | 'email' | 'webchat' | 'social'>('webchat');
  const [formData, setFormData] = useState(businessContext);

  const handleInputChange = (field: string, value: string | string[]) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleProductChange = (index: number, field: string, value: string | string[]) => {
    setFormData(prev => ({
      ...prev,
      products: prev.products.map((product, i) => 
        i === index ? { ...product, [field]: value } : product
      )
    }));
  };

  const addProduct = () => {
    setFormData(prev => ({
      ...prev,
      products: [
        ...prev.products,
        {
          name: "",
          description: "",
          benefits: [],
          pricing: ""
        }
      ]
    }));
  };

  const removeProduct = (index: number) => {
    setFormData(prev => ({
      ...prev,
      products: prev.products.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setBusinessContext(formData);
    setShowChat(true);
  };

  const resetAndGoBack = () => {
    setShowChat(false);
    setFormData(businessContext);
  };

  if (showChat) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-7xl mx-auto">
          <div className="mb-4 flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900">Single AI Sales Agent</h1>
            <button
              onClick={resetAndGoBack}
              className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors"
            >
              ← Back to Configuration
            </button>
          </div>
          <ChatInterfaceSingleAgent 
            businessContext={businessContext} 
            selectedChannel={selectedChannel}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            🤖 Single AI Sales Agent
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Een intelligente SPIN-metodologie gebaseerde sales agent die zich aanpast aan verschillende communicatiekanalen 
            en automatisch lead context bijhoudt.
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Channel Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Communicatiekanaal
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { value: 'whatsapp', label: 'WhatsApp', icon: '💬', color: 'green' },
                  { value: 'email', label: 'Email', icon: '📧', color: 'blue' },
                  { value: 'webchat', label: 'Web Chat', icon: '💻', color: 'purple' },
                  { value: 'social', label: 'Social', icon: '📱', color: 'pink' }
                ].map(channel => (
                  <label
                    key={channel.value}
                    className={`flex items-center justify-center p-4 border-2 rounded-lg cursor-pointer transition-all ${
                      selectedChannel === channel.value
                        ? `border-${channel.color}-500 bg-${channel.color}-50`
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="channel"
                      value={channel.value}
                      checked={selectedChannel === channel.value}
                      onChange={(e) => setSelectedChannel(e.target.value as unknown as 'whatsapp' | 'email' | 'webchat' | 'social')}
                      className="sr-only"
                    />
                    <div className="text-center">
                      <div className="text-2xl mb-2">{channel.icon}</div>
                      <div className="text-sm font-medium">{channel.label}</div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Business Information */}
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Bedrijfsnaam *
                </label>
                <input
                  type="text"
                  value={formData.companyName}
                  onChange={(e) => handleInputChange('companyName', e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Industrie *
                </label>
                <input
                  type="text"
                  value={formData.industry}
                  onChange={(e) => handleInputChange('industry', e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Value Proposition *
              </label>
              <textarea
                value={formData.valueProposition}
                onChange={(e) => handleInputChange('valueProposition', e.target.value)}
                rows={3}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Doelgroep *
              </label>
              <input
                type="text"
                value={formData.targetMarket}
                onChange={(e) => handleInputChange('targetMarket', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Bijv: Mid-size companies (50-500 employees) struggling with manual processes"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Competitieve Voordelen
              </label>
              <textarea
                value={formData.competitiveAdvantages.join('\n')}
                onChange={(e) => handleInputChange('competitiveAdvantages', e.target.value.split('\n').filter(line => line.trim()))}
                rows={4}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Elk voordeel op een nieuwe regel..."
              />
            </div>

            {/* Products */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <label className="block text-sm font-medium text-gray-700">
                  Producten/Services
                </label>
                <button
                  type="button"
                  onClick={addProduct}
                  className="bg-green-500 text-white px-3 py-1 rounded text-sm hover:bg-green-600"
                >
                  + Product Toevoegen
                </button>
              </div>
              
              {formData.products.map((product, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4 mb-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium">Product {index + 1}</h4>
                    {formData.products.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeProduct(index)}
                        className="text-red-500 hover:text-red-700 text-sm"
                      >
                        Verwijderen
                      </button>
                    )}
                  </div>
                  
                  <div className="grid md:grid-cols-2 gap-4 mb-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">Naam</label>
                      <input
                        type="text"
                        value={product.name}
                        onChange={(e) => handleProductChange(index, 'name', e.target.value)}
                        className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">Prijs</label>
                      <input
                        type="text"
                        value={product.pricing || ''}
                        onChange={(e) => handleProductChange(index, 'pricing', e.target.value)}
                        className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                  
                  <div className="mb-3">
                    <label className="block text-xs font-medium text-gray-600 mb-1">Beschrijving</label>
                    <textarea
                      value={product.description}
                      onChange={(e) => handleProductChange(index, 'description', e.target.value)}
                      rows={2}
                      className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Voordelen</label>
                    <textarea
                      value={product.benefits.join('\n')}
                      onChange={(e) => handleProductChange(index, 'benefits', e.target.value.split('\n').filter(line => line.trim()))}
                      rows={3}
                      className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                      placeholder="Elk voordeel op een nieuwe regel..."
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-center">
              <button
                type="submit"
                className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Start Sales Agent 🚀
              </button>
            </div>
          </form>
        </div>

        <div className="mt-8 bg-blue-50 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-900 mb-3">Features van de Single AI Sales Agent:</h3>
          <div className="grid md:grid-cols-2 gap-4 text-sm text-blue-800">
            <div className="space-y-2">
              <div className="flex items-center">
                <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                SPIN methodology implementation (Situation, Problem, Implication, Need-payoff)
              </div>
              <div className="flex items-center">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                Multi-channel support met aangepaste formatting
              </div>
              <div className="flex items-center">
                <span className="w-2 h-2 bg-purple-500 rounded-full mr-2"></span>
                Automatische pain point & objection detectie
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center">
                <span className="w-2 h-2 bg-yellow-500 rounded-full mr-2"></span>
                Real-time qualification scoring (BANT)
              </div>
              <div className="flex items-center">
                <span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
                Lead status & SPIN fase progressie
              </div>
              <div className="flex items-center">
                <span className="w-2 h-2 bg-gray-500 rounded-full mr-2"></span>
                Business context awareness
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}