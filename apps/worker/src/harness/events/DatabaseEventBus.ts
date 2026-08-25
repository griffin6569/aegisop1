import { EventBus, AgentEvent } from './EventBus';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class DatabaseEventBus implements EventBus {
  private handlers: Array<(event: AgentEvent) => void> = [];

  async publish(event: AgentEvent): Promise<void> {
    try {
      // 1. Persist to AuditEvent table
      const savedEvent = await prisma.auditEvent.create({
        data: {
          missionId: event.missionId,
          agentId: event.agentId,
          eventType: event.type,
          severity: event.severity,
          message: event.message,
          taskId: event.taskId,
          tool: event.tool,
          toolCallId: event.toolCallId,
          a2aMessageId: event.a2aMessageId,
          duration: event.duration,
          retryAttempt: event.retryAttempt,
          riskLevel: event.riskLevel,
          metadata: event.metadata ? JSON.stringify(event.metadata) : null,
        }
      });

      // Enrich event with generated ID/timestamp before notifying subscribers
      const completeEvent: AgentEvent = {
        ...event,
        id: savedEvent.id,
        timestamp: savedEvent.createdAt.toISOString()
      };

      // 2. Make available to SSE layer (in-process subscribers)
      // Note: If Worker and API run in separate processes, they would communicate via DB polling.
      // Since this is the DatabaseEventBus, other processes will read from DB directly.
      this.handlers.forEach(handler => {
        try {
          handler(completeEvent);
        } catch (e) {
          console.error('[DatabaseEventBus] Handler error:', e);
        }
      });

    } catch (error) {
      console.error('[DatabaseEventBus] Failed to persist event:', error);
    }
  }

  subscribe(handler: (event: AgentEvent) => void): void {
    this.handlers.push(handler);
  }

  unsubscribe(handler: (event: AgentEvent) => void): void {
    this.handlers = this.handlers.filter(h => h !== handler);
  }
}

// Singleton instance for the worker
export const eventBus = new DatabaseEventBus();
