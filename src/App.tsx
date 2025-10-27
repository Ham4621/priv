import React, { useState } from 'react';
import FlowBuilder from './components/FlowBuilder';
import { Flow } from './types/flow';
import { N8NGenerator } from './generators/n8n-generator';
import { LucidBotExporter } from './exporters/lucidbot-exporter';
import './App.css';

function App() {
  const [currentFlow, setCurrentFlow] = useState<Flow | null>(null);
  const [exportedData, setExportedData] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'builder' | 'export' | 'n8n'>('builder');

  const handleFlowChange = (flow: Flow) => {
    setCurrentFlow(flow);
  };

  const exportToLucidBot = async () => {
    if (!currentFlow) return;
    
    const exporter = new LucidBotExporter('demo_key');
    try {
      await exporter.saveFlowToFile(currentFlow, `flow_${currentFlow.id}.json`);
      setExportedData(JSON.stringify(currentFlow, null, 2));
      alert('Flujo exportado exitosamente');
    } catch (error) {
      alert(`Error al exportar: ${error}`);
    }
  };

  const generateN8NWorkflow = () => {
    if (!currentFlow) return;
    
    const generator = new N8NGenerator();
    const n8nWorkflow = generator.generateN8NFile(currentFlow);
    setExportedData(n8nWorkflow);
    setActiveTab('n8n');
  };

  const downloadFile = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="App">
      <header className="app-header">
        <h1>🤖 Exportador Lucidbot → N8N para WhatsApp</h1>
        <p>Construye flujos conversacionales y expórtalos para N8N con integración WhatsApp</p>
      </header>

      <nav className="tab-navigation">
        <button 
          className={activeTab === 'builder' ? 'active' : ''}
          onClick={() => setActiveTab('builder')}
        >
          🛠️ Constructor de Flujos
        </button>
        <button 
          className={activeTab === 'export' ? 'active' : ''}
          onClick={() => setActiveTab('export')}
        >
          📤 Exportar Flujo
        </button>
        <button 
          className={activeTab === 'n8n' ? 'active' : ''}
          onClick={() => setActiveTab('n8n')}
        >
          🔗 Workflow N8N
        </button>
      </nav>

      <main className="main-content">
        {activeTab === 'builder' && (
          <div className="builder-section">
            <FlowBuilder onFlowChange={handleFlowChange} />
          </div>
        )}

        {activeTab === 'export' && (
          <div className="export-section">
            <div className="export-controls">
              <h3>Exportar Flujo</h3>
              <div className="button-group">
                <button onClick={exportToLucidBot} disabled={!currentFlow}>
                  📁 Exportar como JSON
                </button>
                <button onClick={generateN8NWorkflow} disabled={!currentFlow}>
                  🔗 Generar Workflow N8N
                </button>
                {exportedData && (
                  <button onClick={() => downloadFile(exportedData, 'flow-export.json')}>
                    💾 Descargar Archivo
                  </button>
                )}
              </div>
            </div>
            
            {exportedData && (
              <div className="export-preview">
                <h4>Vista Previa del Archivo Exportado:</h4>
                <pre className="code-preview">
                  {exportedData}
                </pre>
              </div>
            )}
          </div>
        )}

        {activeTab === 'n8n' && (
          <div className="n8n-section">
            <div className="n8n-instructions">
              <h3>Configuración para N8N</h3>
              <div className="instruction-card">
                <h4>1. 📋 Configurar Variables de Entorno</h4>
                <pre className="code-block">
{`WHATSAPP_ACCESS_TOKEN=tu_access_token
WHATSAPP_PHONE_ID=tu_phone_number_id
WEBHOOK_VERIFY_TOKEN=tu_verify_token`}
                </pre>
              </div>

              <div className="instruction-card">
                <h4>2. 🔐 Crear Credenciales en N8N</h4>
                <ul>
                  <li>Tipo: HTTP Header Auth</li>
                  <li>Nombre: whatsapp-token</li>
                  <li>Header: Authorization</li>
                  <li>Valor: Bearer {'{{$env.WHATSAPP_ACCESS_TOKEN}}'}</li>
                </ul>
              </div>

              <div className="instruction-card">
                <h4>3. 🔗 Configurar Webhook</h4>
                <p>URL: https://tu-n8n-instance.com/webhook/whatsapp</p>
                <p>Token: {'{{$env.WEBHOOK_VERIFY_TOKEN}}'}</p>
              </div>

              <div className="instruction-card">
                <h4>4. 📥 Importar Workflow</h4>
                <p>Copia el JSON generado e impórtalo en N8N</p>
                {currentFlow && (
                  <button onClick={generateN8NWorkflow}>
                    🔄 Regenerar Workflow N8N
                  </button>
                )}
              </div>
            </div>

            {exportedData && activeTab === 'n8n' && (
              <div className="n8n-workflow">
                <h4>Workflow N8N Generado:</h4>
                <pre className="code-preview">
                  {exportedData}
                </pre>
                <button onClick={() => downloadFile(exportedData, 'whatsapp-workflow.json')}>
                  💾 Descargar Workflow N8N
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="app-footer">
        <p>💡 Tip: Construye tu flujo, expórtalo y úsalo directamente en N8N con WhatsApp Business API</p>
      </footer>
    </div>
  );
}

export default App;