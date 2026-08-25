import React from 'react';

export default function Home() {
  return (
    <div className="space-y-6">
      <header className="flex justify-between items-end pb-6 border-b border-gray-800">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">System Overview</h1>
          <p className="text-gray-400 mt-2 text-sm">Monitor autonomous agents and active missions across your repositories.</p>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
         <MetricCard title="Problems discovered" value="19" trend="+3 this week" />
         <MetricCard title="Problems resolved" value="12" trend="+5 this week" />
         <MetricCard title="Active Missions" value="3" trend="Currently verifying" />
         <MetricCard title="Success rate" value="92%" trend="Last 30 days" />
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-[#121212] border border-gray-800 rounded-lg p-6">
          <h2 className="text-lg font-medium mb-4">Active Missions</h2>
          <div className="space-y-4">
            <div className="p-4 bg-gray-900/50 rounded-md border border-gray-800 flex justify-between items-center">
              <div>
                <p className="font-medium">Critical dependency vulnerability</p>
                <p className="text-xs text-gray-500 mt-1">Security Agent • PRIORITY 97</p>
              </div>
              <span className="px-2.5 py-1 text-xs bg-amber-500/10 text-amber-500 rounded-full font-medium border border-amber-500/20">VERIFYING</span>
            </div>
            <div className="p-4 bg-gray-900/50 rounded-md border border-gray-800 flex justify-between items-center">
              <div>
                <p className="font-medium">CI pipeline failure</p>
                <p className="text-xs text-gray-500 mt-1">Debugging Agent • PRIORITY 85</p>
              </div>
              <span className="px-2.5 py-1 text-xs bg-blue-500/10 text-blue-500 rounded-full font-medium border border-blue-500/20">RUNNING</span>
            </div>
          </div>
        </div>

        <div className="bg-[#121212] border border-gray-800 rounded-lg p-6">
          <h2 className="text-lg font-medium mb-4">Agent Status</h2>
          <div className="space-y-3">
            <AgentStatus name="Mission Controller" status="RUNNING" />
            <AgentStatus name="Security Agent" status="RUNNING" />
            <AgentStatus name="Developer Agent" status="WORKING" />
            <AgentStatus name="Debugging Agent" status="RUNNING" />
            <AgentStatus name="Testing Agent" status="WAITING" />
          </div>
        </div>
      </div>
    </div>
  )
}

function MetricCard({ title, value, trend }: { title: string, value: string, trend: string }) {
  return (
    <div className="bg-[#121212] p-5 rounded-lg border border-gray-800 flex flex-col">
      <span className="text-sm font-medium text-gray-400">{title}</span>
      <span className="text-3xl font-bold mt-2 text-white">{value}</span>
      <span className="text-xs text-gray-500 mt-auto pt-4">{trend}</span>
    </div>
  )
}

function AgentStatus({ name, status }: { name: string, status: string }) {
  const getStatusColor = (s: string) => {
    switch(s) {
      case 'RUNNING': return 'bg-green-500';
      case 'WORKING': return 'bg-blue-500';
      case 'WAITING': return 'bg-gray-500';
      default: return 'bg-gray-500';
    }
  }

  return (
    <div className="flex justify-between items-center">
      <span className="text-sm text-gray-300">{name}</span>
      <div className="flex items-center">
        <span className="text-xs text-gray-500 mr-2">{status}</span>
        <div className={`h-2 w-2 rounded-full ${getStatusColor(status)}`}></div>
      </div>
    </div>
  )
}

