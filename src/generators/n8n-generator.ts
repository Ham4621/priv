import { Flow, FlowNode, N8NWorkflow, N8NNode } from '../types/flow';
import { v4 as uuidv4 } from 'uuid';

/**
 * Generador de nodos N8N para flujos conversacionales con WhatsApp
 */
export class N8NGenerator {
  
  /**
   * Convierte un flujo de Lucidbot a un workflow de N8N
   */
  generateN8NWorkflow(flow: Flow): N8NWorkflow {
    const nodes: N8NNode[] = [];
    const connections: Record<string, any> = {};

    // Nodo de inicio (webhook trigger para WhatsApp)
    const triggerNode: N8NNode = {
      id: uuidv4(),
      name: 'WhatsApp Webhook',
      type: 'n8n-nodes-base.webhook',
      typeVersion: 1,
      position: [100, 100],
      parameters: {
        httpMethod: 'POST',
        path: 'whatsapp-webhook',
        responseMode: 'responseNode',
        options: {}
      }
    };
    nodes.push(triggerNode);

    // Nodo de procesamiento inicial
    const initNode = this.createInitProcessorNode(flow);
    nodes.push(initNode);

    // Conectar trigger con procesador inicial
    connections[triggerNode.name] = {
      main: [[{ node: initNode.name, type: 'main', index: 0 }]]
    };

    // Generar nodos para cada nodo del flujo
    flow.nodes.forEach((flowNode, index) => {
      const n8nNodes = this.convertFlowNodeToN8N(flowNode, index);
      nodes.push(...n8nNodes);
    });

    // Nodo final de respuesta
    const responseNode = this.createResponseNode();
    nodes.push(responseNode);

    return {
      name: `WhatsApp Bot - ${flow.name}`,
      nodes,
      connections,
      settings: {
        executionOrder: 'v1'
      }
    };
  }

  /**
   * Crea el nodo procesador inicial que maneja la lógica del flujo
   */
  private createInitProcessorNode(flow: Flow): N8NNode {
    const code = `
// Procesador de flujo conversacional para WhatsApp
const flowData = ${JSON.stringify(flow, null, 2)};

// Obtener datos del webhook de WhatsApp
const webhookData = $input.all()[0].json;
const userMessage = webhookData.entry?.[0]?.changes?.[0]?.value?.messages?.[0];
const userPhone = userMessage?.from;
const messageText = userMessage?.text?.body;
const buttonPayload = userMessage?.interactive?.button_reply?.id;

// Estado de la conversación (en producción usar base de datos)
let conversationState = {
  currentNode: '${flow.startNode}',
  userPhone: userPhone,
  variables: {},
  history: []
};

// Función para encontrar nodo por ID
function findNode(nodeId) {
  return flowData.nodes.find(node => node.id === nodeId);
}

// Función para procesar nodo actual
function processCurrentNode() {
  const currentNode = findNode(conversationState.currentNode);
  if (!currentNode) {
    return {
      error: 'Nodo no encontrado',
      nodeId: conversationState.currentNode
    };
  }

  let response = {
    nodeType: currentNode.type,
    nodeId: currentNode.id,
    content: currentNode.content,
    buttons: currentNode.buttons || [],
    nextNode: currentNode.nextNode,
    webhookUrl: currentNode.webhookUrl
  };

  // Procesar respuesta del usuario si existe
  if (buttonPayload || messageText) {
    const userInput = buttonPayload || messageText;
    
    // Buscar botón correspondiente
    if (currentNode.buttons) {
      const selectedButton = currentNode.buttons.find(btn => 
        btn.value === userInput || btn.id === buttonPayload
      );
      
      if (selectedButton && selectedButton.nextNode) {
        conversationState.currentNode = selectedButton.nextNode;
        conversationState.history.push({
          nodeId: currentNode.id,
          userInput: userInput,
          timestamp: new Date().toISOString()
        });
        
        // Procesar siguiente nodo
        return processCurrentNode();
      }
    }
    
    // Si hay nextNode directo
    if (currentNode.nextNode) {
      conversationState.currentNode = currentNode.nextNode;
      return processCurrentNode();
    }
  }

  return response;
}

// Procesar flujo
const result = processCurrentNode();

// Preparar respuesta para WhatsApp
let whatsappResponse = {
  messaging_product: "whatsapp",
  to: userPhone,
  type: "text",
  text: {
    body: result.content || "Mensaje no disponible"
  }
};

// Si hay botones, cambiar a tipo interactivo
if (result.buttons && result.buttons.length > 0) {
  whatsappResponse = {
    messaging_product: "whatsapp",
    to: userPhone,
    type: "interactive",
    interactive: {
      type: "button",
      body: {
        text: result.content || "Selecciona una opción:"
      },
      action: {
        buttons: result.buttons.slice(0, 3).map((btn, index) => ({
          type: "reply",
          reply: {
            id: btn.id || btn.value,
            title: btn.text.substring(0, 20) // WhatsApp limita a 20 caracteres
          }
        }))
      }
    }
  };
}

// Retornar datos para el siguiente nodo
return [{
  json: {
    whatsappResponse,
    conversationState,
    flowResult: result,
    originalWebhook: webhookData
  }
}];
`;

    return {
      id: uuidv4(),
      name: 'Flow Processor',
      type: 'n8n-nodes-base.code',
      typeVersion: 2,
      position: [300, 100],
      parameters: {
        mode: 'runOnceForAllItems',
        jsCode: code
      }
    };
  }

