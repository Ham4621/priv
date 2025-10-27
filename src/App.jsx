import React, { useState } from 'react';
import FlowBuilder from './components/FlowBuilder';
import NodeEditor from './components/NodeEditor';
import ExportPanel from './components/ExportPanel';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState('builder');

  return (
    <div className="app">
      <header className="app-header">
        <h1>🤖 Constructor de Flujos para N8N + WhatsApp</h1>
        <p>Diseña flujos conversacionales y expórtalos a N8N con soporte para botones de WhatsApp</p>
      </header>

      <div className="app-tabs">
        <button 
          className={`tab ${activeTab === 'builder' ? 'active' : ''}`}
          onClick={() => setActiveTab('builder')}
        >
          📊 Constructor de Flujo
        </button>
        <button 
          className={`tab ${activeTab === 'export' ? 'active' : ''}`}
          onClick={() => setActiveTab('export')}
        >
          📤 Exportar a N8N
        </button>
      </div>

      <div className="app-content">
        {activeTab === 'builder' ? (
          <div className="builder-layout">
            <div className="flow-canvas">
              <FlowBuilder />
            </div>
            <div className="node-editor">
              <NodeEditor />
            </div>
          </div>
        ) : (
          <ExportPanel />
        )}
      </div>
    </div>
  );
}

export default App;
