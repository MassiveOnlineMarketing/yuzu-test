import { NextRequest, NextResponse } from 'next/server';
import { SpinSalesAgent, BusinessContext, ChannelType } from '@repo/ai-agent';

let agentInstance: SpinSalesAgent | null = null;
let currentBusinessContext: BusinessContext | null = null;

export async function POST(request: NextRequest) {
  const requestStart = Date.now();
  let leadId = 'unknown';
  
  try {
    console.log(`\n🚀 [${new Date().toLocaleTimeString()}] Single Agent Chat Request Started`);
    
    const body = await request.json();
    const { message, leadId: requestLeadId, channel = 'webchat', businessContext } = body;
    leadId = requestLeadId || 'unknown';

    console.log(`📝 Processing: ${message.substring(0, 50)}... | Channel: ${channel} | Lead: ${leadId.substring(0, 12)}...`);

    if (!message || !leadId) {
      return NextResponse.json(
        { error: 'Message and leadId are required' },
        { status: 400 }
      );
    }

    if (!businessContext && !currentBusinessContext) {
      return NextResponse.json(
        { error: 'Business context is required for the first interaction' },
        { status: 400 }
      );
    }

    // Agent initialization timing
    const agentInitStart = Date.now();
    if (businessContext && JSON.stringify(businessContext) !== JSON.stringify(currentBusinessContext)) {
      currentBusinessContext = businessContext;
      agentInstance = new SpinSalesAgent(businessContext);
      console.log(`🔄 Agent initialized (${Date.now() - agentInitStart}ms)`);
    }

    if (!agentInstance) {
      agentInstance = new SpinSalesAgent(currentBusinessContext!);
      console.log(`🔄 Agent created (${Date.now() - agentInitStart}ms)`);
    }

    // Message processing timing
    const processStart = Date.now();
    const response = await agentInstance.processMessage(
      leadId,
      message,
      channel as ChannelType
    );
    const processTime = Date.now() - processStart;
    console.log(`⚡ Message processed (${processTime}ms)`);

    // Context retrieval timing
    const contextStart = Date.now();
    const context = await agentInstance.getLeadContext(leadId);
    const qualificationScore = await agentInstance.updateQualificationScore(leadId);
    const contextTime = Date.now() - contextStart;
    console.log(`📊 Context updated (${contextTime}ms)`);

    const totalTime = Date.now() - requestStart;
    console.log(`✅ [${new Date().toLocaleTimeString()}] Request completed in ${totalTime}ms`);
    console.log(`   📈 Stats: ${context?.painPoints.length || 0} pain points, ${context?.objections.length || 0} objections, ${qualificationScore}% qualified`);

    return NextResponse.json({
      message: response,
      context: {
        status: context?.status,
        phase: context?.currentPhase,
        painPointsCount: context?.painPoints.length || 0,
        objectionsCount: context?.objections.length || 0,
        qualificationScore: qualificationScore || 0,
        conversationLength: context?.conversationHistory.length || 0
      },
      _metrics: {
        totalTime,
        processTime,
        contextTime,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    const totalTime = Date.now() - requestStart;
    console.error(`❌ [${new Date().toLocaleTimeString()}] Single agent chat error (${totalTime}ms):`, {
      leadId,
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined
    });
    
    return NextResponse.json(
      { 
        error: 'Internal server error',
        _metrics: {
          totalTime,
          failed: true,
          timestamp: new Date().toISOString()
        }
      },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const leadId = searchParams.get('leadId');

    if (!leadId || !agentInstance) {
      return NextResponse.json(
        { error: 'Lead ID required and agent must be initialized' },
        { status: 400 }
      );
    }

    const context = await agentInstance.getLeadContext(leadId);
    
    if (!context) {
      return NextResponse.json(
        { error: 'Lead context not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      context: {
        id: context.id,
        status: context.status,
        phase: context.currentPhase,
        channel: context.channel,
        leadData: context.leadData,
        painPoints: context.painPoints,
        objections: context.objections,
        conversationHistory: context.conversationHistory,
        qualificationScore: context.qualificationScore,
        lastInteraction: context.lastInteraction,
        createdAt: context.createdAt
      }
    });

  } catch (error) {
    console.error('Get context error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}