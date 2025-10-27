# 🤖 Exportador Lucidbot → N8N para WhatsApp

Una solución completa para exportar flujos conversacionales desde Lucidbot y convertirlos en workflows de N8N con integración WhatsApp Business API.

## 🚀 Características

- **Constructor Visual de Flujos**: Interfaz React para crear flujos conversacionales similares a Lucidbot
- **Exportación de Flujos**: Exporta flujos en formato JSON compatible
- **Generador N8N**: Convierte automáticamente flujos a workflows de N8N
- **Integración WhatsApp**: Soporte completo para WhatsApp Business API con botones interactivos
- **Manejo de Botones**: Soporte para botones de respuesta rápida, listas y menús interactivos
- **Flujos de Ejemplo**: Incluye ejemplos listos para usar

## 📋 Requisitos

- Node.js 16+
- Cuenta de WhatsApp Business API
- Instancia de N8N
- Tokens de acceso de WhatsApp

## 🛠️ Instalación

```bash
# Clonar el repositorio
git clone <repository-url>
cd lucidbot-to-n8n-exporter

# Instalar dependencias
npm install

# Iniciar la aplicación
npm start
```

## 🔧 Configuración

### 1. Variables de Entorno

Crea un archivo `.env` con las siguientes variables:

```env
WHATSAPP_ACCESS_TOKEN=tu_access_token
WHATSAPP_PHONE_ID=tu_phone_number_id
WEBHOOK_VERIFY_TOKEN=tu_verify_token
LUCIDBOT_API_KEY=tu_api_key_lucidbot
```

### 2. Configuración de WhatsApp Business API

1. Obtén tu Access Token desde Facebook Developers
2. Configura tu Phone Number ID
3. Establece la URL del webhook: `https://tu-n8n-instance.com/webhook/whatsapp`

### 3. Configuración de N8N

1. Crea las credenciales de WhatsApp en N8N:
   - Tipo: HTTP Header Auth
   - Header: Authorization
   - Valor: `Bearer {{$env.WHATSAPP_ACCESS_TOKEN}}`

2. Configura las variables de entorno en N8N:
   ```
   WHATSAPP_ACCESS_TOKEN=tu_token
   WHATSAPP_PHONE_ID=tu_phone_id
   WEBHOOK_VERIFY_TOKEN=tu_verify_token
   ```

## 📖 Uso

### 1. Crear un Flujo

1. Abre la aplicación en tu navegador
2. Ve a la pestaña "Constructor de Flujos"
3. Usa las herramientas para crear nodos:
   - **📝 Mensaje**: Envía texto simple
   - **❓ Pregunta con Botones**: Crea menús interactivos
   - **🔀 Condición**: Lógica condicional
   - **🔗 Webhook**: Llamadas a APIs externas

### 2. Configurar Botones

Para nodos de pregunta:
- Agrega hasta 3 botones para respuestas rápidas
- Más de 3 botones se convertirán automáticamente en listas
- Configura el texto y valor de cada botón
- Conecta botones a otros nodos

### 3. Exportar el Flujo

1. Ve a la pestaña "Exportar Flujo"
2. Haz clic en "Exportar como JSON" para guardar el flujo
3. Haz clic en "Generar Workflow N8N" para crear el workflow

### 4. Importar en N8N

1. Copia el JSON generado del workflow N8N
2. Ve a tu instancia de N8N
3. Importa el workflow desde el JSON
4. Configura las credenciales de WhatsApp
5. Activa el workflow

## 🔄 API de Lucidbot (Simulada)

Como Lucidbot no tiene una API pública oficial, incluimos un simulador que muestra cómo sería la integración:

```typescript
const exporter = new LucidBotExporter('tu_api_key');
const flow = await exporter.exportFlow('flow_id');
await exporter.saveFlowToFile(flow, 'mi_flujo.json');
```

## 📱 Tipos de Mensajes WhatsApp Soportados

### Mensajes de Texto
```javascript
{
  "messaging_product": "whatsapp",
  "to": "1234567890",
  "type": "text",
  "text": {
    "body": "Hola, ¿cómo puedo ayudarte?"
  }
}
```

### Botones Interactivos (máximo 3)
```javascript
{
  "messaging_product": "whatsapp",
  "to": "1234567890",
  "type": "interactive",
  "interactive": {
    "type": "button",
    "body": {
      "text": "Selecciona una opción:"
    },
    "action": {
      "buttons": [
        {
          "type": "reply",
          "reply": {
            "id": "option_1",
            "title": "Opción 1"
          }
        }
      ]
    }
  }
}
```

### Listas (más de 3 opciones)
```javascript
{
  "messaging_product": "whatsapp",
  "to": "1234567890",
  "type": "interactive",
  "interactive": {
    "type": "list",
    "body": {
      "text": "Elige una opción:"
    },
    "action": {
      "button": "Ver opciones",
      "sections": [
        {
          "title": "Opciones",
          "rows": [
            {
              "id": "option_1",
              "title": "Opción 1"
            }
          ]
        }
      ]
    }
  }
}
```

## 🎯 Ejemplos de Flujos

El proyecto incluye ejemplos listos para usar en `/examples/`:

### 1. Atención al Cliente
- Menú principal con opciones
- Submenús para productos, soporte y pedidos
- Transferencia a agentes humanos
- Integración con webhooks

### 2. Pedidos de Restaurante
- Menú interactivo por categorías
- Carrito de compras
- Recopilación de datos de entrega
- Confirmación de pedidos

## 🔧 Comandos de Línea

```bash
# Exportar flujo desde Lucidbot
npm run export-flow -- flow_id

# Generar workflow N8N desde flujo exportado
npm run generate-n8n -- ./exports/flujo.json ./n8n-workflows/workflow.json
```

## 📊 Estructura del Proyecto

```
src/
├── components/          # Componentes React
│   └── FlowBuilder.tsx  # Constructor visual de flujos
├── types/              # Definiciones de tipos TypeScript
│   └── flow.ts         # Tipos para flujos y N8N
├── exporters/          # Exportadores de flujos
│   └── lucidbot-exporter.ts
├── generators/         # Generadores de código N8N
│   └── n8n-generator.ts
├── integrations/       # Integraciones con APIs
│   └── whatsapp-integration.ts
└── App.tsx            # Aplicación principal
```

## 🐛 Solución de Problemas

### Error: "Webhook verification failed"
- Verifica que el `WEBHOOK_VERIFY_TOKEN` coincida en WhatsApp y N8N
- Asegúrate de que la URL del webhook sea accesible públicamente

### Error: "Invalid access token"
- Verifica que el `WHATSAPP_ACCESS_TOKEN` sea válido
- Revisa que el token no haya expirado

### Botones no funcionan
- WhatsApp limita a 20 caracteres por botón
- Máximo 3 botones por mensaje
- Usa listas para más opciones

## 🤝 Contribución

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit tus cambios (`git commit -am 'Agregar nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Crea un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para detalles.

## 🆘 Soporte

Si tienes problemas o preguntas:

1. Revisa la documentación
2. Busca en los issues existentes
3. Crea un nuevo issue con detalles del problema
4. Incluye logs y configuración (sin tokens sensibles)

## 🔮 Próximas Funcionalidades

- [ ] Integración directa con API de Lucidbot (cuando esté disponible)
- [ ] Soporte para más plataformas de mensajería
- [ ] Editor visual mejorado con drag & drop
- [ ] Plantillas de flujos predefinidas
- [ ] Análisis y métricas de conversaciones
- [ ] Integración con CRM y bases de datos

---

¡Disfruta creando flujos conversacionales increíbles! 🚀