import React, { useState } from 'react';
import useFlowStore from '../store/flowStore';
import { generateN8NCode } from '../utils/n8nExporter';
import { generateWhatsAppCode } from '../utils/whatsappExporter';
import './ExportPanel.css';

const ExportPanel = () => {
  const { nodes, edges } = useFlowStore();
  const [exportType, setExportType] = useState('n8n-code');
  const [generatedCode, setGeneratedCode] = useState('');
  const [copied, setCopied] = useState(false);

  const handleGenerate = () => {
    if (nodes.length === 0) {
      alert('No hay nodos en el flujo. Agrega algunos nodos primero.');
      return;
    }

    let code = '';
    
    switch (exportType) {
      case 'n8n-code':
        code = generateN8NCode(nodes, edges);
        break;
      case 'whatsapp-standalone':
        code = generateWhatsAppCode(nodes, edges);
        break;
      case 'n8n-workflow':
        code = generateN8NWorkflow(nodes, edges);
        break;
      default:
        code = generateN8NCode(nodes, edges);
    }
    
    setGeneratedCode(code);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([generatedCode], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = exportType === 'n8n-workflow' ? 'workflow.json' : 'n8n-code.js';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const generateN8NWorkflow = (nodes, edges) => {
    // Generar workflow completo de N8N en formato JSON
    const workflow = {
      name: "WhatsApp Bot Flow",
      nodes: nodes.map((node, index) => ({
        parameters: {
          jsCode: generateNodeCode(node)
        },
        name: node.data.label,
        type: "n8n-nodes-base.code",
        typeVersion: 1,
        position: [node.position.x, node.position.y],
        id: node.id
      })),
      connections: buildConnections(edges),
      settings: {},
      staticData: null,
      pinData: {}
    };
    
    return JSON.stringify(workflow, null, 2);
  };

  const generateNodeCode = (node) => {
    const data = node.data;
    
    switch (data.nodeType) {
      case 'buttons':
        return `
// Enviar mensaje con botones de WhatsApp
const message = ${JSON.stringify(data.message || 'Mensaje con botones')};
const buttons = ${JSON.stringify(data.buttons || [])};

// Formato para WhatsApp Business API
const whatsappMessage = {
  messaging_product: "whatsapp",
  to: $input.item.json.from,
  type: "interactive",
  interactive: {
    type: "button",
    body: {
      text: message
    },
    action: {
      buttons: buttons.map((btn, idx) => ({
        type: "reply",
        reply: {
          id: btn.payload || btn.id,
          title: btn.text
        }
      })).slice(0, 3) // WhatsApp permite máximo 3 botones
    }
  }
};

return whatsappMessage;
`;
      
      case 'list':
        return `
// Enviar lista interactiva de WhatsApp
const message = ${JSON.stringify(data.message || 'Selecciona una opción')};
const listItems = ${JSON.stringify(data.listItems || [])};

const whatsappMessage = {
  messaging_product: "whatsapp",
  to: $input.item.json.from,
  type: "interactive",
  interactive: {
    type: "list",
    body: {
      text: message
    },
    action: {
      button: "Ver opciones",
      sections: [
        {
          title: "Opciones",
          rows: listItems.map(item => ({
            id: item.payload || item.id,
            title: item.title,
            description: item.description || ""
          }))
        }
      ]
    }
  }
};

return whatsappMessage;
`;
      
      case 'message':
        return `
// Enviar mensaje de texto
const message = ${JSON.stringify(data.message || 'Mensaje de texto')};

const whatsappMessage = {
  messaging_product: "whatsapp",
  to: $input.item.json.from,
  type: "text",
  text: {
    body: message
  }
};

return whatsappMessage;
`;
      
      case 'condition':
        return `
// Evaluar condición
const input = $input.item.json.text.body.toLowerCase();
const condition = ${data.condition || 'true'};

if (${data.condition || 'true'}) {
  return $input.item.json;
}

return null;
`;
      
      case 'delay':
        return `
// Esperar antes de continuar
await new Promise(resolve => setTimeout(resolve, ${data.delay || 1000}));
return $input.item.json;
`;
      
      default:
        return `return $input.item.json;`;
    }
  };

  const buildConnections = (edges) => {
    const connections = {};
    edges.forEach(edge => {
      if (!connections[edge.source]) {
        connections[edge.source] = {
          main: [[]]
        };
      }
      connections[edge.source].main[0].push({
        node: edge.target,
        type: "main",
        index: 0
      });
    });
    return connections;
  };

  return (
    <div className="export-panel">
      <div className="export-header">
        <h2>📤 Exportar a N8N</h2>
        <p>Genera código listo para usar en N8N con soporte para WhatsApp Business API</p>
      </div>

      <div className="export-options">
        <div className="export-info">
          <div className="info-card">
            <span className="info-icon">📊</span>
            <div>
              <strong>{nodes.length}</strong> nodos
            </div>
          </div>
          <div className="info-card">
            <span className="info-icon">🔗</span>
            <div>
              <strong>{edges.length}</strong> conexiones
            </div>
          </div>
        </div>

        <div className="export-type-selector">
          <label>Tipo de Exportación:</label>
          <select 
            value={exportType} 
            onChange={(e) => setExportType(e.target.value)}
            className="export-select"
          >
            <option value="n8n-code">Código N8N (Nodo Code)</option>
            <option value="n8n-workflow">Workflow N8N Completo (JSON)</option>
            <option value="whatsapp-standalone">Código WhatsApp Standalone</option>
          </select>
        </div>

        <button className="generate-btn" onClick={handleGenerate}>
          ✨ Generar Código
        </button>
      </div>

      {generatedCode && (
        <div className="code-output">
          <div className="code-header">
            <h3>Código Generado</h3>
            <div className="code-actions">
              <button className="action-btn" onClick={handleCopy}>
                {copied ? '✅ Copiado!' : '📋 Copiar'}
              </button>
              <button className="action-btn" onClick={handleDownload}>
                💾 Descargar
              </button>
            </div>
          </div>
          <pre className="code-block">
            <code>{generatedCode}</code>
          </pre>
        </div>
      )}

      <div className="export-instructions">
        <h3>📖 Instrucciones de Uso</h3>
        
        <div className="instruction-section">
          <h4>🔧 Para Nodo Code de N8N:</h4>
          <ol>
            <li>En N8N, agrega un nodo de tipo "<strong>Code</strong>"</li>
            <li>Selecciona el modo "<strong>Run Once for All Items</strong>" o "<strong>Run Once for Each Item</strong>" según necesites</li>
            <li>Copia el código generado y pégalo en el editor del nodo</li>
            <li>Conecta el nodo con tu trigger de WhatsApp</li>
          </ol>
        </div>

        <div className="instruction-section">
          <h4>📱 Configuración de WhatsApp Business API:</h4>
          <ol>
            <li>Necesitas una cuenta de <strong>WhatsApp Business API</strong> (Meta/Facebook)</li>
            <li>Obtén tu <strong>Phone Number ID</strong> y <strong>Access Token</strong></li>
            <li>En N8N, usa el nodo <strong>HTTP Request</strong> para enviar a la API de WhatsApp</li>
            <li>URL: <code>https://graph.facebook.com/v18.0/YOUR_PHONE_ID/messages</code></li>
            <li>Headers: <code>Authorization: Bearer YOUR_ACCESS_TOKEN</code></li>
          </ol>
        </div>

        <div className="instruction-section">
          <h4>🎯 Tipos de Mensajes Soportados:</h4>
          <ul>
            <li><strong>Botones:</strong> Hasta 3 botones interactivos por mensaje</li>
            <li><strong>Listas:</strong> Menús desplegables con múltiples opciones</li>
            <li><strong>Texto:</strong> Mensajes de texto simples</li>
            <li><strong>Condiciones:</strong> Lógica condicional basada en respuestas</li>
          </ul>
        </div>

        <div className="warning-box">
          ⚠️ <strong>Importante:</strong> Asegúrate de tener configurado correctamente tu webhook de WhatsApp 
          para recibir las respuestas de los usuarios a los botones y listas.
        </div>
      </div>
    </div>
  );
};

export default ExportPanel;
