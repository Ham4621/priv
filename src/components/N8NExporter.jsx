import React, { useState } from 'react'
import { Download, Copy, Code } from 'lucide-react'

function N8NExporter({ nodes, edges }) {
  const [exportFormat, setExportFormat] = useState('n8n-workflow')
  const [generatedCode, setGeneratedCode] = useState('')

  const generateN8NWorkflow = () => {
    const workflow = {
      name: "Flujo de WhatsApp Exportado",
      nodes: [],
      connections: {},
      active: false,
      settings: {},
      staticData: null,
      meta: {
        instanceId: "n8n-instance"
      },
      pinData: {},
      versionId: "1"
    }

    // Convertir nodos a formato N8N
    nodes.forEach((node, index) => {
      let n8nNode = {
        parameters: {},
        id: node.id,
        name: node.data.label || node.type,
        type: getN8NNodeType(node.type),
        typeVersion: 1,
        position: [node.position.x, node.position.y],
        webhookId: null,
        disabled: false,
        notes: ""
      }

      // Configurar parámetros según el tipo de nodo
      switch (node.type) {
        case 'start':
          n8nNode.type = 'n8n-nodes-base.start'
          break
        case 'message':
          n8nNode.type = 'n8n-nodes-base.set'
          n8nNode.parameters = {
            values: {
              string: [
                {
                  name: 'message',
                  value: node.data.content || ''
                }
              ]
            },
            options: {}
          }
          break
        case 'whatsapp':
          n8nNode.type = 'n8n-nodes-base.httpRequest'
          n8nNode.parameters = {
            url: 'https://graph.facebook.com/v17.0/{{$json.phone_number_id}}/messages',
            authentication: 'predefinedCredentialType',
            nodeCredentialType: 'whatsAppApi',
            sendHeaders: true,
            headerParameters: {
              parameters: [
                {
                  name: 'Content-Type',
                  value: 'application/json'
                }
              ]
            },
            sendBody: true,
            bodyParameters: {
              parameters: [
                {
                  name: 'messaging_product',
                  value: 'whatsapp'
                },
                {
                  name: 'to',
                  value: '{{$json.to}}'
                },
                {
                  name: 'type',
                  value: 'interactive'
                },
                {
                  name: 'interactive',
                  value: generateWhatsAppInteractiveMessage(node.data)
                }
              ]
            },
            options: {}
          }
          break
        case 'bot':
          n8nNode.type = 'n8n-nodes-base.function'
          n8nNode.parameters = {
            functionCode: generateBotLogic(node.data)
          }
          break
        case 'database':
          n8nNode.type = 'n8n-nodes-base.mysql'
          n8nNode.parameters = {
            operation: 'select',
            table: 'conversations',
            conditions: {
              conditions: [
                {
                  leftValue: 'user_id',
                  rightValue: '{{$json.user_id}}',
                  operation: 'equal'
                }
              ]
            }
          }
          break
        case 'code':
          n8nNode.type = 'n8n-nodes-base.code'
          n8nNode.parameters = {
            jsCode: node.data.content || '// Código personalizado aquí'
          }
          break
      }

      workflow.nodes.push(n8nNode)
    })

    // Convertir conexiones
    edges.forEach(edge => {
      if (!workflow.connections[edge.source]) {
        workflow.connections[edge.source] = {}
      }
      if (!workflow.connections[edge.source][edge.sourceHandle || 'main']) {
        workflow.connections[edge.source][edge.sourceHandle || 'main'] = []
      }
      workflow.connections[edge.source][edge.sourceHandle || 'main'].push({
        node: edge.target,
        type: 'main',
        index: 0
      })
    })

    return JSON.stringify(workflow, null, 2)
  }

  const generateN8NCode = () => {
    const code = `// Código N8N generado desde Lucidbot
const { NodeOperationError } = require('n8n-workflow');

class WhatsAppFlowHandler {
  constructor() {
    this.nodes = ${JSON.stringify(nodes, null, 2)};
    this.edges = ${JSON.stringify(edges, null, 2)};
  }

  async processMessage(message, userData) {
    const currentNode = this.findNodeByType('start');
    return await this.executeFlow(currentNode, message, userData);
  }

  async executeFlow(node, message, userData) {
    switch (node.type) {
      case 'message':
        return this.sendMessage(node.data.content, userData);
      
      case 'whatsapp':
        return this.sendWhatsAppMessage(node.data, userData);
      
      case 'bot':
        return this.processBotLogic(node.data, message, userData);
      
      case 'database':
        return this.queryDatabase(node.data, userData);
      
      case 'code':
        return this.executeCustomCode(node.data, message, userData);
      
      default:
        throw new NodeOperationError(this, 'Tipo de nodo no soportado: ' + node.type);
    }
  }

  async sendWhatsAppMessage(nodeData, userData) {
    const { content, buttons } = nodeData;
    
    const message = {
      messaging_product: 'whatsapp',
      to: userData.phoneNumber,
      type: 'interactive',
      interactive: {
        type: 'button',
        body: {
          text: content
        },
        action: {
          buttons: buttons.map(btn => ({
            type: 'reply',
            reply: {
              id: btn.id,
              title: btn.text
            }
          }))
        }
      }
    };

    // Aquí implementarías la llamada a la API de WhatsApp
    return await this.callWhatsAppAPI(message);
  }

  async callWhatsAppAPI(message) {
    // Implementación de la llamada a WhatsApp Business API
    const response = await fetch(\`https://graph.facebook.com/v17.0/\${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages\`, {
      method: 'POST',
      headers: {
        'Authorization': \`Bearer \${process.env.WHATSAPP_ACCESS_TOKEN}\`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(message)
    });

    if (!response.ok) {
      throw new NodeOperationError(this, 'Error al enviar mensaje de WhatsApp: ' + response.statusText);
    }

    return await response.json();
  }

  findNodeByType(type) {
    return this.nodes.find(node => node.type === type);
  }

  findNextNodes(nodeId) {
    return this.edges
      .filter(edge => edge.source === nodeId)
      .map(edge => this.nodes.find(node => node.id === edge.target));
  }
}

module.exports = { WhatsAppFlowHandler };`

    return code
  }

  const getN8NNodeType = (nodeType) => {
    const typeMap = {
      'start': 'n8n-nodes-base.start',
      'message': 'n8n-nodes-base.set',
      'whatsapp': 'n8n-nodes-base.httpRequest',
      'bot': 'n8n-nodes-base.function',
      'database': 'n8n-nodes-base.mysql',
      'code': 'n8n-nodes-base.code'
    }
    return typeMap[nodeType] || 'n8n-nodes-base.noOp'
  }

  const generateWhatsAppInteractiveMessage = (nodeData) => {
    const { content, buttons } = nodeData
    return {
      type: 'button',
      body: {
        text: content
      },
      action: {
        buttons: buttons.map(btn => ({
          type: 'reply',
          reply: {
            id: btn.id,
            title: btn.text
          }
        }))
      }
    }
  }

  const generateBotLogic = (nodeData) => {
    return `
// Lógica del bot para: ${nodeData.label}
const message = $input.first().json.message;
const userData = $input.first().json.userData;

// Aquí puedes implementar la lógica específica del bot
if (message.includes('hola')) {
  return { response: '¡Hola! ¿En qué puedo ayudarte?' };
} else if (message.includes('ayuda')) {
  return { response: 'Estoy aquí para ayudarte. ¿Qué necesitas?' };
} else {
  return { response: 'No entiendo tu mensaje. ¿Puedes ser más específico?' };
}
`
  }

  const handleExport = () => {
    let code = ''
    if (exportFormat === 'n8n-workflow') {
      code = generateN8NWorkflow()
    } else if (exportFormat === 'n8n-code') {
      code = generateN8NCode()
    }
    setGeneratedCode(code)
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedCode)
    alert('Código copiado al portapapeles!')
  }

  const downloadCode = () => {
    const blob = new Blob([generatedCode], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `lucidbot-export-${Date.now()}.${exportFormat === 'n8n-workflow' ? 'json' : 'js'}`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ 
        padding: '16px', 
        borderBottom: '1px solid #e2e8f0',
        backgroundColor: '#f8fafc'
      }}>
        <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px' }}>
          Exportador N8N
        </h3>
        
        <div style={{ marginBottom: '12px' }}>
          <label className="label">Formato de Exportación</label>
          <select
            className="input"
            value={exportFormat}
            onChange={(e) => setExportFormat(e.target.value)}
          >
            <option value="n8n-workflow">Flujo N8N (JSON)</option>
            <option value="n8n-code">Código N8N (JavaScript)</option>
          </select>
        </div>

        <button
          className="btn"
          onClick={handleExport}
          style={{ width: '100%', marginBottom: '8px' }}
        >
          <Code size={16} style={{ marginRight: '8px' }} />
          Generar Código
        </button>

        {generatedCode && (
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              className="btn btn-secondary"
              onClick={copyToClipboard}
              style={{ flex: 1 }}
            >
              <Copy size={16} style={{ marginRight: '8px' }} />
              Copiar
            </button>
            <button
              className="btn btn-success"
              onClick={downloadCode}
              style={{ flex: 1 }}
            >
              <Download size={16} style={{ marginRight: '8px' }} />
              Descargar
            </button>
          </div>
        )}
      </div>

      {generatedCode && (
        <div style={{ flex: 1, padding: '16px', overflow: 'auto' }}>
          <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '8px' }}>
            Código Generado:
          </h4>
          <pre className="code-block">
            {generatedCode}
          </pre>
        </div>
      )}
    </div>
  )
}

export default N8NExporter