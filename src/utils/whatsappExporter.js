/**
 * Generador de código standalone para WhatsApp Business API
 * Puede usarse fuera de N8N como script independiente
 */

export const generateWhatsAppCode = (nodes, edges) => {
  if (!nodes || nodes.length === 0) {
    return '// No hay nodos para exportar';
  }

  let code = `/**
 * Script standalone para WhatsApp Business API
 * Generado automáticamente desde el constructor de flujos
 * 
 * Configuración requerida:
 * - WHATSAPP_PHONE_ID: Tu Phone Number ID de WhatsApp Business
 * - WHATSAPP_ACCESS_TOKEN: Tu token de acceso
 */

const WHATSAPP_PHONE_ID = process.env.WHATSAPP_PHONE_ID || 'YOUR_PHONE_ID';
const WHATSAPP_ACCESS_TOKEN = process.env.WHATSAPP_ACCESS_TOKEN || 'YOUR_ACCESS_TOKEN';
const WHATSAPP_API_URL = \`https://graph.facebook.com/v18.0/\${WHATSAPP_PHONE_ID}/messages\`;

/**
 * Enviar mensaje a WhatsApp
 */
async function sendWhatsAppMessage(to, messageData) {
  try {
    const response = await fetch(WHATSAPP_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': \`Bearer \${WHATSAPP_ACCESS_TOKEN}\`
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to: to,
        ...messageData
      })
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(\`WhatsApp API Error: \${JSON.stringify(data)}\`);
    }
    
    return data;
  } catch (error) {
    console.error('Error enviando mensaje:', error);
    throw error;
  }
}

`;

  // Generar funciones para cada tipo de mensaje
  code += generateWhatsAppFunctions(nodes);
  
  // Generar el flujo principal
  code += generateWhatsAppFlow(nodes, edges);
  
  return code;
};

const generateWhatsAppFunctions = (nodes) => {
  let code = `// ========================================
// Funciones de mensajería
// ========================================

`;

  // Función para botones
  if (nodes.some(n => n.data.nodeType === 'buttons')) {
    code += `/**
 * Enviar mensaje con botones
 */
async function sendButtons(to, message, buttons) {
  const messageData = {
    type: "interactive",
    interactive: {
      type: "button",
      body: {
        text: message
      },
      action: {
        buttons: buttons.slice(0, 3).map((btn, idx) => ({
          type: "reply",
          reply: {
            id: btn.payload || \`btn_\${idx}\`,
            title: btn.text.substring(0, 20)
          }
        }))
      }
    }
  };
  
  return await sendWhatsAppMessage(to, messageData);
}

`;
  }

  // Función para listas
  if (nodes.some(n => n.data.nodeType === 'list')) {
    code += `/**
 * Enviar mensaje con lista
 */
async function sendList(to, message, listItems, headerText = "Opciones") {
  const messageData = {
    type: "interactive",
    interactive: {
      type: "list",
      header: {
        type: "text",
        text: headerText
      },
      body: {
        text: message
      },
      action: {
        button: "Ver Opciones",
        sections: [
          {
            title: "Opciones disponibles",
            rows: listItems.map((item, idx) => ({
              id: item.payload || \`item_\${idx}\`,
              title: item.title.substring(0, 24),
              description: item.description ? item.description.substring(0, 72) : ""
            }))
          }
        ]
      }
    }
  };
  
  return await sendWhatsAppMessage(to, messageData);
}

`;
  }

  // Función para texto simple
  code += `/**
 * Enviar mensaje de texto
 */
async function sendText(to, message) {
  const messageData = {
    type: "text",
    text: {
      preview_url: false,
      body: message
    }
  };
  
  return await sendWhatsAppMessage(to, messageData);
}

`;

  return code;
};

const generateWhatsAppFlow = (nodes, edges) => {
  let code = `// ========================================
// Flujo del Bot
// ========================================

/**
 * Procesar el flujo conversacional
 */
async function processFlow(userPhone, userMessage) {
  const input = userMessage.toLowerCase();
  
  try {
`;

  // Generar código para cada nodo en orden
  nodes.forEach((node, index) => {
    const data = node.data;
    const indent = '    ';
    
    code += `${indent}// Paso ${index + 1}: ${data.label}\n`;
    
    switch (data.nodeType) {
      case 'buttons':
        code += `${indent}await sendButtons(
${indent}  userPhone,
${indent}  ${JSON.stringify(data.message || 'Selecciona una opción')},
${indent}  ${JSON.stringify(data.buttons || [], null, 2).split('\n').join('\n' + indent)}
${indent});\n\n`;
        break;
      
      case 'list':
        code += `${indent}await sendList(
${indent}  userPhone,
${indent}  ${JSON.stringify(data.message || 'Selecciona una opción')},
${indent}  ${JSON.stringify(data.listItems || [], null, 2).split('\n').join('\n' + indent)}
${indent});\n\n`;
        break;
      
      case 'message':
        code += `${indent}await sendText(
${indent}  userPhone,
${indent}  ${JSON.stringify(data.message || 'Mensaje de texto')}
${indent});\n\n`;
        break;
      
      case 'condition':
        code += `${indent}if (${data.condition || 'true'}) {\n`;
        code += `${indent}  // Condición cumplida, continuar...\n`;
        code += `${indent}} else {\n`;
        code += `${indent}  // Condición no cumplida\n`;
        code += `${indent}  return;\n`;
        code += `${indent}}\n\n`;
        break;
      
      case 'delay':
        code += `${indent}await new Promise(resolve => setTimeout(resolve, ${data.delay || 1000}));\n\n`;
        break;
    }
  });

  code += `  } catch (error) {
    console.error('Error en el flujo:', error);
    throw error;
  }
}

// ========================================
// Webhook Handler (Express.js ejemplo)
// ========================================

/**
 * Handler para webhook de WhatsApp
 * Úsalo con Express.js o tu framework preferido
 */
async function handleWhatsAppWebhook(req, res) {
  try {
    const data = req.body;
    
    // Verificar que es un mensaje
    if (data.entry?.[0]?.changes?.[0]?.value?.messages?.[0]) {
      const message = data.entry[0].changes[0].value.messages[0];
      const from = message.from;
      const text = message.text?.body || 
                   message.interactive?.button_reply?.title ||
                   message.interactive?.list_reply?.title ||
                   '';
      
      // Procesar el flujo
      await processFlow(from, text);
    }
    
    res.sendStatus(200);
  } catch (error) {
    console.error('Error en webhook:', error);
    res.sendStatus(500);
  }
}

// Exportar funciones
module.exports = {
  sendWhatsAppMessage,
  sendButtons,
  sendList,
  sendText,
  processFlow,
  handleWhatsAppWebhook
};
`;

  return code;
};
