import React from 'react';
import Link from 'next/link';
import { Activity, Shield, GitPullRequest, Settings, Archive, ListTodo, Server, Database } from 'lucide-react';

const navItems = [
  { name: 'Dashboard', href: '/dashboard', icon: Activity },
  { name: 'Missions', href: '/missions', icon: Shield },
  { name: 'Work Queue', href: '/work-queue', icon: ListTodo },
  { name: 'Agents', href: '/agents', icon: Server },
  { name: 'Repositories', href: '/repositories', icon: Database },
  { name: 'Operations', href: '/operations', icon: GitPullRequest },
  { name: 'Settings', href: '/settings', icon: Settings },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen overflow-hidden bg-[#0a0a0a] text-gray-100 font-sans">
      {/* Sidebar */}
      <aside className="w-64 border-r border-gray-800 bg-[#121212] flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-gray-800">
          <Shield className="h-6 w-6 text-primary mr-3" />
          <span className="font-bold text-lg tracking-wider text-white">AEGISOPS</span>
        </div>
        
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {navItems.map((item) => (
            <Link key={item.name} href={item.href} className="flex items-center px-3 py-2 text-sm font-medium rounded-md text-gray-400 hover:text-white hover:bg-gray-800 transition-colors">
              <item.icon className="mr-3 h-5 w-5 text-gray-500" />
              {item.name}
            </Link>
          ))}
        </nav>
        
        <div className="p-4 border-t border-gray-800">
          <div className="flex items-center text-sm text-gray-500">
            <div className="h-2 w-2 rounded-full bg-green-500 mr-2"></div>
            System Operational
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto bg-black relative">
        <div className="absolute top-0 w-full h-64 bg-gradient-to-b from-gray-900/40 to-transparent pointer-events-none"></div>
        <div className="p-8 max-w-7xl mx-auto relative z-10">
          {children}
        </div>
      </main>
    </div>
  );
}
