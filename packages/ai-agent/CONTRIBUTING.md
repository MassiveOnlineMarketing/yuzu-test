# Contributing to Single AI Sales Agent

Thank you for your interest in contributing to the Single AI Sales Agent package! This document provides guidelines and information for contributors.

## Code of Conduct

This project adheres to a code of conduct. By participating, you are expected to uphold this code:

- **Be respectful**: Treat everyone with respect and kindness
- **Be collaborative**: Work together constructively  
- **Be inclusive**: Welcome people of all backgrounds and experience levels
- **Be helpful**: Support others in learning and contributing
- **Be professional**: Maintain professional communication

## How to Contribute

### Reporting Bugs

Before creating bug reports, please check the existing issues to avoid duplicates.

**When filing a bug report, include:**
- Clear, descriptive title
- Steps to reproduce the issue
- Expected behavior vs actual behavior
- Environment details (Node.js version, OS, package version)
- Code samples or error messages
- Screenshots if applicable

**Bug Report Template:**
```markdown
## Bug Description
Brief description of the issue.

## Steps to Reproduce
1. Step 1
2. Step 2
3. Step 3

## Expected Behavior
What should happen.

## Actual Behavior
What actually happens.

## Environment
- Package version: 1.0.0
- Node.js version: 18.x
- OS: macOS/Windows/Linux
- Channel: whatsapp/email/webchat/social

## Additional Context
Any other relevant information.
```

### Suggesting Enhancements

Enhancement suggestions are welcome! Please provide:
- Clear description of the enhancement
- Use case or problem it solves
- Potential implementation approach
- Examples of how it would be used

### Contributing Code

1. **Fork the repository**
   ```bash
   git clone https://github.com/your-username/ai-agents.git
   cd ai-agents
   ```

2. **Create a feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

3. **Make your changes**
   - Follow the coding standards (see below)
   - Add tests for new functionality
   - Update documentation as needed

4. **Test your changes**
   ```bash
   npm test
   npm run type-check
   npm run lint
   ```

5. **Commit your changes**
   ```bash
   git commit -m "feat: add new feature description"
   ```

6. **Push and create a Pull Request**
   ```bash
   git push origin feature/your-feature-name
   ```

## Development Setup

### Prerequisites
- Node.js 18+ 
- npm or yarn
- OpenAI API key for testing

### Installation
```bash
# Clone the repository
git clone https://github.com/appointiplier/ai-agents.git
cd ai-agents

# Install dependencies
npm install

# Build the package
npm run build

# Run tests
npm test
```

### Environment Setup
```bash
# Copy environment template
cp .env.example .env

# Add your OpenAI API key
echo "OPENAI_API_KEY=your-api-key-here" >> .env
```

### Running Examples
```bash
# Run basic usage example
npx tsx packages/ai-agent-single/examples/basic-usage.ts

# Run WhatsApp integration example
npx tsx packages/ai-agent-single/examples/whatsapp-integration.ts
```

## Coding Standards

### TypeScript Guidelines
- Use strict TypeScript configuration
- Provide explicit type annotations for public APIs
- Use proper interface definitions
- Avoid `any` types - use proper typing or `unknown`
- Export types from `index.ts`

**Example:**
```typescript
// Good
interface ProcessMessageOptions {
  leadId: string;
  message: string;
  channel: ChannelType;
}

async function processMessage(options: ProcessMessageOptions): Promise<string> {
  // Implementation
}

// Avoid
async function processMessage(leadId: any, message: any, channel: any): Promise<any> {
  // Implementation
}
```

### Code Style
- Use 2 spaces for indentation
- Use semicolons
- Use single quotes for strings
- Use trailing commas in multi-line objects/arrays
- Maximum line length: 100 characters

### Naming Conventions
- **Files**: Use kebab-case (`spin-agent.ts`)
- **Classes**: Use PascalCase (`SpinSalesAgent`)
- **Functions/Variables**: Use camelCase (`processMessage`)
- **Constants**: Use UPPER_SNAKE_CASE (`DEFAULT_TIMEOUT`)
- **Types/Interfaces**: Use PascalCase (`LeadContext`)

### Error Handling
- Use explicit error types
- Provide helpful error messages
- Log errors appropriately
- Implement graceful fallbacks

**Example:**
```typescript
try {
  const result = await aiService.process(message);
  return result;
} catch (error) {
  logger.error('AI processing failed', { error, leadId, message });
  
  // Graceful fallback
  return "I apologize, but I'm experiencing technical difficulties. Please try again.";
}
```

### Documentation
- Use JSDoc comments for public APIs
- Include parameter descriptions and return types
- Provide usage examples for complex functions
- Keep README and documentation updated

**Example:**
```typescript
/**
 * Processes a message through the SPIN sales methodology
 * @param leadId - Unique identifier for the lead
 * @param message - User's message content
 * @param channel - Communication channel type
 * @returns Promise resolving to the AI agent's response
 * @throws {Error} When OpenAI API is unavailable
 * 
 * @example
 * ```typescript
 * const response = await agent.processMessage('lead-123', 'Hello', 'whatsapp');
 * console.log(response); // "Hi! I'm here to help..."
 * ```
 */
async processMessage(leadId: string, message: string, channel: ChannelType): Promise<string> {
  // Implementation
}
```

## Testing Guidelines

