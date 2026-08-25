export type AgentEventSeverity = 'info' | 'success' | 'warning' | 'error' | 'critical';

export interface AgentEvent {
  id?: string; // Generated if omitted
  timestamp?: string; // Generated if omitted
  missionId: string;
  agentId?: string;
  type: string;
  severity: AgentEventSeverity;
  message: string;
  
  // Optional fields
  taskId?: string;
  tool?: string;
  toolCallId?: string;
  a2aMessageId?: string;
  metadata?: any;
  duration?: number;
  retryAttempt?: number;
  riskLevel?: 'LOW' | 'MEDIUM' | 'HIGH';
}

export interface EventBus {
  publish(event: AgentEvent): Promise<void>;
  subscribe(handler: (event: AgentEvent) => void): void;
  unsubscribe(handler: (event: AgentEvent) => void): void;
}