  /**
   * Convierte un nodo del flujo a nodos N8N
   */
  private convertFlowNodeToN8N(flowNode: FlowNode, index: number): N8NNode[] {
    const nodes: N8NNode[] = [];
    const baseY = 200 + (index * 150);

    switch (flowNode.type) {
      case 'webhook':
        nodes.push(this.createWebhookNode(flowNode, [500, baseY]));
        break;
      
      case 'condition':
        nodes.push(this.createConditionNode(flowNode, [500, baseY]));
        break;
      
      case 'action':
        nodes.push(this.createActionNode(flowNode, [500, baseY]));
        break;
    }

    return nodes;
  }

  /**
   * Crea un nodo webhook para N8N
   */
  private createWebhookNode(flowNode: FlowNode, position: [number, number]): N8NNode {
    const code = `
// Webhook call para ${flowNode.title}
const webhookUrl = '${flowNode.webhookUrl}';
const flowData = $input.all()[0].json;

// Preparar datos para enviar al webhook
const webhookPayload = {
  userPhone: flowData.conversationState.userPhone,
  currentNode: '${flowNode.id}',
  userVariables: flowData.conversationState.variables,
  timestamp: new Date().toISOString()
};

// En N8N, esto se conectaría a un nodo HTTP Request
return [{
  json: {
    ...flowData,
    webhookPayload,
    webhookUrl
  }
}];
`;

    return {
      id: uuidv4(),
      name: `Webhook - ${flowNode.title}`,
      type: 'n8n-nodes-base.code',
      typeVersion: 2,
      position,
      parameters: {
        mode: 'runOnceForAllItems',
        jsCode: code
      }
    };
  }

  /**
   * Crea un nodo de condición para N8N
   */
  private createConditionNode(flowNode: FlowNode, position: [number, number]): N8NNode {
    return {
      id: uuidv4(),
      name: `Condition - ${flowNode.title}`,
      type: 'n8n-nodes-base.if',
      typeVersion: 1,
      position,
      parameters: {
        conditions: {
          string: [
            {
              value1: '={{$json.conversationState.variables.userInput}}',
              operation: 'contains',
              value2: 'condition_value'
            }
          ]
        }
      }
    };
  }

  /**
   * Crea un nodo de acción para N8N
   */
  private createActionNode(flowNode: FlowNode, position: [number, number]): N8NNode {
    const code = `
// Acción: ${flowNode.title}
const flowData = $input.all()[0].json;

// Ejecutar acción específica
console.log('Ejecutando acción: ${flowNode.title}');

// Aquí puedes agregar lógica específica para la acción
// Por ejemplo: actualizar base de datos, enviar email, etc.

return [{
  json: {
    ...flowData,
    actionExecuted: '${flowNode.id}',
    actionTitle: '${flowNode.title}',
    executedAt: new Date().toISOString()
  }
}];
`;

    return {
      id: uuidv4(),
      name: `Action - ${flowNode.title}`,
      type: 'n8n-nodes-base.code',
      typeVersion: 2,
      position,
      parameters: {
        mode: 'runOnceForAllItems',
        jsCode: code
      }
    };
  }

