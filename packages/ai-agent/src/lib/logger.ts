interface LogContext {
  [key: string]: any;
}

interface LogMeta {
  leadId?: string;
  action?: string;
  channel?: string;
  phase?: string;
  duration?: number;
  error?: string;
  [key: string]: any;
}

class Logger {
  private createLogEntry(level: string, message: string, context?: LogContext, meta?: LogMeta) {
    const timestamp = new Date().toISOString();
    const entry = {
      timestamp,
      level,
      message,
      ...(context && { context }),
      ...(meta && { meta })
    };
    
    return entry;
  }

  private formatConsoleOutput(entry: any): string {
    const { timestamp, level, message, context, meta } = entry;
    const timeStr = new Date(timestamp).toLocaleTimeString();
    const levelColor = this.getLevelColor(level);
    
    let output = `${levelColor}[${level}]${this.colors.reset} ${timeStr} - ${message}`;
    
    if (meta?.leadId) {
      output += ` ${this.colors.dim}(${meta.leadId.substring(0, 12)}...)${this.colors.reset}`;
    }
    
    if (meta?.action) {
      output += ` ${this.colors.cyan}[${meta.action}]${this.colors.reset}`;
    }
    
    if (meta?.duration) {
      output += ` ${this.colors.yellow}(${meta.duration}ms)${this.colors.reset}`;
    }
    
    if (context && Object.keys(context).length > 0) {
      const contextStr = Object.entries(context)
        .filter(([key]) => !['leadId'].includes(key))
        .map(([key, value]) => `${key}=${JSON.stringify(value)}`)
        .join(' ');
      if (contextStr) {
        output += `\n    ${this.colors.dim}${contextStr}${this.colors.reset}`;
      }
    }
    
    return output;
  }

  private getLevelColor(level: string): string {
    switch (level) {
      case 'ERROR': return this.colors.red;
      case 'WARN': return this.colors.yellow;
      case 'INFO': return this.colors.green;
      case 'DEBUG': return this.colors.blue;
      default: return this.colors.reset;
    }
  }

  private colors = {
    reset: '\x1b[0m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    cyan: '\x1b[36m',
    dim: '\x1b[2m'
  };

  info(message: string, context?: LogContext, meta?: LogMeta) {
    const entry = this.createLogEntry('INFO', message, context, meta);
    if (typeof window === 'undefined') {
      console.log(this.formatConsoleOutput(entry));
    } else {
      console.log(JSON.stringify(entry));
    }
  }

  warn(message: string, context?: LogContext, meta?: LogMeta) {
    const entry = this.createLogEntry('WARN', message, context, meta);
    if (typeof window === 'undefined') {
      console.warn(this.formatConsoleOutput(entry));
    } else {
      console.warn(JSON.stringify(entry));
    }
  }

  error(message: string, context?: LogContext, meta?: LogMeta) {
    const entry = this.createLogEntry('ERROR', message, context, meta);
    if (typeof window === 'undefined') {
      console.error(this.formatConsoleOutput(entry));
    } else {
      console.error(JSON.stringify(entry));
    }
  }

  debug(message: string, context?: LogContext, meta?: LogMeta) {
    if (typeof process !== 'undefined' && (process.env.NODE_ENV === 'development' || process.env.DEBUG)) {
      const entry = this.createLogEntry('DEBUG', message, context, meta);
      if (typeof window === 'undefined') {
        console.log(this.formatConsoleOutput(entry));
      } else {
        console.log(JSON.stringify(entry));
      }
    }
  }

  performance(message: string, startTime: number, context?: LogContext, meta?: LogMeta) {
    const duration = Date.now() - startTime;
    this.info(message, context, { ...meta, duration });
  }
}

export const logger = new Logger();