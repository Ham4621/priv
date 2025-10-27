import axios from 'axios';
import { Flow, FlowNode, Button } from '../types/flow';

/**
 * Integración con WhatsApp Business API para N8N
 */
export class WhatsAppIntegration {
  private accessToken: string;
  private phoneNumberId: string;
  private webhookVerifyToken: string;
  private baseUrl: string;

  constructor(accessToken: string, phoneNumberId: string, webhookVerifyToken: string) {
    this.accessToken = accessToken;
    this.phoneNumberId = phoneNumberId;
    this.webhookVerifyToken = webhookVerifyToken;
    this.baseUrl = `https://graph.facebook.com/v18.0/${phoneNumberId}`;
  }

  /**
   * Verifica el webhook de WhatsApp (para configuración inicial)
   */
  verifyWebhook(mode: string, token: string, challenge: string): string | null {
    if (mode === 'subscribe' && token === this.webhookVerifyToken) {
      console.log('Webhook verificado exitosamente');
      return challenge;
    }
    console.log('Error en verificación de webhook');
    return null;
  }

  /**
   * Procesa mensajes entrantes de WhatsApp
   */
  processIncomingMessage(webhookData: any): {
    userPhone: string;
    messageText?: string;
    buttonPayload?: string;
    messageType: string;
  } | null {
    try {
      const entry = webhookData.entry?.[0];
      const changes = entry?.changes?.[0];
      const value = changes?.value;
      const messages = value?.messages?.[0];

      if (!messages) {
        return null;
      }

      const userPhone = messages.from;
      let messageText: string | undefined;
      let buttonPayload: string | undefined;
      let messageType = 'text';

      // Mensaje de texto
      if (messages.text) {
        messageText = messages.text.body;
        messageType = 'text';
      }
      
      // Respuesta de botón interactivo
      else if (messages.interactive?.button_reply) {
        buttonPayload = messages.interactive.button_reply.id;
        messageType = 'button';
      }
      
      // Respuesta de lista
      else if (messages.interactive?.list_reply) {
        buttonPayload = messages.interactive.list_reply.id;
        messageType = 'list';
      }

      return {
        userPhone,
        messageText,
        buttonPayload,
        messageType
      };
    } catch (error) {
      console.error('Error procesando mensaje entrante:', error);
      return null;
    }
  }

