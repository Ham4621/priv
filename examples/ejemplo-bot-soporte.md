# 🎧 Ejemplo: Bot de Soporte Técnico

Bot automatizado de soporte con triaje inteligente y derivación a agentes.

## Flujo del Bot

```
1. Bienvenida
   ↓
2. Identificar Tipo de Problema (Botones)
   ↓
3. Resolver Automáticamente o Derivar
   ↓
4. Recopilar Información
   ↓
5. Ticket Creado / Agente Asignado
```

## Estructura de Nodos

### Nodo 1: Mensaje de Bienvenida
```
Tipo: Mensaje de Texto
Texto: "Hola! Soy el asistente de soporte técnico. 
Voy a ayudarte a resolver tu problema lo más rápido posible."
```

### Nodo 2: Identificar Problema
```
Tipo: Botones WhatsApp
Mensaje: "¿Qué tipo de problema tienes?"
Botones:
  - "No puedo acceder" | payload: "login_problem"
  - "Error en la app" | payload: "app_error"
  - "Consulta general" | payload: "general_query"
```

### Nodo 3: Delay Realista
```
Tipo: Delay
Tiempo: 1500ms
```

### Nodo 4A: Problema de Login (Auto-resolución)
```
Tipo: Lista WhatsApp
Mensaje: "Vamos a resolver tu problema de acceso. 
¿Qué necesitas?"
Items:
  - "Recuperar contraseña"
  - "Cambiar email"
  - "Desbloquear cuenta"
  - "Hablar con agente"
```

### Nodo 4B: Error en App (Recopilar Info)
```
Tipo: Mensaje de Texto
Texto: "Para ayudarte mejor, ¿podrías describirme el error que ves? 
Por favor envíame una captura de pantalla si es posible."
```

### Nodo 5: Crear Ticket
```
Tipo: API Call
Endpoint: https://api.tu-crm.com/tickets
Method: POST
Body: {
  "customer_phone": "{{$json.from}}",
  "issue_type": "{{$json.problem_type}}",
  "description": "{{$json.user_message}}",
  "priority": "medium"
}
```

### Nodo 6: Confirmación
```
Tipo: Mensaje de Texto
Texto: "✅ He creado el ticket #{{$json.ticket_id}}. 
Un agente te contactará en los próximos 15 minutos."
```

## Código N8N Generado (Nodo Principal)

```javascript
// Bot de Soporte - Menú Principal

const mensaje = "¿Qué tipo de problema tienes?";
const botones = [
  {
    "id": "btn1",
    "text": "No puedo acceder",
    "payload": "login_problem"
  },
  {
    "id": "btn2",
    "text": "Error en la app",
    "payload": "app_error"
  },
  {
    "id": "btn3",
    "text": "Consulta general",
    "payload": "general_query"
  }
];

const whatsappMessage = {
  messaging_product: "whatsapp",
  recipient_type: "individual",
  to: $input.item.json.from,
  type: "interactive",
  interactive: {
    type: "button",
    body: {
      text: mensaje
    },
    action: {
      buttons: botones.map((btn, index) => ({
        type: "reply",
        reply: {
          id: btn.payload,
          title: btn.text.substring(0, 20)
        }
      }))
    }
  }
};

return { json: whatsappMessage };
```

## Workflow N8N Completo

### 1. Webhook Trigger
```javascript
// Recibir mensajes de WhatsApp
// Path: /whatsapp/webhook
// Method: POST
```

### 2. Extract Data
```javascript
// Extraer información del mensaje
const message = $input.item.json.entry[0].changes[0].value.messages[0];
const from = message.from;
const text = message.text?.body || 
             message.interactive?.button_reply?.title || 
             message.interactive?.list_reply?.title;

return {
  from: from,
  text: text,
  message_type: message.type
};
```

### 3. Check User in Database
```javascript
// Buscar usuario en base de datos
// HTTP Request o Database node
```

### 4. Send Main Menu (Code Node)
```javascript
// Código del menú principal (ver arriba)
```

### 5. Switch - Route by Problem Type
```javascript
// Routing basado en la selección del usuario
Mode: Rules
Rules:
  - {{$json.interactive.button_reply.id}} === "login_problem"
  - {{$json.interactive.button_reply.id}} === "app_error"
  - {{$json.interactive.button_reply.id}} === "general_query"
```