### Test Structure
- Use descriptive test names
- Follow Arrange-Act-Assert pattern
- Test both happy paths and error cases
- Mock external dependencies

### Test Types
- **Unit Tests**: Test individual functions/classes
- **Integration Tests**: Test component interactions
- **Example Tests**: Ensure examples work correctly

### Writing Tests
```typescript
describe('SpinSalesAgent', () => {
  describe('processMessage', () => {
    it('should respond appropriately to situation questions', async () => {
      // Arrange
      const agent = new SpinSalesAgent(mockBusinessContext);
      const leadId = 'test-lead-123';
      const message = 'Tell me about your company';
      
      // Act
      const response = await agent.processMessage(leadId, message, 'webchat');
      
      // Assert
      expect(response).toBeDefined();
      expect(response.length).toBeGreaterThan(0);
      expect(response).toContain('TechFlow Solutions'); // Should mention company name
    });

    it('should handle API errors gracefully', async () => {
      // Arrange
      const agent = new SpinSalesAgent(mockBusinessContext);
      jest.spyOn(openai.chat.completions, 'create').mockRejectedValue(new Error('API Error'));
      
      // Act
      const response = await agent.processMessage('test-lead', 'Hello', 'webchat');
      
      // Assert
      expect(response).toBe("I apologize, but I'm experiencing technical difficulties. Please try again.");
    });
  });
});
```

### Running Tests
```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage

# Run specific test file
npm test -- spin-agent.test.ts
```

## Pull Request Guidelines

### Before Submitting
- [ ] Tests pass locally
- [ ] Code follows style guidelines
- [ ] Documentation is updated
- [ ] CHANGELOG.md is updated (for significant changes)
- [ ] No TypeScript errors
- [ ] Examples still work

### Pull Request Template
```markdown
## Description
Brief description of changes.

## Type of Change
- [ ] Bug fix (non-breaking change which fixes an issue)
- [ ] New feature (non-breaking change which adds functionality)
- [ ] Breaking change (fix or feature that would cause existing functionality to not work as expected)
- [ ] Documentation update

## Testing
- [ ] New tests added for new functionality
- [ ] All existing tests pass
- [ ] Examples tested manually

## Checklist
- [ ] Code follows project style guidelines
- [ ] Self-review completed
- [ ] Documentation updated
- [ ] CHANGELOG.md updated (if needed)
```

### Review Process
1. **Automated checks** must pass (tests, linting, type checking)
2. **Manual review** by maintainers
3. **Testing** of new functionality
4. **Documentation** review
5. **Approval** and merge

## Release Process

### Versioning Strategy
We use [Semantic Versioning](https://semver.org/):
- **MAJOR**: Breaking changes
- **MINOR**: New features (backwards compatible)
- **PATCH**: Bug fixes (backwards compatible)

### Release Steps
1. Update version in `package.json`
2. Update `CHANGELOG.md`
3. Create git tag
4. Publish to npm
5. Create GitHub release
6. Update documentation

## Architecture Guidelines

### Core Principles
- **Modularity**: Keep components focused and decoupled
- **Extensibility**: Design for easy extension and customization
- **Type Safety**: Leverage TypeScript for compile-time safety
- **Error Resilience**: Handle errors gracefully with fallbacks
- **Performance**: Optimize for response time and memory usage

### Adding New Channels
When adding support for a new communication channel:

1. **Update Types**
   ```typescript
   // In types/index.ts
   type ChannelType = 'whatsapp' | 'email' | 'webchat' | 'social' | 'newchannel';
   ```

2. **Add Channel Config**
   ```typescript
   // In channels/formatter.ts
   const DEFAULT_CHANNEL_CONFIGS: Record<ChannelType, ChannelConfig> = {
     // ... existing configs
     newchannel: {
       type: 'newchannel',
       maxMessageLength: 1000,
       supportsFormatting: true,
       preferredTone: 'professional',
       responseStyle: 'structured'
     }
   };
   ```

3. **Add Validation Rules**
   ```typescript
   private validateNewChannelRules(content: string): string {
     // Channel-specific validation logic
     return content;
   }
   ```

4. **Update System Prompts**
   ```typescript
   private getChannelSpecificInstructions(): string {
     const instructions = {
       // ... existing instructions
       newchannel: `
       **NEW CHANNEL SPECIFIC RULES:**
       - Rule 1
       - Rule 2
       `
     };
   }
   ```

5. **Add Tests and Examples**
   - Unit tests for new functionality
   - Integration example
   - Documentation updates

### Adding New SPIN Phases
If extending the SPIN methodology:

1. **Update Types**
   ```typescript
   type SpinPhase = 'situation' | 'problem' | 'implication' | 'need_payoff' | 'closing' | 'newphase';
   ```

2. **Update AI Prompts**
   - Add phase-specific instructions
   - Update phase progression logic
   - Add validation rules

3. **Update Examples**
   - Show new phase in action
   - Document when to use it

## Community

### Getting Help
- **Documentation**: Check the README and docs/ folder
- **Examples**: Look at the examples/ directory
- **Issues**: Search existing issues or create a new one
- **Discussions**: Use GitHub Discussions for questions

### Staying Updated
- **Watch** the repository for notifications
- **Follow** releases for new versions
- **Subscribe** to the changelog

---

Thank you for contributing to make this project better! 🚀