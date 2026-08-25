import React, { useEffect, useRef } from 'react';
import { AgentEvent } from '../../hooks/useAgentEvents';
import { Terminal, ShieldAlert, CheckCircle2, Info, AlertTriangle, Wrench } from 'lucide-react';

interface AgentActivityTerminalProps {
  events: AgentEvent[];
  connectionState: string;
}

export const AgentActivityTerminal: React.FC<AgentActivityTerminalProps> = ({ events, connectionState }) => {
  const endOfMessagesRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const userHasScrolledUp = useRef(false);

  // Auto-scroll logic
  useEffect(() => {
    if (!userHasScrolledUp.current && endOfMessagesRef.current) {
      endOfMessagesRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [events]);

  const handleScroll = () => {
    if (!containerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
    // If we are within 50px of the bottom, we consider it "at bottom"
    const isAtBottom = scrollHeight - scrollTop - clientHeight < 50;
    userHasScrolledUp.current = !isAtBottom;
  };

  const getEventStyle = (severity: AgentEvent['severity']) => {
    switch (severity) {
      case 'info': return 'text-blue-400 border-blue-900/30 bg-blue-900/10';
      case 'success': return 'text-green-400 border-green-900/30 bg-green-900/10';
      case 'warning': return 'text-yellow-400 border-yellow-900/30 bg-yellow-900/10';
      case 'error': return 'text-orange-400 border-orange-900/30 bg-orange-900/10';
      case 'critical': return 'text-red-500 border-red-900/50 bg-red-900/20';
      default: return 'text-gray-400 border-gray-800 bg-gray-900/30';
    }
  };

  const getEventIcon = (severity: AgentEvent['severity'], tool?: string) => {
    if (tool) return <Wrench className="w-4 h-4" />;
    switch (severity) {
      case 'info': return <Info className="w-4 h-4" />;
      case 'success': return <CheckCircle2 className="w-4 h-4" />;
      case 'warning': return <AlertTriangle className="w-4 h-4" />;
      case 'error': return <ShieldAlert className="w-4 h-4" />;
      case 'critical': return <ShieldAlert className="w-4 h-4 animate-pulse" />;
      default: return <Terminal className="w-4 h-4" />;
    }
  };

  return (
    <div className="flex flex-col h-[500px] bg-[#0a0a0a] border border-gray-800 rounded-lg shadow-2xl overflow-hidden font-mono text-sm relative">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 bg-[#141414] border-b border-gray-800 z-10">
        <div className="flex items-center space-x-2">
          <Terminal className="w-4 h-4 text-gray-500" />
          <span className="text-gray-300 font-semibold tracking-wider text-xs">AGENT ACTIVITY STREAM</span>
        </div>
        <div className="flex items-center space-x-2 text-xs">
          {connectionState === 'CONNECTED' && <span className="flex h-2 w-2 relative"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span><span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span></span>}
          {connectionState === 'CONNECTING' && <span className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse"></span>}
          {connectionState === 'RECONNECTING' && <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse"></span>}
          {connectionState === 'DISCONNECTED' && <span className="w-2 h-2 rounded-full bg-red-500"></span>}
          <span className="text-gray-500 uppercase tracking-widest">{connectionState}</span>
        </div>
      </div>

      {/* Stream */}
      <div 
        ref={containerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto p-4 space-y-3"
      >
        {events.length === 0 ? (
          <div className="h-full flex items-center justify-center text-gray-600 italic">
            Waiting for agent activity...
          </div>
        ) : (
          events.map((event) => (
            <div key={event.id} className="group relative flex space-x-3 items-start animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="text-gray-500 shrink-0 text-xs mt-0.5">
                {new Date(event.timestamp).toLocaleTimeString([], { hour12: false })}
              </div>
              
              <div className={`flex-1 flex flex-col px-3 py-2 rounded border border-transparent hover:border-gray-800 transition-colors ${event.severity === 'critical' ? 'border-red-900/50 bg-red-900/5' : ''}`}>
                <div className="flex items-center space-x-2 mb-1">
                  <span className={`flex items-center justify-center p-1 rounded-sm border ${getEventStyle(event.severity)}`}>
                    {getEventIcon(event.severity, event.tool)}
                  </span>
                  
                  <span className="font-bold text-gray-200 tracking-wide text-xs">
                    {event.agentId?.toUpperCase() || 'SYSTEM'}
                  </span>
                  
                  {event.type === 'tool_called' && (
                    <span className="text-green-400 text-xs">invoked <span className="font-semibold">{event.tool}</span></span>
                  )}
                  {event.type === 'a2a_message' && (
                    <span className="text-purple-400 text-xs">delegated task</span>
                  )}
                </div>
                
                <div className={`pl-8 ${event.severity === 'critical' ? 'text-red-400' : 'text-gray-300'} break-words`}>
                  {event.message}
                </div>

                {event.riskLevel && (
                  <div className="pl-8 mt-2 flex items-center">
                    <span className={`text-xs px-1.5 py-0.5 rounded font-bold ${
                      event.riskLevel === 'HIGH' ? 'bg-red-500/20 text-red-500' :
                      event.riskLevel === 'MEDIUM' ? 'bg-yellow-500/20 text-yellow-500' :
                      'bg-blue-500/20 text-blue-400'
                    }`}>
                      RISK: {event.riskLevel}
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
        <div ref={endOfMessagesRef} />
      </div>
    </div>
  );
};