### 6a. Auto-Resolution Flow (Login Problems)
```javascript
// Lista de opciones de auto-resolución
const whatsappMessage = {
  messaging_product: "whatsapp",
  to: $input.item.json.from,
  type: "interactive",
  interactive: {
    type: "list",
    body: {
      text: "Vamos a resolver tu problema de acceso. ¿Qué necesitas?"
    },
    action: {
      button: "Ver Opciones",
      sections: [{
        title: "Soluciones",
        rows: [
          {
            id: "reset_password",
            title: "Recuperar contraseña",
            description: "Te enviaré un link de recuperación"
          },
          {
            id: "change_email",
            title: "Cambiar email",
            description: "Actualizar tu correo"
          },
          {
            id: "unlock_account",
            title: "Desbloquear cuenta",
            description: "Si está bloqueada"
          },
          {
            id: "speak_to_agent",
            title: "Hablar con agente",
            description: "Contacto directo"
          }
        ]
      }]
    }
  }
};

return { json: whatsappMessage };
```

### 6b. Escalate to Agent (App Errors)
```javascript
// Crear ticket y asignar agente
const ticketData = {
  customer_phone: $input.item.json.from,
  issue_type: "app_error",
  priority: "high",
  status: "open",
  created_at: new Date().toISOString()
};

// Llamar API del sistema de tickets
// ...

// Confirmar al usuario
const whatsappMessage = {
  messaging_product: "whatsapp",
  to: $input.item.json.from,
  type: "text",
  text: {
    body: `✅ He creado el ticket #${ticketId}.\n\nUn agente especializado te contactará en los próximos 15 minutos.\n\nGracias por tu paciencia!`
  }
};

return { json: whatsappMessage };
```

### 7. HTTP Request - Send to WhatsApp
```javascript
Method: POST
URL: https://graph.facebook.com/v18.0/{{$env.WHATSAPP_PHONE_ID}}/messages
Headers:
  Content-Type: application/json
  Authorization: Bearer {{$env.WHATSAPP_TOKEN}}
Body: {{$json}}
```

## Integraciones Adicionales

### Con Zendesk
```javascript
// Crear ticket en Zendesk
const zendeskTicket = {
  ticket: {
    subject: "Soporte WhatsApp - " + problemType,
    comment: {
      body: userMessage
    },
    priority: "normal",
    custom_fields: [
      { id: 360000000001, value: phoneNumber }
    ]
  }
};
```

### Con Slack (Notificar Equipo)
```javascript
// Notificar en canal de Slack
const slackMessage = {
  channel: "#soporte-urgente",
  text: `🚨 Nuevo ticket de soporte`,
  blocks: [
    {
      type: "section",
      text: {
        type: "mrkdwn",
        text: `*Cliente:* ${phoneNumber}\n*Problema:* ${problemType}\n*Ticket:* #${ticketId}`
      }
    },
    {
      type: "actions",
      elements: [
        {
          type: "button",
          text: { type: "plain_text", text: "Tomar caso" },
          value: ticketId
        }
      ]
    }
  ]
};
```

## Métricas y Analytics

Agrega nodos para trackear:

```javascript
// Guardar métrica
{
  timestamp: new Date().toISOString(),
  customer: phoneNumber,
  issue_type: problemType,
  resolution_method: "auto" | "agent",
  time_to_first_response: responseTime,
  satisfaction_score: null // Se actualiza después
}
```

## Best Practices

1. **Respuesta Rápida**: Siempre responder en menos de 30 segundos
2. **Opciones Claras**: Botones y listas con descripciones precisas
3. **Escalamiento Inteligente**: Solo derivar a humano cuando sea necesario
4. **Seguimiento**: Enviar encuesta de satisfacción al cerrar el ticket
5. **Horarios**: Indicar horarios de atención si es fuera de horario

## Expansiones Posibles

- 🤖 **IA para Clasificación**: Usar GPT para entender el problema
- 📊 **Dashboard**: Métricas en tiempo real
- 🔔 **Notificaciones**: Alertas para casos urgentes
- 📝 **Base de Conocimiento**: Respuestas automáticas con IA
- 🌐 **Multi-idioma**: Detectar idioma y responder apropiadamente

## Resultado

✅ Reducción del 60% en contactos con agentes humanos
✅ Tiempo de respuesta < 30 segundos
✅ Experiencia de usuario mejorada
✅ Tickets organizados y priorizados automáticamente
