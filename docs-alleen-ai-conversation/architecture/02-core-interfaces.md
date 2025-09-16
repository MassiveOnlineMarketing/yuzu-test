# 🎯 Core Interfaces & Abstractions

**Version:** 2.0  
**Last Updated:** September 2024

---

## 📋 Table of Contents

- [🎯 Design Principles](#-design-principles)
- [🤖 Agent Interfaces](#-agent-interfaces)
- [📊 Context Management](#-context-management)
- [🔍 Analysis Services](#-analysis-services)
- [🛠️ Tool System](#️-tool-system)
- [📱 Channel System](#-channel-system)
- [💬 Conversation Management](#-conversation-management)
- [📈 Status Management](#-status-management)
- [🔄 Implementation Examples](#-implementation-examples)

---

## 🎯 Design Principles

### **Interface Segregation**
- Small, focused interfaces with single responsibilities
- Components only depend on interfaces they actually use
- Easy to mock and test

### **Dependency Inversion**
- High-level modules don't depend on low-level modules
- Both depend on abstractions (interfaces)
- Easy to swap implementations

### **Contract-First Design**
- Interfaces define clear contracts
- Implementation details are hidden
- API stability across versions

---

## 🤖 Agent Interfaces

### **Base Agent Interface**
```typescript
// @repo/core/src/interfaces/agent.ts

interface IAgent {
  readonly id: string;
  readonly type: AgentType;
  readonly name: string;
  readonly version: string;

  // Core functionality
  processMessage(request: ProcessMessageRequest): Promise<ProcessMessageResponse>;
  getCapabilities(): AgentCapabilities;
  getTools(): ITool[];
  
  // Lifecycle
  initialize(config: AgentConfig): Promise<void>;
  shutdown(): Promise<void>;
}

interface ProcessMessageRequest {
  leadId: string;
  message: string;
  channel: ChannelType;
  context?: ConversationContext;
  metadata?: Record<string, unknown>;
}

interface ProcessMessageResponse {
  message: string;
  actions?: AgentAction[];
  contextUpdates?: ContextUpdate[];
  toolCalls?: ToolCall[];
  nextSteps?: NextStep[];
  confidence?: number;
}

interface AgentCapabilities {
  supportedChannels: ChannelType[];
  supportedTools: string[];
  maxContextLength: number;
  supportsStreaming: boolean;
  supportsToolCalling: boolean;
}
```

### **Agent Registry**
```typescript
// @repo/core/src/interfaces/registry.ts

interface IAgentRegistry {
  register(agent: IAgent): void;
  unregister(agentId: string): void;
  get(agentId: string): IAgent | undefined;
  getByType(agentType: AgentType): IAgent[];
  list(): IAgent[];
  
  // Health monitoring
  getHealthStatus(agentId: string): AgentHealthStatus;
  getPerformanceMetrics(agentId: string): AgentMetrics;
}

interface AgentHealthStatus {
  agentId: string;
  status: 'healthy' | 'degraded' | 'unhealthy' | 'unknown';
  lastCheck: Date;
  metrics: {
    averageResponseTime: number;
    errorRate: number;
    successRate: number;
  };
}
```

---

## 📊 Context Management

### **Context Manager Interface**
```typescript
// @repo/core/src/interfaces/context.ts

interface IContextManager {
  // Core operations
  load(leadId: string): Promise<ConversationContext | null>;
  save(context: ConversationContext): Promise<void>;
  create(leadId: string, channel: ChannelType): Promise<ConversationContext>;
  
  // Updates
  update(leadId: string, updates: ContextUpdate[]): Promise<void>;
  addMessage(leadId: string, message: ConversationMessage): Promise<void>;
  addPainPoint(leadId: string, painPoint: PainPoint): Promise<void>;
  addObjection(leadId: string, objection: Objection): Promise<void>;
  updateLeadData(leadId: string, updates: Partial<LeadData>): Promise<void>;
  
  // Analysis
  analyze(leadId: string): Promise<ContextAnalysis>;
  calculateScore(leadId: string): Promise<number>;
  
  // Maintenance
  cleanup(olderThan: Date): Promise<number>;
  archive(leadId: string): Promise<void>;
}

interface IContextStore {
  get(key: string): Promise<ConversationContext | null>;
  set(key: string, context: ConversationContext, ttl?: number): Promise<void>;
  update(key: string, updates: Partial<ConversationContext>): Promise<void>;
  delete(key: string): Promise<void>;
  exists(key: string): Promise<boolean>;
  
  // Batch operations
  getBatch(keys: string[]): Promise<Map<string, ConversationContext>>;
  setBatch(items: Map<string, ConversationContext>): Promise<void>;
}
```

### **Context Analysis**
```typescript
// @repo/core/src/interfaces/analysis.ts

interface IContextAnalyzer {
  analyzePainPoints(context: ConversationContext): Promise<PainPoint[]>;
  analyzeObjections(context: ConversationContext): Promise<Objection[]>;
  analyzeIntent(context: ConversationContext): Promise<Intent>;
  analyzeSentiment(context: ConversationContext): Promise<Sentiment>;
  calculateQualificationScore(context: ConversationContext): Promise<number>;
}

interface ContextAnalysis {
  painPoints: PainPoint[];
  objections: Objection[];
  intent: Intent;
  sentiment: Sentiment;
  qualificationScore: number;
  recommendations: string[];
  confidence: number;
  analyzedAt: Date;
}
```

---

## 🔍 Analysis Services

### **Message Analysis Interface**
```typescript
// @repo/core/src/interfaces/analysis.ts

interface IAnalysisService {
  analyzeMessage(
    message: string, 
    context: ConversationContext
  ): Promise<MessageAnalysis>;
  
  analyzeLead(context: ConversationContext): Promise<LeadAnalysis>;
  analyzeProgression(context: ConversationContext): Promise<ProgressionAnalysis>;
  
  // Batch analysis
  analyzeMessages(
    messages: Array<{ message: string; context: ConversationContext }>
  ): Promise<MessageAnalysis[]>;
}

interface MessageAnalysis {
  // Extracted information
  painPoints: PainPoint[];
  objections: Objection[];
  leadDataUpdates: Partial<LeadData>;
  
  // Classification
  intent: MessageIntent;
  sentiment: Sentiment;
  urgency: UrgencyLevel;
  
  // Recommendations
  nextPhase?: SpinPhase;
  suggestedActions: string[];
  
  // Metadata
  confidence: number;
  processingTime: number;
  modelUsed: string;
}

interface ProgressionAnalysis {
  recommendedStatus?: LeadStatus;
  recommendedPhase?: SpinPhase;
  statusReason?: string;
  phaseReason?: string;
  
  qualificationAssessment: {
    budget: BudgetLevel;
    authority: AuthorityLevel;
    need: NeedLevel;
    timeline: TimelineLevel;
    overall_score: number;
  };
  
  nextActions: string[];
  confidence: number;
}
```

---

## 🛠️ Tool System

### **Tool Interface**
```typescript
// @repo/core/src/interfaces/tools.ts

interface ITool {
  readonly name: string;
  readonly description: string;
  readonly version: string;
  readonly parameters: ToolParameters;
  
  execute(params: unknown, context: ToolContext): Promise<ToolResult>;
  validate(params: unknown): ValidationResult;
  getSchema(): ToolSchema;
}

interface IToolRegistry {
  register(tool: ITool): void;
  unregister(toolName: string): void;
  get(toolName: string): ITool | undefined;
  list(): ITool[];
  getForAgent(agentType: AgentType): ITool[];
  
  // Execution
  execute(toolCall: ToolCall, context: ToolContext): Promise<ToolResult>;
  executeBatch(toolCalls: ToolCall[], context: ToolContext): Promise<ToolResult[]>;
}

interface IToolExecutor {
  execute(toolCall: ToolCall, context: ToolContext): Promise<ToolResult>;
  executeBatch(toolCalls: ToolCall[], context: ToolContext): Promise<ToolResult[]>;
  
  // Safety and validation
  validateCall(toolCall: ToolCall): ValidationResult;
  checkPermissions(toolCall: ToolCall, context: ToolContext): boolean;
}
```

### **Tool Implementation Examples**
```typescript
// Calendar tool
interface ICalendarTool extends ITool {
  checkAvailability(params: AvailabilityParams): Promise<TimeSlot[]>;
  bookAppointment(params: BookingParams): Promise<Appointment>;
  updateAppointment(params: UpdateParams): Promise<Appointment>;
  cancelAppointment(params: CancelParams): Promise<void>;
}

// CRM tool
interface ICRMTool extends ITool {
  updateLead(params: UpdateLeadParams): Promise<Lead>;
  createNote(params: CreateNoteParams): Promise<Note>;
  addTask(params: AddTaskParams): Promise<Task>;
  updateStatus(params: UpdateStatusParams): Promise<Lead>;
}
```

---

## 📱 Channel System

### **Channel Adapter Interface**
```typescript
// @repo/core/src/interfaces/channels.ts

interface IChannelAdapter {
  readonly channelType: ChannelType;
  readonly name: string;
  readonly capabilities: ChannelCapabilities;
  
  // Message handling
  sendMessage(message: OutgoingMessage): Promise<MessageResult>;
  sendBatch(messages: OutgoingMessage[]): Promise<MessageResult[]>;
  
  // Channel-specific operations
  getMessageHistory(conversationId: string): Promise<Message[]>;
  getChannelInfo(identifier: string): Promise<ChannelInfo>;
  
  // Status and health
  isHealthy(): Promise<boolean>;
  getStatus(): Promise<ChannelStatus>;
}

interface IChannelFormatter {
  format(message: string, options?: FormattingOptions): string;
  formatWithTemplate(template: MessageTemplate, data: TemplateData): string;
  supportsFormatting(feature: FormattingFeature): boolean;
}

interface IMessageSender {
  send(message: OutgoingMessage): Promise<MessageResult>;
  schedule(message: OutgoingMessage, scheduledFor: Date): Promise<ScheduleResult>;
  cancel(messageId: string): Promise<void>;
}
```

---

## 💬 Conversation Management

### **Conversation Orchestrator**
```typescript
// @repo/core/src/interfaces/conversation.ts

interface IConversationOrchestrator {
  processMessage(request: ProcessMessageRequest): Promise<ProcessMessageResponse>;
  startConversation(leadId: string, channel: ChannelType): Promise<ConversationContext>;
  endConversation(leadId: string, reason: string): Promise<void>;
  
  // Flow control
  pauseConversation(leadId: string, reason: string): Promise<void>;
  resumeConversation(leadId: string): Promise<void>;
  transferConversation(leadId: string, toAgent: string): Promise<void>;
}

interface IResponseGenerator {
  generate(request: GenerateResponseRequest): Promise<GenerateResponseResult>;
  generateWithTemplate(
    template: ResponseTemplate, 
    context: ConversationContext
  ): Promise<string>;
  
  // Streaming support
  generateStream(request: GenerateResponseRequest): AsyncIterable<ResponseChunk>;
}

interface GenerateResponseRequest {
  message: string;
  context: ConversationContext;
  analysis: MessageAnalysis;
  agentConfig: AgentConfig;
  tools?: ITool[];
}
```

---

## 📈 Status Management

### **Status Manager Interface**
```typescript
// @repo/core/src/interfaces/status.ts

interface IStatusManager {
  // Status progression
  evaluateProgression(
    context: ConversationContext, 
    analysis: MessageAnalysis
  ): Promise<ProgressionRecommendation>;
  
  // Transitions
  transitionStatus(leadId: string, status: LeadStatus, reason: string): Promise<void>;
  transitionPhase(leadId: string, phase: SpinPhase, reason: string): Promise<void>;
  
  // Validation
  canTransitionStatus(from: LeadStatus, to: LeadStatus): boolean;
  canTransitionPhase(from: SpinPhase, to: SpinPhase): boolean;
  
  // Scoring
  calculateQualificationScore(context: ConversationContext): Promise<number>;
  updateQualificationScore(leadId: string): Promise<number>;
}

interface ProgressionRecommendation {
  recommendedStatus?: LeadStatus;
  recommendedPhase?: SpinPhase;
  reason: string;
  confidence: number;
  requiredActions?: string[];
}
```

---

## 🔄 Implementation Examples

### **Dependency Injection Container**
```typescript
// @repo/core/src/container/Container.ts

interface IContainer {
  register<T>(token: string | symbol, implementation: T): void;
  registerFactory<T>(token: string | symbol, factory: () => T): void;
  registerSingleton<T>(token: string | symbol, implementation: T): void;
  
  get<T>(token: string | symbol): T;
  has(token: string | symbol): boolean;
  
  createScope(): IContainer;
}

// Usage example
const container = new Container();

// Register implementations
container.registerSingleton('IContextManager', new ContextManager(contextStore));
container.registerSingleton('IAnalysisService', new SpinAnalysisService(aiProvider));
container.register('IAgent', new SpinAgent(businessContext));

// Resolve dependencies
const agent = container.get<IAgent>('IAgent');
const contextManager = container.get<IContextManager>('IContextManager');
```

### **Factory Pattern for Agents**
```typescript
// @repo/core/src/factories/AgentFactory.ts

interface IAgentFactory {
  createAgent(type: AgentType, config: AgentConfig): Promise<IAgent>;
  createSpinAgent(businessContext: BusinessContext): Promise<SpinAgent>;
  createPersonaAgent(persona: BusinessPersona): Promise<PersonaAgent>;
}

export class AgentFactory implements IAgentFactory {
  constructor(
    private container: IContainer,
    private toolRegistry: IToolRegistry
  ) {}

  async createSpinAgent(businessContext: BusinessContext): Promise<SpinAgent> {
    const orchestrator = this.container.get<IConversationOrchestrator>('IConversationOrchestrator');
    const tools = this.toolRegistry.getForAgent('spin');
    
    return new SpinAgent(orchestrator, businessContext, tools);
  }
}
```

### **Event-Driven Architecture**
```typescript
// @repo/core/src/events/EventBus.ts

interface IEventBus {
  publish<T>(event: DomainEvent<T>): Promise<void>;
  subscribe<T>(eventType: string, handler: EventHandler<T>): void;
  unsubscribe<T>(eventType: string, handler: EventHandler<T>): void;
}

interface DomainEvent<T = unknown> {
  type: string;
  aggregateId: string;
  data: T;
  timestamp: Date;
  version: number;
}

// Usage
eventBus.publish({
  type: 'ConversationStarted',
  aggregateId: leadId,
  data: { leadId, channel, agentId },
  timestamp: new Date(),
  version: 1
});
```

---

## 🔗 Related Documentation

### **Implementation References**
- **[🤖 Multi-Agent Architecture](./08-multi-agent-architecture.md)**: How specialized agents implement these interfaces
- **[🤖 Agent Architecture](./03-agent-architecture.md)**: Service implementations using these interfaces
- **[📦 Package Structure](./01-package-structure.md)**: Where these interfaces are organized

### **Usage Examples**
- **[💬 Message Batching](../additional/06-message-batching.md)**: Advanced message and context handling
- **[🧪 Testing Framework](../additional/04-testing-framework.md)**: Interface mocking for testing
- **[📊 Monitoring Strategy](../additional/07-monitoring-strategy.md)**: Instrumentation interfaces

### **Migration Context**
- **[📈 Migration Strategy](./05-migration-strategy.md)**: Interface implementation in Phase 1
- **[🏗️ Architecture Overview](./00-overview.md)**: High-level interface design rationale

---

## 🎯 Interface Summary

*Deze interfaces vormen de contracten voor alle Yuzu componenten. Door consistent gebruik van deze interfaces blijft de architectuur flexibel, testbaar en onderhoudbaar.*

**Implementation Priority**: These interfaces are implemented in **Phase 1** of the migration strategy and enable all subsequent architecture improvements, including the multi-agent system.