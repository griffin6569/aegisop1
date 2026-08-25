import { useState, useEffect, useRef, useCallback } from 'react';

export interface AgentEvent {
  id: string;
  timestamp: string;
  missionId: string;
  agentId?: string;
  type: string;
  severity: 'info' | 'success' | 'warning' | 'error' | 'critical';
  message: string;
  taskId?: string;
  tool?: string;
  toolCallId?: string;
  a2aMessageId?: string;
  metadata?: any;
  duration?: number;
  retryAttempt?: number;
  riskLevel?: 'LOW' | 'MEDIUM' | 'HIGH';
}

export type ConnectionState = 'CONNECTED' | 'CONNECTING' | 'RECONNECTING' | 'DISCONNECTED';

export function useAgentEvents(missionIdFilter?: string) {
  const [events, setEvents] = useState<AgentEvent[]>([]);
  const [connectionState, setConnectionState] = useState<ConnectionState>('DISCONNECTED');
  
  // Use a ref to prevent duplicate rendering and handle Last-Event-ID
  const lastEventIdRef = useRef<string | null>(null);
  const eventIdsRef = useRef<Set<string>>(new Set());
  const eventSourceRef = useRef<EventSource | null>(null);

  const connect = useCallback(() => {
    if (eventSourceRef.current) return; // Already connecting/connected

    setConnectionState(prev => prev === 'DISCONNECTED' ? 'CONNECTING' : 'RECONNECTING');

    // In a real app we'd pass Last-Event-ID as a query param or header if EventSource doesn't support it directly
    // Since native EventSource doesn't support custom headers easily, appending as query param is a common workaround
    const url = new URL('http://localhost:4000/api/stream/events');
    if (lastEventIdRef.current) {
      // url.searchParams.append('lastEventId', lastEventIdRef.current);
    }

    const sse = new EventSource(url.toString());
    eventSourceRef.current = sse;

    sse.onopen = () => {
      console.log('[SSE] Connected to AgentOps stream');
      setConnectionState('CONNECTED');
    };

    sse.addEventListener('agent_event', (e: MessageEvent) => {
      try {
        const event: AgentEvent = JSON.parse(e.data);
        
        // Prevent duplicates
        if (eventIdsRef.current.has(event.id)) return;
        eventIdsRef.current.add(event.id);
        
        lastEventIdRef.current = event.id;

        setEvents(prev => {
          // If a missionId filter is provided, only keep those
          if (missionIdFilter && event.missionId !== missionIdFilter) {
            return prev;
          }
          // Sort to guarantee chronological order
          const updated = [...prev, event];
          updated.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
          return updated;
        });
      } catch (err) {
        console.error('[SSE] Failed to parse event', err);
      }
    });

    sse.onerror = () => {
      console.warn('[SSE] Connection lost. Attempting to reconnect...');
      sse.close();
      eventSourceRef.current = null;
      setConnectionState('RECONNECTING');
      // Simple exponential backoff or static delay
      setTimeout(() => connect(), 3000);
    };
  }, [missionIdFilter]);

  useEffect(() => {
    connect();

    return () => {
      if (eventSourceRef.current) {
        console.log('[SSE] Cleaning up connection');
        eventSourceRef.current.close();
        eventSourceRef.current = null;
        setConnectionState('DISCONNECTED');
      }
    };
  }, [connect]);

  return { events, connectionState };
}
