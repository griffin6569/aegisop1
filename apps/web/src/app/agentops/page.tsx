'use client';
import React, { useState } from 'react';
import { useAgentEvents } from '../../hooks/useAgentEvents';
import { AgentActivityTerminal } from '../../components/agentops/AgentActivityTerminal';
import { Activity, ShieldAlert, Cpu, RefreshCw, Layers } from 'lucide-react';

export default function AgentOpsPage() {
  const { events, connectionState } = useAgentEvents();
  
  // Basic metrics calculated from live events (in production, fetch from /api/metrics)
  const toolCalls = events.filter(e => e.type === 'tool_called').length;
  const escalations = events.filter(e => e.severity === 'critical').length;
  const activeAgents = new Set(events.map(e => e.agentId).filter(Boolean)).size;

  return (
    <div className="space-y-8">
      <header className="flex justify-between items-end pb-6 border-b border-gray-800">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">AgentOps Control Center</h1>
          <p className="text-gray-400 mt-2 text-sm">Real-time observability and telemetry for the autonomous workforce.</p>
        </div>
        <div className="flex space-x-3">
          <button className="bg-gray-800 hover:bg-gray-700 text-gray-200 px-4 py-2 rounded-md font-medium text-sm flex items-center transition-colors border border-gray-700">
            <RefreshCw className="w-4 h-4 mr-2" />
            Clear Stream
          </button>
        </div>
      </header>

      {/* Metrics Row */}
      <div className="grid grid-cols-4 gap-4">
        <MetricCard title="Active Agents" value={activeAgents.toString()} icon={<Cpu />} />
        <MetricCard title="Tool Invocations" value={toolCalls.toString()} icon={<Activity />} />
        <MetricCard title="Human Escalations" value={escalations.toString()} icon={<ShieldAlert />} trend="+1 today" trendUp={false} />
        <MetricCard title="System Load" value="12%" icon={<Layers />} />
      </div>

      {/* Live Terminal */}
      <div className="pt-4">
        <h2 className="text-lg font-medium text-gray-100 mb-4 flex items-center">
          <Activity className="w-5 h-5 mr-2 text-primary" />
          Live Execution Stream
        </h2>
        <AgentActivityTerminal events={events} connectionState={connectionState} />
      </div>

      {/* Demo Actions (just to trigger events manually for testing the UI) */}
      <div className="pt-8 pb-12 border-t border-gray-800">
        <h3 className="text-sm font-medium text-gray-500 mb-4 uppercase tracking-wider">Demo Controls (Inject Events)</h3>
        <div className="flex space-x-3">
           <button 
             onClick={() => triggerDemoEvent('mission_started', 'info', 'Mission Controller delegated task to Security Agent', 'mission-controller')}
             className="px-3 py-1.5 text-xs bg-gray-800 hover:bg-gray-700 rounded text-gray-300 transition-colors"
           >Inject: Start</button>
           <button 
             onClick={() => triggerDemoEvent('tool_called', 'info', 'Security Agent invoked get_security_alerts', 'security-agent', 'get_security_alerts')}
             className="px-3 py-1.5 text-xs bg-blue-900/30 hover:bg-blue-900/50 rounded text-blue-400 border border-blue-900/50 transition-colors"
           >Inject: Tool Call</button>
           <button 
             onClick={() => triggerDemoEvent('risk_assessment', 'critical', 'Risk Engine categorized database migration as HIGH risk', 'mission-controller')}
             className="px-3 py-1.5 text-xs bg-red-900/30 hover:bg-red-900/50 rounded text-red-400 border border-red-900/50 transition-colors"
           >Inject: Escalation</button>
        </div>
      </div>
    </div>
  );
}

const MetricCard = ({ title, value, icon, trend, trendUp }: any) => (
  <div className="bg-[#121212] border border-gray-800 p-5 rounded-lg flex items-start justify-between">
    <div>
      <p className="text-gray-400 text-sm mb-1">{title}</p>
      <h3 className="text-2xl font-semibold text-gray-100">{value}</h3>
      {trend && (
        <p className={`text-xs mt-2 ${trendUp ? 'text-green-400' : 'text-red-400'}`}>
          {trend}
        </p>
      )}
    </div>
    <div className="text-gray-600 bg-black p-2 rounded-md border border-gray-800">
      {React.cloneElement(icon, { className: "w-5 h-5" })}
    </div>
  </div>
);

// Helper to test the SSE stream (normally this would be done by the backend)
const triggerDemoEvent = async (type: string, severity: string, message: string, agentId: string, tool?: string) => {
  // In a real app, we'd hit a POST endpoint that emits the event
  // We'll just console log here since we need the backend script for real demo
  console.log('Triggered', { type, severity, message, agentId, tool });
};
