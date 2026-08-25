'use client';
import React, { useState, useEffect } from 'react';
import { Key, Plus, Shield, ExternalLink, Save } from 'lucide-react';

export default function SettingsPage() {
  const [keys, setKeys] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ providerName: '', displayName: '', apiKey: '', baseUrl: '' });

  useEffect(() => {
    fetchKeys();
  }, []);

  const fetchKeys = async () => {
    try {
      const res = await fetch('http://localhost:4000/api/keys');
      if (res.ok) {
        const data = await res.json();
        setKeys(data.keys);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:4000/api/keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setShowModal(false);
        setFormData({ providerName: '', displayName: '', apiKey: '', baseUrl: '' });
        fetchKeys();
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex justify-between items-end pb-6 border-b border-gray-800">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Settings</h1>
          <p className="text-gray-400 mt-2 text-sm">Manage API keys and Model Providers.</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2 rounded-md font-medium text-sm flex items-center transition-colors"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Provider
        </button>
      </header>

      <div className="bg-[#121212] border border-gray-800 rounded-lg overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-800 flex items-center">
          <Key className="w-5 h-5 text-gray-400 mr-3" />
          <h2 className="text-lg font-medium text-gray-100">Configured Providers</h2>
        </div>
        
        {keys.length === 0 ? (
          <div className="p-8 text-center text-gray-500 text-sm">
            No API keys configured. The system requires at least one provider to function.
          </div>
        ) : (
          <div className="divide-y divide-gray-800">
            {keys.map((k: any) => (
              <div key={k.id} className="p-6 flex justify-between items-center hover:bg-gray-900/50 transition-colors">
                <div>
                  <h3 className="font-medium text-gray-100">{k.displayName}</h3>
                  <div className="flex items-center text-sm text-gray-500 mt-1 space-x-4">
                    <span>Provider: <span className="text-gray-300">{k.providerName}</span></span>
                    {k.baseUrl && <span>Base URL: <span className="text-gray-300">{k.baseUrl}</span></span>}
                  </div>
                  <div className="flex items-center text-sm text-gray-500 mt-2">
                    <Shield className="w-3.5 h-3.5 mr-1.5 text-green-500" />
                    Key is securely encrypted ({k.maskedKey})
                  </div>
                </div>
                <button 
                  onClick={() => {
                    setFormData({ providerName: k.providerName, displayName: k.displayName, apiKey: '', baseUrl: k.baseUrl || '' });
                    setShowModal(true);
                  }}
                  className="px-3 py-1.5 text-xs font-medium text-gray-300 hover:text-white bg-gray-800 hover:bg-gray-700 rounded transition-colors"
                >
                  Update Key
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
          <div className="bg-[#121212] border border-gray-800 rounded-lg p-6 w-full max-w-md shadow-2xl">
            <h2 className="text-xl font-semibold mb-4">Configure Model Provider</h2>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Provider ID</label>
                <input 
                  type="text" required
                  placeholder="e.g. openai, gemini, kimi"
                  className="w-full bg-black border border-gray-800 rounded-md px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-primary"
                  value={formData.providerName}
                  onChange={e => setFormData({...formData, providerName: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Display Name</label>
                <input 
                  type="text" required
                  placeholder="e.g. Kimi Production Key"
                  className="w-full bg-black border border-gray-800 rounded-md px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-primary"
                  value={formData.displayName}
                  onChange={e => setFormData({...formData, displayName: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">API Key</label>
                <input 
                  type="password" required
                  placeholder="Paste your API key here..."
                  className="w-full bg-black border border-gray-800 rounded-md px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-primary"
                  value={formData.apiKey}
                  onChange={e => setFormData({...formData, apiKey: e.target.value})}
                />
                <p className="text-xs text-gray-500 mt-1 flex items-center">
                  <Shield className="w-3 h-3 mr-1" />
                  This will overwrite any existing key and will be securely encrypted.
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Custom Base URL (Optional)</label>
                <input 
                  type="text"
                  placeholder="https://api.moonshot.cn/v1"
                  className="w-full bg-black border border-gray-800 rounded-md px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-primary"
                  value={formData.baseUrl}
                  onChange={e => setFormData({...formData, baseUrl: e.target.value})}
                />
              </div>
              
              <div className="flex justify-end space-x-3 mt-6 pt-4 border-t border-gray-800">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-sm font-medium text-gray-400 hover:text-white">Cancel</button>
                <button type="submit" className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2 rounded-md font-medium text-sm flex items-center">
                  <Save className="w-4 h-4 mr-2" />
                  Save Key
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
