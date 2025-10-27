// Generador de código N8N
export class N8NGenerator {
  constructor() {
    this.nodeTypes = {
      start: 'n8n-nodes-base.start',
      message: 'n8n-nodes-base.set',
      whatsapp: 'n8n-nodes-base.httpRequest',
      bot: 'n8n-nodes-base.function',
      database: 'n8n-nodes-base.mysql',
      code: 'n8n-nodes-base.code',
      webhook: 'n8n-nodes-base.webhook'
    }
  }

  generateWorkflow(nodes, edges, metadata = {}) {
    const workflow = {
      name: metadata.name || "Flujo de WhatsApp Exportado",
      nodes: [],
      connections: {},
      active: false,
      settings: {
        executionOrder: "v1"
      },
      staticData: null,
      meta: {
        instanceId: metadata.instanceId || "n8n-instance",
        templateCredsSetupCompleted: true
      },
      pinData: {},
      versionId: "1"
    }

    // Convertir nodos
    nodes.forEach(node => {
      const n8nNode = this.convertNode(node)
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

    return workflow
  }

  convertNode(node) {
    const baseNode = {
      parameters: {},
      id: node.id,
      name: node.data.label || node.type,
      type: this.nodeTypes[node.type] || 'n8n-nodes-base.noOp',
      typeVersion: 1,
      position: [Math.round(node.position.x), Math.round(node.position.y)],
      webhookId: null,
      disabled: false,
      notes: ""
    }

    switch (node.type) {
      case 'start':
        return this.createStartNode(baseNode)
      case 'message':
        return this.createMessageNode(baseNode, node.data)
      case 'whatsapp':
        return this.createWhatsAppNode(baseNode, node.data)
      case 'bot':
        return this.createBotNode(baseNode, node.data)
      case 'database':
        return this.createDatabaseNode(baseNode, node.data)
      case 'code':
        return this.createCodeNode(baseNode, node.data)
      case 'webhook':
        return this.createWebhookNode(baseNode, node.data)
      default:
        return baseNode
    }
  }

  createStartNode(baseNode) {
    return {
      ...baseNode,
      type: 'n8n-nodes-base.start',
      parameters: {}
    }
  }

  createMessageNode(baseNode, data) {
    return {
      ...baseNode,
      type: 'n8n-nodes-base.set',
      parameters: {
        values: {
          string: [
            {
              name: 'message',
              value: data.content || ''
            }
          ]
        },
        options: {}
      }
    }
  }

  createWhatsAppNode(baseNode, data) {
    const { content, buttons } = data
    
    return {
      ...baseNode,
      type: 'n8n-nodes-base.httpRequest',
      parameters: {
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
              value: '{{$json.phone_number}}'
            },
            {
              name: 'type',
              value: 'interactive'
            },
            {
              name: 'interactive',
              value: this.generateInteractiveMessage(content, buttons)
            }
          ]
        },
        options: {}
      }
    }
  }

  createBotNode(baseNode, data) {
    return {
      ...baseNode,
      type: 'n8n-nodes-base.function',
      parameters: {
        functionCode: this.generateBotCode(data)
      }
    }
  }

  createDatabaseNode(baseNode, data) {
    return {
      ...baseNode,
      type: 'n8n-nodes-base.mysql',
      parameters: {
        operation: 'select',
        table: data.table || 'conversations',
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
    }
  }

  createCodeNode(baseNode, data) {
    return {
      ...baseNode,
      type: 'n8n-nodes-base.code',
      parameters: {
        jsCode: data.content || '// Código personalizado aquí\nreturn $input.all();'
      }
    }
  }

  createWebhookNode(baseNode, data) {
    return {
      ...baseNode,
      type: 'n8n-nodes-base.webhook',
      parameters: {
        httpMethod: 'POST',
        path: data.path || 'whatsapp-webhook',
        responseMode: 'responseNode',
        options: {}
      }
    }
  }

  generateInteractiveMessage(content, buttons) {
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

  generateBotCode(data) {
    return `
// Bot: ${data.label || 'Bot'}
const message = $input.first().json.message || '';
const userData = $input.first().json.userData || {};

// Lógica del bot
let response = '';

${data.content || `
if (message.includes('hola')) {
  response = '¡Hola! ¿En qué puedo ayudarte?';
} else if (message.includes('ayuda')) {
  response = 'Estoy aquí para ayudarte. ¿Qué necesitas?';
} else if (message.includes('productos')) {
  response = 'Aquí tienes nuestros productos disponibles.';
} else {
  response = 'No entiendo tu mensaje. ¿Puedes ser más específico?';
}
`}

return {
  json: {
    response: response,
    userData: userData,
    timestamp: new Date().toISOString()
  }
};`
  }

  generateJavaScriptClass(nodes, edges) {
    return `
// Clase generada para manejo de flujo de WhatsApp
class WhatsAppFlowHandler {
  constructor() {
    this.nodes = ${JSON.stringify(nodes, null, 2)};
    this.edges = ${JSON.stringify(edges, null, 2)};
    this.buttonHandlers = this.initializeButtonHandlers();
  }

  initializeButtonHandlers() {
    return {
      ${this.generateButtonHandlers(nodes)}
    };
  }

  async processMessage(message, userData) {
    const startNode = this.findNodeByType('start');
    if (!startNode) {
      throw new Error('No se encontró nodo de inicio');
    }

    return await this.executeFlow(startNode, message, userData);
  }

  async executeFlow(node, message, userData) {
    const results = [];

    switch (node.type) {
      case 'message':
        results.push(await this.sendMessage(node.data.content, userData));
        break;
      
      case 'whatsapp':
        results.push(await this.sendWhatsAppMessage(node.data, userData));
        break;
      
      case 'bot':
        results.push(await this.processBotLogic(node.data, message, userData));
        break;
      
      case 'database':
        results.push(await this.queryDatabase(node.data, userData));
        break;
      
      case 'code':
        results.push(await this.executeCustomCode(node.data, message, userData));
        break;
    }

    // Ejecutar nodos siguientes
    const nextNodes = this.findNextNodes(node.id);
    for (const nextNode of nextNodes) {
      const nextResults = await this.executeFlow(nextNode, message, userData);
      results.push(...nextResults);
    }

    return results;
  }

  async sendMessage(content, userData) {
    return {
      type: 'message',
      content: content,
      userData: userData
    };
  }

  async sendWhatsAppMessage(nodeData, userData) {
    const { content, buttons } = nodeData;
    
    const message = {
      messaging_product: 'whatsapp',
      to: userData.phoneNumber,
      type: 'interactive',
      interactive: {
        type: 'button',
        body: { text: content },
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

    return await this.callWhatsAppAPI(message);
  }

  async callWhatsAppAPI(message) {
    const response = await fetch(\`https://graph.facebook.com/v17.0/\${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages\`, {
      method: 'POST',
      headers: {
        'Authorization': \`Bearer \${process.env.WHATSAPP_ACCESS_TOKEN}\`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(message)
    });

    if (!response.ok) {
      throw new Error('Error al enviar mensaje de WhatsApp: ' + response.statusText);
    }

    return await response.json();
  }

  async processBotLogic(nodeData, message, userData) {
    // Implementar lógica del bot basada en nodeData.content
    return {
      type: 'bot_response',
      message: message,
      userData: userData
    };
  }

  async queryDatabase(nodeData, userData) {
    // Implementar consulta a base de datos
    return {
      type: 'database_result',
      userData: userData
    };
  }

  async executeCustomCode(nodeData, message, userData) {
    // Ejecutar código personalizado
    return {
      type: 'custom_code',
      message: message,
      userData: userData
    };
  }

  findNodeByType(type) {
    return this.nodes.find(node => node.type === type);
  }

  findNextNodes(nodeId) {
    return this.edges
      .filter(edge => edge.source === nodeId)
      .map(edge => this.nodes.find(node => node.id === edge.target));
  }

  async handleButtonClick(buttonId, userData) {
    const handler = this.buttonHandlers[buttonId];
    if (handler) {
      return await handler(userData);
    }
    throw new Error('Manejador de botón no encontrado: ' + buttonId);
  }
}

module.exports = { WhatsAppFlowHandler };`
  }

  generateButtonHandlers(nodes) {
    const whatsappNodes = nodes.filter(node => node.type === 'whatsapp');
    const handlers = [];

    whatsappNodes.forEach(node => {
      if (node.data.buttons) {
        node.data.buttons.forEach(button => {
          handlers.push(`
      '${button.id}': async (userData) => {
        // Manejador para botón: ${button.text}
        switch ('${button.action}') {
          case 'message':
            return await this.sendMessage('${button.value}', userData);
          case 'url':
            return await this.sendUrlMessage('${button.value}', userData);
          case 'phone':
            return await this.sendPhoneMessage('${button.value}', userData);
          case 'flow':
            return await this.executeFlow(this.findNodeByType('${button.value}'), '', userData);
          default:
            throw new Error('Acción no soportada: ${button.action}');
        }
      }`);
        });
      }
    });

    return handlers.join(',');
  }
}