  /**
   * Crea el nodo de respuesta final para WhatsApp
   */
  private createResponseNode(): N8NNode {
    return {
      id: uuidv4(),
      name: 'Send WhatsApp Response',
      type: 'n8n-nodes-base.httpRequest',
      typeVersion: 4.1,
      position: [700, 100],
      parameters: {
        method: 'POST',
        url: 'https://graph.facebook.com/v18.0/{{$env.WHATSAPP_PHONE_ID}}/messages',
        authentication: 'genericCredentialType',
        genericAuthType: 'httpHeaderAuth',
        sendBody: true,
        bodyContentType: 'json',
        jsonBody: '={{$json.whatsappResponse}}',
        options: {}
      },
      credentials: {
        httpHeaderAuth: {
          id: 'whatsapp-token',
          name: 'WhatsApp Business API Token'
        }
      }
    };
  }

  /**
   * Genera el archivo JSON del workflow N8N
   */
  generateN8NFile(flow: Flow): string {
    const workflow = this.generateN8NWorkflow(flow);
    return JSON.stringify(workflow, null, 2);
  }

  /**
   * Genera código de nodo personalizado para casos complejos
   */
  generateCustomNodeCode(flow: Flow): string {
    return `
/**
 * Nodo personalizado N8N para flujo: ${flow.name}
 * Generado automáticamente desde Lucidbot
 */

class WhatsAppFlowNode {
  constructor() {
    this.description = {
      displayName: '${flow.name}',
      name: 'whatsappFlow${flow.id}',
      group: ['transform'],
      version: 1,
      description: '${flow.description}',
      defaults: {
        name: '${flow.name}',
        color: '#25D366',
      },
      inputs: ['main'],
      outputs: ['main'],
      properties: [
        {
          displayName: 'Flow Configuration',
          name: 'flowConfig',
          type: 'json',
          default: ${JSON.stringify(flow, null, 8)},
          description: 'Configuración del flujo conversacional'
        }
      ]
    };
  }

  async execute(items) {
    const returnData = [];
    
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const flowConfig = this.getNodeParameter('flowConfig', i);
      
      // Procesar mensaje de WhatsApp
      const result = await this.processWhatsAppMessage(item.json, flowConfig);
      
      returnData.push({
        json: result
      });
    }
    
    return [returnData];
  }

  async processWhatsAppMessage(webhookData, flowConfig) {
    // Implementar lógica del flujo aquí
    // Esta función procesaría el mensaje según la configuración del flujo
    
    return {
      processed: true,
      response: 'Mensaje procesado',
      timestamp: new Date().toISOString()
    };
  }
}

module.exports = WhatsAppFlowNode;
`;
  }
}

// Función de utilidad para generar desde línea de comandos
export async function generateN8NFromFlow(flowPath: string, outputPath: string): Promise<void> {
  const fs = require('fs').promises;
  
  try {
    console.log('Leyendo flujo desde:', flowPath);
    const flowData = JSON.parse(await fs.readFile(flowPath, 'utf8'));
    const flow = flowData.flows[0]; // Tomar el primer flujo
    
    const generator = new N8NGenerator();
    const n8nWorkflow = generator.generateN8NFile(flow);
    
    console.log('Generando workflow N8N...');
    await fs.writeFile(outputPath, n8nWorkflow);
    
    console.log('✅ Workflow N8N generado exitosamente en:', outputPath);
  } catch (error) {
    console.error('❌ Error al generar workflow N8N:', error);
  }
}

// Script para ejecutar desde línea de comandos
if (require.main === module) {
  const flowPath = process.argv[2] || './exports/lucidbot_flow_default.json';
  const outputPath = process.argv[3] || './n8n-workflows/whatsapp_flow.json';
  
  generateN8NFromFlow(flowPath, outputPath);
}