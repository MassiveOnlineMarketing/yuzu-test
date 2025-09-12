#!/usr/bin/env npx tsx

/**
 * Basic Usage Example
 * 
 * Dit voorbeeld toont de meest eenvoudige manier om de Single AI Sales Agent te gebruiken.
 * Perfect als startpunt voor nieuwe implementaties.
 */

import { SpinSalesAgent, BusinessContext } from '../src/index';

// 1. Definieer je business context
const businessContext: BusinessContext = {
  companyName: "TechFlow Solutions",
  industry: "B2B SaaS",
  valueProposition: "We help businesses automate their workflows and increase productivity by 40% through intelligent automation",
  targetMarket: "Mid-size companies (50-500 employees) struggling with manual processes",
  competitiveAdvantages: [
    "No-code setup in under 30 minutes",
    "AI-powered workflow optimization", 
    "24/7 customer support",
    "ROI guarantee within 90 days"
  ],
  products: [
    {
      name: "WorkflowPro",
      description: "Complete workflow automation platform",
      benefits: [
        "Reduce manual tasks by 60%",
        "Improve team collaboration",
        "Real-time analytics and reporting",
        "Integrate with 500+ tools"
      ],
      pricing: "Starting at $49/user/month"
    },
    {
      name: "AutoConnect",
      description: "API integration and data sync solution",
      benefits: [
        "Connect any two systems instantly",
        "Real-time data synchronization",
        "No coding required",
        "Enterprise-grade security"
      ],
      pricing: "Custom pricing based on volume"
    }
  ]
};

// 2. Initialiseer de agent
const agent = new SpinSalesAgent(businessContext);

// 3. Simuleer een conversatie
async function runBasicDemo() {
  console.log('🚀 Starting Basic Usage Demo\n');
  
  const leadId = 'demo-lead-001';
  const channel = 'webchat';
  
  console.log('=== CONVERSATIE SIMULATIE ===\n');
  
  // Message 1: Initial contact
  console.log('👤 PROSPECT: Hi, I heard about your automation solutions');
  const response1 = await agent.processMessage(leadId, 'Hi, I heard about your automation solutions', channel);
  console.log('🤖 AGENT:', response1);
  console.log('');
  
  // Message 2: Situation sharing
  console.log('👤 PROSPECT: We use spreadsheets for everything and it takes forever');
  const response2 = await agent.processMessage(leadId, 'We use spreadsheets for everything and it takes forever', channel);
  console.log('🤖 AGENT:', response2);
  console.log('');
  
  // Message 3: Problem elaboration
  console.log('👤 PROSPECT: About 3-4 hours per day just on manual data entry');
  const response3 = await agent.processMessage(leadId, 'About 3-4 hours per day just on manual data entry', channel);
  console.log('🤖 AGENT:', response3);
  console.log('');
  
  // Message 4: Impact discussion
  console.log('👤 PROSPECT: When someone makes a mistake, we have to redo everything. It costs us deals.');
  const response4 = await agent.processMessage(leadId, 'When someone makes a mistake, we have to redo everything. It costs us deals.', channel);
  console.log('🤖 AGENT:', response4);
  console.log('');
  
  // Message 5: Solution interest
  console.log('👤 PROSPECT: That would save us so much time and money. What does it cost?');
  const response5 = await agent.processMessage(leadId, 'That would save us so much time and money. What does it cost?', channel);
  console.log('🤖 AGENT:', response5);
  console.log('');
  
  // 4. Check final lead context
  const finalContext = await agent.getLeadContext(leadId);
  if (finalContext) {
    console.log('=== LEAD CONTEXT SUMMARY ===');
    console.log(`Status: ${finalContext.status}`);
    console.log(`SPIN Phase: ${finalContext.currentPhase}`);
    console.log(`Qualification Score: ${finalContext.qualificationScore || 0}%`);
    console.log(`Pain Points: ${finalContext.painPoints.length}`);
    finalContext.painPoints.forEach((pain, index) => {
      console.log(`  ${index + 1}. ${pain.category} (${pain.severity}): ${pain.description}`);
    });
    console.log(`Objections: ${finalContext.objections.length}`);
    finalContext.objections.forEach((objection, index) => {
      console.log(`  ${index + 1}. ${objection.type}: ${objection.description}`);
    });
    console.log(`Messages: ${finalContext.conversationHistory.length}`);
  }
}

// 5. Error handling voorbeeld
async function demonstrateErrorHandling() {
  console.log('\n🛡️ ERROR HANDLING DEMO\n');
  
  try {
    // Test met invalid channel
    const response = await agent.processMessage('test-lead', 'Hello', 'invalid-channel' as any);
    console.log('Response:', response);
  } catch (error) {
    console.log('✅ Error handled gracefully:', error instanceof Error ? error.message : error);
  }
  
  // Test met empty message
  try {
    const response = await agent.processMessage('test-lead', '', 'webchat');
    console.log('Empty message response:', response);
  } catch (error) {
    console.log('✅ Empty message handled:', error instanceof Error ? error.message : error);
  }
}

// 6. Performance testing
async function demonstratePerformance() {
  console.log('\n⚡ PERFORMANCE DEMO\n');
  
  const startTime = Date.now();
  
  // Process multiple messages concurrently
  const messages = [
    'Hi there!',
    'We need help with our sales process',
    'We are losing too many leads',
    'What can you do for us?'
  ];
  
  const leadIds = messages.map((_, index) => `perf-lead-${index}`);
  
  const promises = messages.map((message, index) => 
    agent.processMessage(leadIds[index], message, 'webchat')
  );
  
  const responses = await Promise.all(promises);
  const endTime = Date.now();
  
  console.log(`✅ Processed ${messages.length} messages in ${endTime - startTime}ms`);
  console.log(`Average: ${Math.round((endTime - startTime) / messages.length)}ms per message`);
  
  responses.forEach((response, index) => {
    console.log(`Lead ${index + 1}: ${response.substring(0, 50)}...`);
  });
}

// Run alle demos
async function main() {
  console.log('🎯 Single AI Sales Agent - Basic Usage Examples\n');
  
  try {
    await runBasicDemo();
    await demonstrateErrorHandling();
    await demonstratePerformance();
    
    console.log('\n✅ Demo completed successfully!');
    console.log('\n💡 Next steps:');
    console.log('- Try modifying the business context');
    console.log('- Test different channels (whatsapp, email, social)');
    console.log('- Implement in your own application');
    console.log('- Check out other examples in this directory');
    
  } catch (error) {
    console.error('❌ Demo failed:', error);
    process.exit(1);
  }
}

// Check if this file is being run directly
if (require.main === module) {
  main().catch(console.error);
}

// Export voor gebruik in andere files
export { runBasicDemo, demonstrateErrorHandling, demonstratePerformance, businessContext };