  /**
   * Envía un mensaje de texto simple
   */
  async sendTextMessage(to: string, text: string): Promise<boolean> {
    try {
      const response = await axios.post(
        `${this.baseUrl}/messages`,
        {
          messaging_product: 'whatsapp',
          to: to,
          type: 'text',
          text: {
            body: text
          }
        },
        {
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json'
          }
        }
      );

      console.log('Mensaje enviado exitosamente:', response.data);
      return true;
    } catch (error) {
      console.error('Error enviando mensaje:', error);
      return false;
    }
  }

  /**
   * Envía un mensaje con botones interactivos
   */
  async sendButtonMessage(to: string, text: string, buttons: Button[]): Promise<boolean> {
    try {
      // WhatsApp permite máximo 3 botones
      const whatsappButtons = buttons.slice(0, 3).map(button => ({
        type: 'reply',
        reply: {
          id: button.id || button.value,
          title: button.text.substring(0, 20) // Límite de 20 caracteres
        }
      }));

      const response = await axios.post(
        `${this.baseUrl}/messages`,
        {
          messaging_product: 'whatsapp',
          to: to,
          type: 'interactive',
          interactive: {
            type: 'button',
            body: {
              text: text
            },
            action: {
              buttons: whatsappButtons
            }
          }
        },
        {
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json'
          }
        }
      );

      console.log('Mensaje con botones enviado exitosamente:', response.data);
      return true;
    } catch (error) {
      console.error('Error enviando mensaje con botones:', error);
      return false;
    }
  }

  /**
   * Envía un mensaje con lista de opciones (para más de 3 opciones)
   */
  async sendListMessage(to: string, text: string, buttons: Button[]): Promise<boolean> {
    try {
      const sections = [{
        title: 'Opciones disponibles',
        rows: buttons.map(button => ({
          id: button.id || button.value,
          title: button.text.substring(0, 24), // Límite de 24 caracteres para listas
          description: button.text.length > 24 ? button.text.substring(24, 72) : undefined
        }))
      }];

      const response = await axios.post(
        `${this.baseUrl}/messages`,
        {
          messaging_product: 'whatsapp',
          to: to,
          type: 'interactive',
          interactive: {
            type: 'list',
            body: {
              text: text
            },
            action: {
              button: 'Ver opciones',
              sections: sections
            }
          }
        },
        {
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json'
          }
        }
      );

      console.log('Mensaje con lista enviado exitosamente:', response.data);
      return true;
    } catch (error) {
      console.error('Error enviando mensaje con lista:', error);
      return false;
    }
  }

  /**
   * Procesa un nodo del flujo y envía la respuesta apropiada
   */
  async processFlowNode(to: string, node: FlowNode): Promise<boolean> {
    try {
      switch (node.type) {
        case 'message':
          return await this.sendTextMessage(to, node.content || '');

        case 'question':
          if (!node.buttons || node.buttons.length === 0) {
            return await this.sendTextMessage(to, node.content || '');
          }
          
          // Si hay más de 3 botones, usar lista
          if (node.buttons.length > 3) {
            return await this.sendListMessage(to, node.content || '', node.buttons);
          } else {
            return await this.sendButtonMessage(to, node.content || '', node.buttons);
          }

        case 'action':
          // Para acciones, enviar mensaje informativo
          return await this.sendTextMessage(to, node.content || 'Procesando...');

        default:
          console.log(`Tipo de nodo no soportado: ${node.type}`);
          return false;
      }
    } catch (error) {
      console.error('Error procesando nodo del flujo:', error);
      return false;
    }
  }

  /**
   * Genera el código N8N para el webhook de WhatsApp
   */
  generateN8NWebhookCode(): string {
    return `
// Código para nodo N8N - Webhook de WhatsApp
const webhookData = $input.all()[0].json;

// Verificación del webhook (solo para configuración inicial)
if ($request.method === 'GET') {
  const mode = $request.query['hub.mode'];
  const token = $request.query['hub.verify_token'];
  const challenge = $request.query['hub.challenge'];
  
  if (mode === 'subscribe' && token === '${this.webhookVerifyToken}') {
    return [{
      json: { challenge: challenge },
      binary: {}
    }];
  } else {
    throw new Error('Verificación de webhook fallida');
  }
}

// Procesar mensaje entrante
const entry = webhookData.entry?.[0];
const changes = entry?.changes?.[0];
const value = changes?.value;
const messages = value?.messages?.[0];

if (!messages) {
  return [{
    json: { message: 'No hay mensajes para procesar' }
  }];
}

const userPhone = messages.from;
let messageText;
let buttonPayload;
let messageType = 'text';

// Determinar tipo de mensaje
if (messages.text) {
  messageText = messages.text.body;
  messageType = 'text';
} else if (messages.interactive?.button_reply) {
  buttonPayload = messages.interactive.button_reply.id;
  messageType = 'button';
} else if (messages.interactive?.list_reply) {
  buttonPayload = messages.interactive.list_reply.id;
  messageType = 'list';
}

return [{
  json: {
    userPhone,
    messageText,
    buttonPayload,
    messageType,
    timestamp: new Date().toISOString(),
    originalWebhook: webhookData
  }
}];
`;
  }

  /**
   * Genera el código N8N para enviar respuestas de WhatsApp
   */
  generateN8NResponseCode(): string {
    return `
// Código para nodo N8N - Envío de respuestas WhatsApp
const inputData = $input.all()[0].json;
const { userPhone, responseType, content, buttons } = inputData;

let messagePayload = {
  messaging_product: "whatsapp",
  to: userPhone
};

switch (responseType) {
  case 'text':
    messagePayload.type = "text";
    messagePayload.text = {
      body: content
    };
    break;
    
  case 'buttons':
    if (buttons && buttons.length > 0) {
      if (buttons.length <= 3) {
        // Usar botones interactivos
        messagePayload.type = "interactive";
        messagePayload.interactive = {
          type: "button",
          body: {
            text: content
          },
          action: {
            buttons: buttons.slice(0, 3).map(btn => ({
              type: "reply",
              reply: {
                id: btn.id || btn.value,
                title: btn.text.substring(0, 20)
              }
            }))
          }
        };
      } else {
        // Usar lista para más de 3 opciones
        messagePayload.type = "interactive";
        messagePayload.interactive = {
          type: "list",
          body: {
            text: content
          },
          action: {
            button: "Ver opciones",
            sections: [{
              title: "Opciones disponibles",
              rows: buttons.map(btn => ({
                id: btn.id || btn.value,
                title: btn.text.substring(0, 24),
                description: btn.text.length > 24 ? btn.text.substring(24, 72) : undefined
              }))
            }]
          }
        };
      }
    } else {
      // Fallback a texto simple
      messagePayload.type = "text";
      messagePayload.text = {
        body: content
      };
    }
    break;
    
  default:
    messagePayload.type = "text";
    messagePayload.text = {
      body: content || "Mensaje no disponible"
    };
}

return [{
  json: messagePayload
}];
`;
  }
}

/**
 * Configuración de ejemplo para N8N
 */
export const whatsappN8NConfig = {
  webhookUrl: 'https://tu-n8n-instance.com/webhook/whatsapp',
  credentials: {
    accessToken: 'TU_WHATSAPP_ACCESS_TOKEN',
    phoneNumberId: 'TU_PHONE_NUMBER_ID',
    webhookVerifyToken: 'TU_WEBHOOK_VERIFY_TOKEN'
  },
  environment: {
    WHATSAPP_ACCESS_TOKEN: 'TU_ACCESS_TOKEN',
    WHATSAPP_PHONE_ID: 'TU_PHONE_NUMBER_ID',
    WEBHOOK_VERIFY_TOKEN: 'TU_VERIFY_TOKEN'
  }
};

// Función de utilidad para configurar WhatsApp en N8N
export function generateWhatsAppN8NSetup(): string {
  return `
# Configuración de WhatsApp Business API en N8N

## 1. Variables de Entorno
Configura estas variables en tu instancia de N8N:

\`\`\`
WHATSAPP_ACCESS_TOKEN=tu_access_token_aqui
WHATSAPP_PHONE_ID=tu_phone_number_id_aqui
WEBHOOK_VERIFY_TOKEN=tu_verify_token_aqui
\`\`\`

## 2. Credenciales en N8N
Crea las siguientes credenciales:

### WhatsApp Business API Token
- Tipo: HTTP Header Auth
- Nombre: whatsapp-token
- Header Name: Authorization
- Header Value: Bearer {{$env.WHATSAPP_ACCESS_TOKEN}}

## 3. Configuración del Webhook
URL del webhook: https://tu-n8n-instance.com/webhook/whatsapp
Token de verificación: {{$env.WEBHOOK_VERIFY_TOKEN}}

## 4. Nodos Necesarios
1. Webhook Trigger (para recibir mensajes)
2. Code Node (para procesar flujo)
3. HTTP Request (para enviar respuestas)
4. Condition Nodes (para lógica condicional)

## 5. Estructura del Workflow
Webhook → Processor → Response → WhatsApp API
`;
}