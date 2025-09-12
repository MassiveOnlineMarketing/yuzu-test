import Link from "next/link";

export default async function Home() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Appointiplier AI Agents
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Multi-agent AI systeem voor automatische lead qualification, sales en appointment booking.
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-6 max-w-7xl mx-auto">
          <div className="bg-white rounded-lg p-6 border border-gray-200 hover:shadow-lg transition-shadow">
            <h2 className="text-2xl font-bold text-gray-900 mb-3">
              ⚡ Single AI Agent
            </h2>
            <p className="text-gray-600 mb-4">
              Een intelligente SPIN-metodologie gebaseerde sales agent die zich aanpast aan verschillende 
              communicatiekanalen en automatisch lead context bijhoudt.
            </p>
            <div className="space-y-2 mb-6">
              <div className="flex items-center text-sm text-gray-600">
                <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                SPIN methodology met 5 fasen
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                Multi-channel: WhatsApp, Email, WebChat, Social
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <span className="w-2 h-2 bg-purple-500 rounded-full mr-2"></span>
                Automatische pain point & objection tracking
              </div>
            </div>
            <Link 
              href="/single-agent" 
              className="inline-block bg-orange-500 text-white px-6 py-3 rounded-lg hover:bg-orange-600 transition-colors font-medium"
            >
              Test Single Agent →
            </Link>
          </div>
          <div className="bg-white rounded-lg p-6 border border-gray-200 hover:shadow-lg transition-shadow">
            <h2 className="text-2xl font-bold text-gray-900 mb-3">
              🤖 AI Agents V1
            </h2>
            <p className="text-gray-600 mb-4">
              Simplified multi-agent system met 3 core agents: Qualifying, Sales en Booking. 
              Perfect voor testen en quick starts.
            </p>
            <div className="space-y-2 mb-6">
              <div className="flex items-center text-sm text-gray-600">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                Automatische lead scoring & agent handoffs
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                Real-time lead tracking dashboard
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <span className="w-2 h-2 bg-purple-500 rounded-full mr-2"></span>
                Nederlandse gesprekken & business context
              </div>
            </div>
            <Link 
              href="/v1" 
              className="inline-block bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 transition-colors font-medium"
            >
              Test V1 System →
            </Link>
          </div>

          <div className="bg-white rounded-lg p-6 border border-gray-200 hover:shadow-lg transition-shadow">
            <h2 className="text-2xl font-bold text-gray-900 mb-3">
              🏗️ Hierarchical System
            </h2>
            <p className="text-gray-600 mb-4">
              Advanced 3-layer hierarchical multi-agent architecture met regression detection 
              en business goal optimization.
            </p>
            <div className="space-y-2 mb-6">
              <div className="flex items-center text-sm text-gray-600">
                <span className="w-2 h-2 bg-purple-500 rounded-full mr-2"></span>
                12 specialized sub-agents in 3 cycles
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                Automatic regression detection
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                Business goal optimization
              </div>
            </div>
            <Link 
              href="/hierarchical" 
              className="inline-block bg-purple-500 text-white px-6 py-3 rounded-lg hover:bg-purple-600 transition-colors font-medium"
            >
              Test Hierarchical →
            </Link>
          </div>

          <div className="bg-white rounded-lg p-6 border border-gray-200 hover:shadow-lg transition-shadow">
            <h2 className="text-2xl font-bold text-gray-900 mb-3">
              🎯 SPIN Sales Agent
            </h2>
            <p className="text-gray-600 mb-4">
              SPIN selling methodology geïmplementeerd met gespecialiseerde AI agents. 
              Proven B2B sales psychology voor maximale conversie.
            </p>
            <div className="space-y-2 mb-6">
              <div className="flex items-center text-sm text-gray-600">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                5 gespecialiseerde SPIN fase agents
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                Situatie → Probleem → Implicatie → Waarde → Conversie
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <span className="w-2 h-2 bg-purple-500 rounded-full mr-2"></span>
                ROI quantification & urgency building
              </div>
            </div>
            <Link 
              href="/spin" 
              className="inline-block bg-green-500 text-white px-6 py-3 rounded-lg hover:bg-green-600 transition-colors font-medium"
            >
              Test SPIN Agent →
            </Link>
          </div>
          
          <div className="bg-white rounded-lg p-6 border border-gray-200 hover:shadow-lg transition-shadow">
            <h2 className="text-2xl font-bold text-gray-900 mb-3">
              🤖 AI Sales Agent
            </h2>
            <p className="text-gray-600 mb-4">
              AI-driven sales automation met multi-channel support. Geen hardcoded regels - 
              AI bepaalt alle business logic voor maximale flexibiliteit.
            </p>
            <div className="space-y-2 mb-6">
              <div className="flex items-center text-sm text-gray-600">
                <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                AI-driven BANT qualification & pricing
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                Multi-channel: WhatsApp, Email, WebChat, LinkedIn
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <span className="w-2 h-2 bg-purple-500 rounded-full mr-2"></span>
                Context-aware objection handling & product matching
              </div>
            </div>
            <Link 
              href="/sales-agent" 
              className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              Test Sales Agent →
            </Link>
          </div>
        </div>
        
        <div className="mt-12 text-center">
          <p className="text-sm text-gray-500">
            Powered by OpenAI GPT-4o-mini • Built with Next.js & TypeScript
          </p>
        </div>
      </div>
    </div>
  );
}
