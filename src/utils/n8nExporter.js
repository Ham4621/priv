/**
 * Generador de código para nodos Code de N8N
 * Optimizado para WhatsApp Business API
 */

export const generateN8NCode = (nodes, edges) => {
  if (!nodes || nodes.length === 0) {
    return '// No hay nodos para exportar';
  }

  let code = `// Código generado para N8N - WhatsApp Bot Flow
// Total de nodos: ${nodes.length}
// Total de conexiones: ${edges.length}

`;

  // Generar código para cada nodo
  nodes.forEach((node, index) => {
    code += `\n// ========================================\n`;
    code += `// Nodo ${index + 1}: ${node.data.label}\n`;
    code += `// Tipo: ${node.data.nodeType}\n`;
    code += `// ========================================\n\n`;
    
    code += generateNodeCode(node);
    code += '\n';
  });

  // Agregar lógica de conexiones
  if (edges.length > 0) {
    code += `\n// ========================================\n`;
    code += `// Conexiones del flujo\n`;
    code += `// ========================================\n\n`;
    code += `/*\nConexiones del flujo:\n`;
    edges.forEach(edge => {
      const sourceNode = nodes.find(n => n.id === edge.source);
      const targetNode = nodes.find(n => n.id === edge.target);
      code += `${sourceNode?.data.label || edge.source} → ${targetNode?.data.label || edge.target}\n`;
    });
    code += `*/\n`;
  }

  return code;
};

const generateNodeCode = (node) => {
  const data = node.data;
  
  switch (data.nodeType) {
    case 'buttons':
      return generateButtonsCode(data);
    
    case 'list':
      return generateListCode(data);
    
    case 'message':
      return generateMessageCode(data);
    
    case 'condition':
      return generateConditionCode(data);
    
    case 'delay':
      return generateDelayCode(data);
    
    case 'api':
      return generateApiCode(data);
    
    default:
      return '// Tipo de nodo no reconocido\nreturn $input.item.json;\n';
  }
};

const generateButtonsCode = (data) => {
  const message = data.message || 'Selecciona una opción';
  const buttons = data.buttons || [];
  
  return `// Mensaje con BOTONES interactivos de WhatsApp
// Este es el formato correcto para WhatsApp Business API

const mensaje = ${JSON.stringify(message, null, 2)};
const botones = ${JSON.stringify(buttons, null, 2)};

// Construir el mensaje para WhatsApp Business API
const whatsappMessage = {
  messaging_product: "whatsapp",
  recipient_type: "individual",
  to: $input.item.json.from || $input.item.json.phone,
  type: "interactive",
  interactive: {
    type: "button",
    body: {
      text: mensaje
    },
    action: {
      buttons: botones.slice(0, 3).map((btn, index) => ({
        type: "reply",
        reply: {
          id: btn.payload || \`btn_\${index}\`,
          title: btn.text.substring(0, 20) // WhatsApp limita a 20 caracteres
        }
      }))
    }
  }
};

// Para usar con nodo HTTP Request de N8N:
// Method: POST
// URL: https://graph.facebook.com/v18.0/YOUR_PHONE_NUMBER_ID/messages
// Headers: 
//   - Content-Type: application/json
//   - Authorization: Bearer YOUR_ACCESS_TOKEN

return { json: whatsappMessage };
`;
};

const generateListCode = (data) => {
  const message = data.message || 'Selecciona una opción';
  const listItems = data.listItems || [];
  
  return `// Mensaje con LISTA interactiva de WhatsApp

const mensaje = ${JSON.stringify(message, null, 2)};
const items = ${JSON.stringify(listItems, null, 2)};

const whatsappMessage = {
  messaging_product: "whatsapp",
  recipient_type: "individual",
  to: $input.item.json.from || $input.item.json.phone,
  type: "interactive",
  interactive: {
    type: "list",
    header: {
      type: "text",
      text: "Menú de Opciones"
    },
    body: {
      text: mensaje
    },
    footer: {
      text: "Selecciona una opción"
    },
    action: {
      button: "Ver Opciones",
      sections: [
        {
          title: "Opciones disponibles",
          rows: items.map((item, index) => ({
            id: item.payload || \`item_\${index}\`,
            title: item.title.substring(0, 24), // WhatsApp limita a 24 caracteres
            description: item.description ? item.description.substring(0, 72) : "" // Límite 72 caracteres
          }))
        }
      ]
    }
  }
};

return { json: whatsappMessage };
`;
};

const generateMessageCode = (data) => {
  const message = data.message || 'Mensaje de texto';
  
  return `// Mensaje de texto simple

const mensaje = ${JSON.stringify(message, null, 2)};

const whatsappMessage = {
  messaging_product: "whatsapp",
  to: $input.item.json.from || $input.item.json.phone,
  type: "text",
  text: {
    preview_url: false,
    body: mensaje
  }
};

return { json: whatsappMessage };
`;
};

const generateConditionCode = (data) => {
  const condition = data.condition || 'true';
  
  return `// Evaluar condición

// Obtener la respuesta del usuario
const input = $input.item.json.text?.body?.toLowerCase() || 
              $input.item.json.interactive?.button_reply?.title?.toLowerCase() ||
              $input.item.json.interactive?.list_reply?.title?.toLowerCase() ||
              '';

// Condición definida
const condition = ${condition};

if (condition) {
  // Continuar con el flujo
  return $input.item.json;
} else {
  // Detener el flujo o enviar a otra rama
  return null;
}
`;
};

const generateDelayCode = (data) => {
  const delay = data.delay || 1000;
  
  return `// Esperar antes de continuar
// Útil para simular que el bot está "escribiendo"

await new Promise(resolve => setTimeout(resolve, ${delay}));

return $input.item.json;
`;
};

const generateApiCode = (data) => {
  const endpoint = data.apiEndpoint || 'https://api.ejemplo.com/endpoint';
  const method = data.apiMethod || 'GET';
  
  return `// Llamada a API externa

const endpoint = ${JSON.stringify(endpoint)};
const method = ${JSON.stringify(method)};

try {
  const response = await fetch(endpoint, {
    method: method,
    headers: {
      'Content-Type': 'application/json'
    },
    body: method !== 'GET' ? JSON.stringify($input.item.json) : undefined
  });
  
  const data = await response.json();
  
  return { json: data };
} catch (error) {
  console.error('Error en llamada API:', error);
  return { json: { error: error.message } };
}
`;
};
