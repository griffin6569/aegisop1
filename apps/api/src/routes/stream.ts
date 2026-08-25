import { Router, Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { AgentEventSeverity } from '../../../../apps/worker/src/harness/events/EventBus';

const router = Router();

// Store active SSE connections
const clients = new Set<Response>();

// Periodically poll DB for new events and push to clients
let lastCheckedId: string | undefined = undefined;

setInterval(async () => {
  if (clients.size === 0) return;

  try {
    // Basic polling mechanism for MVP
    // A better approach would be LISTEN/NOTIFY in Postgres, but we are using SQLite for MVP
    const events = await prisma.auditEvent.findMany({
      where: lastCheckedId ? { id: { gt: lastCheckedId } } : undefined,
      orderBy: { createdAt: 'asc' },
      take: 100
    });

    if (events.length > 0) {
      lastCheckedId = events[events.length - 1].id;
      
      events.forEach(event => {
        // Map AuditEvent to AgentEvent structure for the frontend
        const agentEvent = {
          id: event.id,
          timestamp: event.createdAt.toISOString(),
          missionId: event.missionId,
          agentId: event.agentId,
          type: event.eventType,
          severity: event.severity,
          message: event.message,
          taskId: event.taskId,
          tool: event.tool,
          toolCallId: event.toolCallId,
          a2aMessageId: event.a2aMessageId,
          duration: event.duration,
          retryAttempt: event.retryAttempt,
          riskLevel: event.riskLevel,
          metadata: event.metadata ? JSON.parse(event.metadata) : undefined
        };

        const payload = `id: ${agentEvent.id}\nevent: agent_event\ndata: ${JSON.stringify(agentEvent)}\n\n`;
        clients.forEach(client => client.write(payload));
      });
    }
  } catch (error) {
    console.error('[SSE] Polling error:', error);
  }
}, 1000);

router.get('/events', async (req: Request, res: Response) => {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
    'Access-Control-Allow-Origin': '*' // Adjust for prod
  });

  res.write(': Connected to AegisOps Event Stream\n\n');
  clients.add(res);

  // Handle Last-Event-ID recovery
  const lastEventId = req.headers['last-event-id'] as string;
  if (lastEventId) {
    console.log(`[SSE] Client reconnected, recovering from event: ${lastEventId}`);
    try {
      const missedEvents = await prisma.auditEvent.findMany({
        where: { id: { gt: lastEventId } },
        orderBy: { createdAt: 'asc' }
      });
      
      missedEvents.forEach(event => {
        const payload = `id: ${event.id}\nevent: agent_event\ndata: ${JSON.stringify(event)}\n\n`;
        res.write(payload);
      });
    } catch (e) {
      console.error('[SSE] Recovery error:', e);
    }
  }

  req.on('close', () => {
    clients.delete(res);
  });
});

export default router;
