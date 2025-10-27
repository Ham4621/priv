# 📱 Guía Completa: Configuración de WhatsApp Business API

Guía paso a paso para configurar WhatsApp Business API con N8N.

## 📋 Requisitos Previos

- Cuenta de Facebook Business
- Número de teléfono dedicado (no puede estar en WhatsApp normal)
- Servidor con N8N instalado (o cuenta en N8N Cloud)
- URL pública accesible (para webhook)

## 🚀 Parte 1: Configurar WhatsApp Business API

### Paso 1: Crear App en Meta for Developers

1. Ve a [Meta for Developers](https://developers.facebook.com/)
2. Haz clic en **"My Apps"** > **"Create App"**
3. Selecciona **"Business"** como tipo de app
4. Completa:
   - **App Name**: "Mi Bot de WhatsApp"
   - **App Contact Email**: tu email
   - **Business Account**: Selecciona o crea una

### Paso 2: Agregar WhatsApp a tu App

1. En el dashboard de tu app, busca **"WhatsApp"**
2. Haz clic en **"Set Up"**
3. Selecciona tu **Business Portfolio**

### Paso 3: Configurar Número de Teléfono

#### Opción A: Número de Prueba (Gratis, limitado)

Meta te proporciona un número de prueba:
- Solo puedes enviar mensajes a 5 números registrados
- Válido por 90 días
- Perfecto para desarrollo

#### Opción B: Número de Producción

1. Ve a **"Phone Numbers"** en la app de WhatsApp
2. Haz clic en **"Add Phone Number"**
3. Sigue el proceso de verificación
4. Costo: Variable según proveedor (ej: Twilio, Vonage, Meta)

### Paso 4: Obtener Credenciales

#### Phone Number ID

1. En la sección **"API Setup"**
2. Copia el **"Phone number ID"** (comienza con números)
3. Ejemplo: `102290425872345`

#### Access Token

**Temporal (para desarrollo):**
1. En **"API Setup"** > **"Temporary access token"**
2. Válido por 24 horas
3. Copia el token

**Permanente (para producción):**
1. Ve a **"System Users"** en Business Settings
2. Crea un System User
3. Asigna permisos: `whatsapp_business_messaging`
4. Genera un Access Token permanente

```javascript
// Guardar en variables de entorno
WHATSAPP_PHONE_ID=102290425872345
WHATSAPP_ACCESS_TOKEN=EAAxxxxxxxxxxxxx
```

## 🔧 Parte 2: Configurar N8N

### Paso 1: Crear Workflow de Recepción

#### 1.1 Webhook Trigger

```javascript
Node Type: Webhook
Method: POST
Path: /whatsapp-webhook
Response Mode: Last Node
```

**URL resultante:**
```
https://tu-instancia-n8n.com/webhook/whatsapp-webhook
```

#### 1.2 Webhook Verification (Meta requirement)

Agregar nodo **"Code"** después del Webhook:

```javascript
// Verificar webhook de Meta
const mode = $input.item.json.hub?.mode;
const token = $input.item.json.hub?.verify_token;
const challenge = $input.item.json.hub?.challenge;

// Token de verificación (usa el mismo que configures en Meta)
const VERIFY_TOKEN = "mi_token_secreto_12345";

if (mode === "subscribe" && token === VERIFY_TOKEN) {
  // Meta está verificando el webhook
  $respond({
    status: 200,
    body: parseInt(challenge)
  });
  return;
} else {
  // Es un mensaje entrante, continuar con el flujo
  return $input.item.json;
}
```

### Paso 2: Configurar Webhook en Meta

1. En tu app de WhatsApp, ve a **"Configuration"**
2. En **"Webhook"**, haz clic en **"Edit"**

**Configuración:**
```
Callback URL: https://tu-instancia-n8n.com/webhook/whatsapp-webhook
Verify Token: mi_token_secreto_12345
Webhook Fields: Selecciona "messages"
```

3. Haz clic en **"Verify and Save"**

### Paso 3: Extraer Datos del Mensaje

Agregar nodo **"Code"**:

```javascript
// Extraer información del mensaje de WhatsApp
const entry = $input.item.json.entry?.[0];
const changes = entry?.changes?.[0];
const value = changes?.value;
const messages = value?.messages?.[0];
const contacts = value?.contacts?.[0];

if (!messages) {
  // No hay mensaje, probablemente es una notificación de estado
  return null;
}

// Extraer datos
const from = messages.from;
const messageId = messages.id;
const timestamp = messages.timestamp;

// Tipo de mensaje
let messageText = '';
let messageType = messages.type;

switch (messageType) {
  case 'text':
    messageText = messages.text.body;
    break;
  case 'interactive':
    if (messages.interactive.type === 'button_reply') {
      messageText = messages.interactive.button_reply.title;
      var buttonPayload = messages.interactive.button_reply.id;
    } else if (messages.interactive.type === 'list_reply') {
      messageText = messages.interactive.list_reply.title;
      var listPayload = messages.interactive.list_reply.id;
    }
    break;
  case 'image':
    messageText = messages.image.caption || '[Imagen]';
    var imageId = messages.image.id;
    break;
  case 'document':
    messageText = messages.document.caption || '[Documento]';
    var documentId = messages.document.id;
    break;
}

// Información del contacto
const contactName = contacts?.profile?.name || 'Desconocido';

return {
  from: from,
  messageId: messageId,
  timestamp: timestamp,
  text: messageText,
  type: messageType,
  buttonPayload: buttonPayload,
  listPayload: listPayload,
  contactName: contactName,
  imageId: imageId,
  documentId: documentId
};
```

### Paso 4: Enviar Mensajes

#### HTTP Request Node

```javascript
Node Type: HTTP Request
Method: POST
URL: https://graph.facebook.com/v18.0/{{$env.WHATSAPP_PHONE_ID}}/messages

Authentication: Header Auth
  Name: Authorization
  Value: Bearer {{$env.WHATSAPP_ACCESS_TOKEN}}

Headers:
  Content-Type: application/json

Body (JSON):
// Usar el formato generado por tu flujo
```

## 📝 Parte 3: Plantillas de Mensajes

### Texto Simple

```json
{
  "messaging_product": "whatsapp",
  "to": "5491234567890",
  "type": "text",
  "text": {
    "body": "Hola! ¿Cómo estás?"
  }
}
```

### Botones Interactivos

```json
{
  "messaging_product": "whatsapp",
  "to": "5491234567890",
  "type": "interactive",
  "interactive": {
    "type": "button",
    "body": {
      "text": "¿Te gustaría recibir más información?"
    },
    "action": {
      "buttons": [
        {
          "type": "reply",
          "reply": {
            "id": "yes",
            "title": "Sí, por favor"
          }
        },
        {
          "type": "reply",
          "reply": {
            "id": "no",
            "title": "No, gracias"
          }
        }
      ]
    }
  }
}
```

### Lista Interactiva

```json
{
  "messaging_product": "whatsapp",
  "to": "5491234567890",
  "type": "interactive",
  "interactive": {
    "type": "list",
    "header": {
      "type": "text",
      "text": "Nuestros Servicios"
    },
    "body": {
      "text": "Selecciona el servicio que te interesa"
    },
    "footer": {
      "text": "Estamos para ayudarte"
    },
    "action": {
      "button": "Ver Servicios",
      "sections": [
        {
          "title": "Servicios Disponibles",
          "rows": [
            {
              "id": "service_1",
              "title": "Consultoría",
              "description": "Asesoramiento personalizado"
            },
            {
              "id": "service_2",
              "title": "Desarrollo",
              "description": "Desarrollo de software"
            },
            {
              "id": "service_3",
              "title": "Soporte",
              "description": "Soporte técnico 24/7"
            }
          ]
        }
      ]
    }
  }
}
```

### Imagen con Caption

```json
{
  "messaging_product": "whatsapp",
  "to": "5491234567890",
  "type": "image",
  "image": {
    "link": "https://ejemplo.com/imagen.jpg",
    "caption": "¡Mira este producto!"
  }
}
```

## ⚠️ Limitaciones y Consideraciones

### Límites de la API

| Concepto | Límite |
|----------|--------|
| Botones por mensaje | 3 máximo |
| Caracteres en botón | 20 máximo |
| Items en lista | 10 por sección |
| Secciones en lista | 10 máximo |
| Caracteres en título lista | 24 máximo |
| Caracteres en descripción | 72 máximo |
| Tamaño de imagen | 5MB máximo |
| Tamaño de video | 16MB máximo |
| Tamaño de documento | 100MB máximo |

### Ventana de Conversación

**Regla importante:** Solo puedes iniciar conversaciones con plantillas aprobadas.

- **Dentro de 24h**: Puedes responder libremente con cualquier tipo de mensaje
- **Después de 24h**: Solo puedes enviar plantillas pre-aprobadas

```javascript
// Verificar si estamos dentro de la ventana de 24h
const lastMessageTime = new Date($json.timestamp * 1000);
const now = new Date();
const hoursSinceLastMessage = (now - lastMessageTime) / (1000 * 60 * 60);

if (hoursSinceLastMessage > 24) {
  // Usar plantilla aprobada
  messageType = "template";
} else {
  // Respuesta libre
  messageType = "interactive";
}
```

### Costos

**Modelo de pricing de Meta:**
- Conversaciones iniciadas por usuario: **Gratis**
- Conversaciones iniciadas por negocio: **Cobradas**
- Precios varían por país

Ejemplo (aproximado):
- Argentina: ~$0.05 USD por conversación
- México: ~$0.05 USD por conversación
- España: ~$0.09 USD por conversación

## 🔍 Testing y Debug

### Probar con Postman

```bash
curl -X POST \
  'https://graph.facebook.com/v18.0/YOUR_PHONE_ID/messages' \
  -H 'Authorization: Bearer YOUR_ACCESS_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
    "messaging_product": "whatsapp",
    "to": "5491234567890",
    "type": "text",
    "text": {
      "body": "Test message from Postman"
    }
  }'
```

### Ver Logs en N8N

1. Habilitar modo debug en el workflow
2. Ver ejecuciones en **"Executions"**
3. Inspeccionar datos de entrada/salida

### Webhooks de Meta

Revisa los webhooks en:
```
https://developers.facebook.com/apps/YOUR_APP_ID/webhooks/
```

## ✅ Checklist Final

- [ ] App creada en Meta for Developers
- [ ] WhatsApp agregado a la app
- [ ] Número de teléfono configurado y verificado
- [ ] Access Token generado (temporal o permanente)
- [ ] Phone Number ID copiado
- [ ] Webhook creado en N8N
- [ ] Webhook verificado en Meta
- [ ] Variables de entorno configuradas
- [ ] Mensaje de prueba enviado exitosamente
- [ ] Respuestas recibidas correctamente

## 🆘 Problemas Comunes

### "Invalid access token"
- Verifica que el token no haya expirado
- Genera un nuevo token permanente

### "Phone number not found"
- Verifica el Phone Number ID
- Asegúrate de usar el ID correcto (no el número de teléfono)

### "Webhook verification failed"
- Verifica que el verify_token coincida
- Asegúrate de que la URL sea accesible públicamente
- Revisa que el código de verificación retorne el challenge

### "Message not delivered"
- Verifica que el número destino esté en WhatsApp
- Si usas número de prueba, verifica que esté en la lista de números permitidos
- Revisa el formato del mensaje

## 🌟 Recursos Adicionales

- [Documentación oficial WhatsApp API](https://developers.facebook.com/docs/whatsapp/cloud-api/)
- [N8N WhatsApp Template](https://n8n.io/workflows/templates/)
- [Postman Collection WhatsApp](https://www.postman.com/meta-for-developers/)

---

¡Ahora estás listo para crear bots increíbles con WhatsApp y N8N! 🚀
