#!/usr/bin/env node

/**
 * Script de configuración automática para N8N con WhatsApp
 * Genera los archivos de configuración necesarios
 */

const fs = require('fs').promises;
const path = require('path');

async function createN8NSetup() {
  console.log('🔧 Configurando N8N para WhatsApp...\n');

  // Crear directorio de configuración
  const configDir = path.join(process.cwd(), 'n8n-config');
  await fs.mkdir(configDir, { recursive: true });

  // 1. Archivo de variables de entorno
  const envContent = `# Variables de entorno para N8N + WhatsApp
# Copia estas variables a tu instancia de N8N

WHATSAPP_ACCESS_TOKEN=tu_access_token_aqui
WHATSAPP_PHONE_ID=tu_phone_number_id_aqui
WEBHOOK_VERIFY_TOKEN=tu_verify_token_personalizado

# URLs de la API de WhatsApp
WHATSAPP_API_URL=https://graph.facebook.com/v18.0
WEBHOOK_URL=https://tu-n8n-instance.com/webhook/whatsapp

# Configuración adicional
NODE_ENV=production
N8N_BASIC_AUTH_ACTIVE=true
N8N_BASIC_AUTH_USER=admin
N8N_BASIC_AUTH_PASSWORD=tu_password_seguro
`;

  await fs.writeFile(path.join(configDir, '.env.example'), envContent);
  console.log('✅ Archivo .env.example creado');

  // 2. Workflow base de WhatsApp
  const baseWorkflow = {
    name: "WhatsApp Bot Base",
    nodes: [
      {
        parameters: {
          httpMethod: "POST",
          path: "whatsapp",
          responseMode: "responseNode",
          options: {}
        },
        id: "webhook-whatsapp",
        name: "WhatsApp Webhook",
        type: "n8n-nodes-base.webhook",
        typeVersion: 1,
        position: [240, 300]
      },
      {
        parameters: {
          mode: "runOnceForAllItems",
          jsCode: `
// Procesar webhook de WhatsApp
const webhookData = $input.all()[0].json;

// Verificación del webhook (GET request)
if ($request.method === 'GET') {
  const mode = $request.query['hub.mode'];
  const token = $request.query['hub.verify_token'];
  const challenge = $request.query['hub.challenge'];
  
  if (mode === 'subscribe' && token === $env.WEBHOOK_VERIFY_TOKEN) {
    return [{ json: { challenge } }];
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
  return [{ json: { message: 'No hay mensajes para procesar' } }];
}

const userPhone = messages.from;
let messageText = '';
let buttonPayload = '';
let messageType = 'text';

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
`
        },
        id: "process-message",
        name: "Process Message",
        type: "n8n-nodes-base.code",
        typeVersion: 2,
        position: [460, 300]
      },
      {
        parameters: {
          mode: "runOnceForAllItems",
          jsCode: `
// Generar respuesta simple
const inputData = $input.all()[0].json;
const { userPhone, messageText, buttonPayload } = inputData;

let response = {
  messaging_product: "whatsapp",
  to: userPhone,
  type: "text",
  text: {
    body: "¡Hola! Gracias por contactarnos. Este es un mensaje automático."
  }
};

// Respuesta con botones de ejemplo
if (messageText?.toLowerCase().includes('menu')) {
  response = {
    messaging_product: "whatsapp",
    to: userPhone,
    type: "interactive",
    interactive: {
      type: "button",
      body: {
        text: "¿En qué puedo ayudarte?"
      },
      action: {
        buttons: [
          {
            type: "reply",
            reply: {
              id: "info",
              title: "Información"
            }
          },
          {
            type: "reply",
            reply: {
              id: "support",
              title: "Soporte"
            }
          },
          {
            type: "reply",
            reply: {
              id: "contact",
              title: "Contacto"
            }
          }
        ]
      }
    }
  };
}

return [{ json: response }];
`
        },
        id: "generate-response",
        name: "Generate Response",
        type: "n8n-nodes-base.code",
        typeVersion: 2,
        position: [680, 300]
      },
      {
        parameters: {
          method: "POST",
          url: "=https://graph.facebook.com/v18.0/{{$env.WHATSAPP_PHONE_ID}}/messages",
          authentication: "genericCredentialType",
          genericAuthType: "httpHeaderAuth",
          sendBody: true,
          bodyContentType: "json",
          jsonBody: "={{$json}}",
          options: {}
        },
        id: "send-whatsapp",
        name: "Send WhatsApp",
        type: "n8n-nodes-base.httpRequest",
        typeVersion: 4.1,
        position: [900, 300],
        credentials: {
          httpHeaderAuth: {
            id: "whatsapp-credentials",
            name: "WhatsApp API"
          }
        }
      },
      {
        parameters: {
          respondWith: "text",
          responseBody: "OK"
        },
        id: "respond-webhook",
        name: "Respond to Webhook",
        type: "n8n-nodes-base.respondToWebhook",
        typeVersion: 1,
        position: [1120, 300]
      }
    ],
    connections: {
      "WhatsApp Webhook": {
        main: [[{ node: "Process Message", type: "main", index: 0 }]]
      },
      "Process Message": {
        main: [[{ node: "Generate Response", type: "main", index: 0 }]]
      },
      "Generate Response": {
        main: [[{ node: "Send WhatsApp", type: "main", index: 0 }]]
      },
      "Send WhatsApp": {
        main: [[{ node: "Respond to Webhook", type: "main", index: 0 }]]
      }
    },
    settings: {
      executionOrder: "v1"
    }
  };

  await fs.writeFile(
    path.join(configDir, 'whatsapp-base-workflow.json'), 
    JSON.stringify(baseWorkflow, null, 2)
  );
  console.log('✅ Workflow base de WhatsApp creado');

  // 3. Guía de configuración paso a paso
  const setupGuide = `# 🚀 Guía de Configuración N8N + WhatsApp

## Paso 1: Configurar Variables de Entorno

1. En tu instancia de N8N, ve a Settings > Environment Variables
2. Agrega las siguientes variables:

\`\`\`
WHATSAPP_ACCESS_TOKEN=tu_access_token
WHATSAPP_PHONE_ID=tu_phone_number_id  
WEBHOOK_VERIFY_TOKEN=tu_verify_token
\`\`\`

## Paso 2: Crear Credenciales

1. Ve a Credentials en N8N
2. Crea una nueva credencial "HTTP Header Auth"
3. Configura:
   - Name: WhatsApp API
   - Header Name: Authorization
   - Header Value: Bearer {{$env.WHATSAPP_ACCESS_TOKEN}}

## Paso 3: Configurar Webhook en WhatsApp

1. Ve a Facebook Developers > WhatsApp > Configuration
2. Configura el webhook:
   - URL: https://tu-n8n-instance.com/webhook/whatsapp
   - Verify Token: el mismo que configuraste en WEBHOOK_VERIFY_TOKEN
3. Suscríbete a los eventos: messages

## Paso 4: Importar Workflow

1. En N8N, ve a Workflows
2. Haz clic en "Import from File"
3. Selecciona el archivo whatsapp-base-workflow.json
4. Asigna las credenciales creadas en el paso 2
5. Activa el workflow

## Paso 5: Probar

1. Envía un mensaje a tu número de WhatsApp Business
2. Deberías recibir una respuesta automática
3. Envía "menu" para probar los botones interactivos

## 🔧 Personalización

Para personalizar el flujo:
1. Modifica el nodo "Generate Response"
2. Agrega más nodos para lógica compleja
3. Conecta con bases de datos o APIs externas
4. Usa los flujos exportados desde esta aplicación

## 🆘 Solución de Problemas

- **Webhook no verifica**: Revisa que el WEBHOOK_VERIFY_TOKEN coincida
- **No llegan mensajes**: Verifica la URL del webhook y que sea HTTPS
- **Error de autenticación**: Revisa el WHATSAPP_ACCESS_TOKEN
- **Botones no funcionan**: Verifica el formato JSON de los botones

¡Listo! Tu bot de WhatsApp está configurado y funcionando.
`;

  await fs.writeFile(path.join(configDir, 'SETUP_GUIDE.md'), setupGuide);
  console.log('✅ Guía de configuración creada');

  // 4. Script de validación
  const validationScript = `#!/usr/bin/env node

/**
 * Script para validar la configuración de WhatsApp + N8N
 */

const https = require('https');

async function validateSetup() {
  console.log('🔍 Validando configuración...');
  
  const requiredEnvVars = [
    'WHATSAPP_ACCESS_TOKEN',
    'WHATSAPP_PHONE_ID', 
    'WEBHOOK_VERIFY_TOKEN'
  ];
  
  // Validar variables de entorno
  const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);
  
  if (missingVars.length > 0) {
    console.error('❌ Variables de entorno faltantes:', missingVars.join(', '));
    return false;
  }
  
  console.log('✅ Variables de entorno configuradas');
  
  // Validar token de WhatsApp
  try {
    const response = await fetch(\`https://graph.facebook.com/v18.0/\${process.env.WHATSAPP_PHONE_ID}\`, {
      headers: {
        'Authorization': \`Bearer \${process.env.WHATSAPP_ACCESS_TOKEN}\`
      }
    });
    
    if (response.ok) {
      console.log('✅ Token de WhatsApp válido');
    } else {
      console.error('❌ Token de WhatsApp inválido');
      return false;
    }
  } catch (error) {
    console.error('❌ Error validando token:', error.message);
    return false;
  }
  
  console.log('🎉 ¡Configuración válida!');
  return true;
}

if (require.main === module) {
  validateSetup();
}

module.exports = { validateSetup };
`;

  await fs.writeFile(path.join(configDir, 'validate-setup.js'), validationScript);
  await fs.chmod(path.join(configDir, 'validate-setup.js'), '755');
  console.log('✅ Script de validación creado');

  console.log('\n🎉 ¡Configuración de N8N completada!');
  console.log('\nArchivos creados en ./n8n-config/:');
  console.log('  📄 .env.example - Variables de entorno');
  console.log('  🔗 whatsapp-base-workflow.json - Workflow base');
  console.log('  📖 SETUP_GUIDE.md - Guía paso a paso');
  console.log('  🔍 validate-setup.js - Script de validación');
  console.log('\n📚 Lee SETUP_GUIDE.md para instrucciones detalladas');
}

// Ejecutar si es llamado directamente
if (require.main === module) {
  createN8NSetup().catch(console.error);
}

module.exports = { createN8NSetup };