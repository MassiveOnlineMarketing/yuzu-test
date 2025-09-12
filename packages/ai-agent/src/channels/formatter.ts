import { ChannelType, ChannelConfig } from '../types';

export const DEFAULT_CHANNEL_CONFIGS: Record<ChannelType, ChannelConfig> = {
  whatsapp: {
    type: 'whatsapp',
    maxMessageLength: 4096,
    supportsFormatting: false,
    preferredTone: 'casual',
    responseStyle: 'brief'
  },
  email: {
    type: 'email',
    maxMessageLength: 10000,
    supportsFormatting: true,
    preferredTone: 'professional',
    responseStyle: 'structured'
  },
  webchat: {
    type: 'webchat',
    maxMessageLength: 2000,
    supportsFormatting: true,
    preferredTone: 'friendly',
    responseStyle: 'conversational'
  },
  social: {
    type: 'social',
    maxMessageLength: 280,
    supportsFormatting: false,
    preferredTone: 'casual',
    responseStyle: 'brief'
  }
};

export class ChannelFormatter {
  private config: ChannelConfig;

  constructor(channelType: ChannelType, customConfig?: Partial<ChannelConfig>) {
    this.config = {
      ...DEFAULT_CHANNEL_CONFIGS[channelType],
      ...customConfig
    };
  }

  formatMessage(content: string): string {
    let formatted = content;

    // Apply channel-specific validation first
    formatted = this.validateChannelRules(formatted);

    if (formatted.length > this.config.maxMessageLength) {
      formatted = this.truncateMessage(formatted);
    }

    if (!this.config.supportsFormatting) {
      formatted = this.stripFormatting(formatted);
    }

    return formatted;
  }

  private validateChannelRules(content: string): string {
    switch (this.config.type) {
      case 'whatsapp':
        return this.validateWhatsAppRules(content);
      case 'social':
        return this.validateSocialRules(content);
      default:
        return content;
    }
  }

  private validateWhatsAppRules(content: string): string {
    // Check for multiple questions in one message
    const questionMarks = (content.match(/\?/g) || []).length;
    
    if (questionMarks > 1) {
      console.warn(`🚨 WhatsApp Rule Violation: Multiple questions detected (${questionMarks}). Truncating to first question.`);
      console.log(`Original: ${content.substring(0, 100)}...`);
      
      // Try to split into multiple logical parts and take the first question
      const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 0);
      const firstQuestion = sentences.find(s => s.includes('?'));
      
      if (firstQuestion) {
        const result = firstQuestion.trim() + (firstQuestion.endsWith('?') ? '' : '?');
        console.log(`Formatted: ${result}`);
        return result;
      }
      
      // Fallback: take everything up to the first question mark + 1
      const firstQuestionIndex = content.indexOf('?');
      const result = content.substring(0, firstQuestionIndex + 1).trim();
      console.log(`Formatted: ${result}`);
      return result;
    }
    
    return content;
  }

  private validateSocialRules(content: string): string {
    // For social media, be extra strict about length
    if (content.length > 250) { // Leave room for potential hashtags
      return content.substring(0, 247) + '...';
    }
    return content;
  }

  private truncateMessage(content: string): string {
    const maxLength = this.config.maxMessageLength - 3;
    if (content.length <= maxLength) return content;
    
    return content.substring(0, maxLength) + '...';
  }

  private stripFormatting(content: string): string {
    return content
      .replace(/\*\*(.*?)\*\*/g, '$1')
      .replace(/\*(.*?)\*/g, '$1')
      .replace(/~~(.*?)~~/g, '$1')
      .replace(/`(.*?)`/g, '$1')
      .replace(/#{1,6}\s/g, '')
      .replace(/>\s/g, '')
      .replace(/^\s*[-*+]\s/gm, '• ')
      .replace(/^\s*\d+\.\s/gm, (match) => {
        const lineNum = match.match(/\d+/)?.[0] || '1';
        return `${lineNum}. `;
      });
  }

  getSystemPrompt(): string {
    const { type, preferredTone, responseStyle, maxMessageLength } = this.config;

    const basePrompt = `You are responding via ${type}. `;
    
    const toneInstructions = {
      casual: 'Keep your tone casual and friendly.',
      professional: 'Maintain a professional and business-appropriate tone.',
      friendly: 'Be warm and approachable while staying professional.',
      formal: 'Use formal language and business etiquette.'
    };

    const styleInstructions = {
      brief: `Keep responses very short and to the point. Maximum ${maxMessageLength} characters.`,
      detailed: 'Provide comprehensive and detailed responses with full explanations.',
      structured: 'Use clear structure with headers, bullet points, and organized sections when helpful.',
      conversational: 'Respond naturally as if in a casual conversation.'
    };

    const formatInstructions = this.config.supportsFormatting
      ? 'You can use basic markdown formatting (*bold*, _italic_, lists, etc.).'
      : 'Use plain text only - no markdown or special formatting.';

    const channelSpecificInstructions = this.getChannelSpecificInstructions();

    return `${basePrompt}${toneInstructions[this.config.preferredTone]} ${styleInstructions[this.config.responseStyle]} ${formatInstructions}

${channelSpecificInstructions}`;
  }

  private getChannelSpecificInstructions(): string {
    const instructions = {
      whatsapp: `
**WHATSAPP SPECIFIC RULES:**
- CRITICAL: Only ask ONE question per message - never multiple questions
- Keep messages conversational and natural like texting a friend
- Use emojis occasionally to maintain friendly tone (1-2 per message max)
- Break long responses into separate messages if needed
- Respond quickly and directly - people expect immediate replies
- Use short sentences and casual language
- Don't be overly formal or business-like
- If you need to explain multiple things, send follow-up messages`,

      email: `
**EMAIL SPECIFIC RULES:**
- Structure messages professionally with clear paragraphs
- Use proper email etiquette (greeting, body, closing)
- You can ask multiple related questions in one email
- Include clear subject-relevant information
- Use bullet points or numbered lists for clarity
- Maintain professional tone throughout
- Include next steps or call-to-action at the end
- Keep paragraphs concise but can be longer than other channels`,

      webchat: `
**WEBCHAT SPECIFIC RULES:**
- Keep responses concise but can be slightly longer than WhatsApp
- You can ask 1-2 related questions per message
- Use friendly, professional tone
- Respond in real-time conversational style
- Use basic formatting (*bold*, _italic_) when helpful
- Break complex information into digestible chunks
- Include helpful links or resources when relevant
- Maintain flow like you're chatting with someone at their desk`,

      social: `
**SOCIAL MEDIA SPECIFIC RULES:**
- CRITICAL: Keep responses under 280 characters
- Only ask ONE simple question maximum
- Use casual, engaging tone appropriate for public viewing
- Include relevant hashtags sparingly (1-2 max)
- Be mindful this is a public conversation
- Keep it brief, punchy, and engaging
- Focus on one key point per message
- Use emojis strategically for engagement`
    };

    return instructions[this.config.type] || '';
  }

  getChannelLimitations(): {
    maxLength: number;
    supportsFormatting: boolean;
    preferredStyle: string;
  } {
    return {
      maxLength: this.config.maxMessageLength,
      supportsFormatting: this.config.supportsFormatting,
      preferredStyle: `${this.config.preferredTone} and ${this.config.responseStyle}`
    };
  }
}