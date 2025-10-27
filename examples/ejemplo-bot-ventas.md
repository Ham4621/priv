# 🛍️ Ejemplo: Bot de Ventas para WhatsApp

Este ejemplo muestra cómo crear un bot de ventas completo con botones interactivos para WhatsApp usando N8N.

## Flujo del Bot

```
1. Mensaje de Bienvenida
   ↓
2. Botones: Ver Productos | Consultar Precio | Hablar con Vendedor
   ↓
3a. Si "Ver Productos" → Lista de Categorías
3b. Si "Consultar Precio" → Formulario de consulta
3c. Si "Hablar con Vendedor" → Transferir a humano
```

## Nodos a Crear en el Constructor

### Nodo 1: Bienvenida
- **Tipo**: Mensaje de Texto
- **Mensaje**: "¡Hola! 👋 Bienvenido a nuestra tienda. ¿En qué puedo ayudarte hoy?"

### Nodo 2: Menú Principal
- **Tipo**: Botones WhatsApp
- **Mensaje**: "Selecciona una opción:"
- **Botones**:
  - Texto: "Ver Productos 🛍️" | Payload: "ver_productos"
  - Texto: "Consultar Precio 💰" | Payload: "consultar_precio"
  - Texto: "Hablar con Vendedor 👤" | Payload: "vendedor"

### Nodo 3: Catálogo de Productos
- **Tipo**: Lista WhatsApp
- **Mensaje**: "Tenemos estas categorías disponibles:"
- **Items**:
  - Título: "Electrónica" | Descripción: "Laptops, celulares, tablets" | Payload: "cat_electronica"
  - Título: "Ropa" | Descripción: "Moda para toda la familia" | Payload: "cat_ropa"
  - Título: "Hogar" | Descripción: "Muebles y decoración" | Payload: "cat_hogar"
  - Título: "Deportes" | Descripción: "Equipamiento deportivo" | Payload: "cat_deportes"

### Nodo 4: Condición de Selección
- **Tipo**: Condición
- **Condición**: `input.includes('cat_')`

## Código N8N Generado

Aquí está el código que generaría la herramienta para el nodo de Menú Principal:

```javascript
// Mensaje con BOTONES interactivos de WhatsApp

const mensaje = "Selecciona una opción:";
const botones = [
  {
    "id": "btn1",
    "text": "Ver Productos 🛍️",
    "payload": "ver_productos"
  },
  {
    "id": "btn2",
    "text": "Consultar Precio 💰",
    "payload": "consultar_precio"
  },
  {
    "id": "btn3",
    "text": "Hablar con Vendedor 👤",
    "payload": "vendedor"
  }
];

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
          id: btn.payload || `btn_${index}`,
          title: btn.text.substring(0, 20)
        }
      }))
    }
  }
};

return { json: whatsappMessage };
```

## Configuración en N8N

### 1. Webhook Trigger
```
Method: POST
Path: /whatsapp-webhook
```

### 2. Nodo Code (Menú Principal)
Pega el código generado arriba

### 3. HTTP Request (Enviar a WhatsApp)
```
Method: POST
URL: https://graph.facebook.com/v18.0/{{$env.WHATSAPP_PHONE_ID}}/messages
Authentication: Header Auth
  Name: Authorization
  Value: Bearer {{$env.WHATSAPP_TOKEN}}
Body: {{ $json }}
```

### 4. Switch (Routing de Respuestas)
```
Mode: Rules
Rules:
  - $json.interactive.button_reply.id === "ver_productos"
  - $json.interactive.button_reply.id === "consultar_precio"
  - $json.interactive.button_reply.id === "vendedor"
```

## Variables de Entorno en N8N

Configura estas variables en N8N:

```
WHATSAPP_PHONE_ID=tu_phone_number_id
WHATSAPP_TOKEN=tu_access_token
```

## Respuestas del Usuario

WhatsApp enviará las respuestas en este formato:

```json
{
  "object": "whatsapp_business_account",
  "entry": [{
    "changes": [{
      "value": {
        "messages": [{
          "from": "5491234567890",
          "interactive": {
            "type": "button_reply",
            "button_reply": {
              "id": "ver_productos",
              "title": "Ver Productos 🛍️"
            }
          }
        }]
      }
    }]
  }]
}
```

## Mejoras Adicionales

1. **Tracking de Conversiones**: Agrega nodos para guardar en base de datos
2. **Integración con CRM**: Conecta con Salesforce o HubSpot
3. **Pagos**: Integra pasarelas de pago
4. **Inventario en Tiempo Real**: Consulta disponibilidad vía API
5. **Recomendaciones**: IA para sugerir productos

## Tips

- ✅ Mantén los textos de botones cortos (máx. 20 caracteres)
- ✅ Usa emojis para hacer los botones más atractivos
- ✅ Agregar delays entre mensajes para simular conversación natural
- ✅ Maneja errores y casos donde el usuario no responde
- ✅ Implementa un timeout para conversaciones inactivas

## Resultado

Este bot permite:
- ✅ Interacción visual con botones
- ✅ Navegación por catálogo con listas
- ✅ Escalamiento a vendedor humano
- ✅ Experiencia de usuario fluida
- ✅ Fácil mantenimiento en N8N
