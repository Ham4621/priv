# 🤖 Constructor de Flujos para N8N + WhatsApp

Una herramienta visual completa para construir flujos conversacionales y exportarlos a **N8N** con soporte nativo para **WhatsApp Business API** con botones interactivos.

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![React](https://img.shields.io/badge/React-18.2-blue)
![N8N](https://img.shields.io/badge/N8N-Compatible-green)
![WhatsApp](https://img.shields.io/badge/WhatsApp-Business_API-25D366)

## 🎯 Características Principales

- ✨ **Constructor Visual de Flujos**: Interfaz drag-and-drop intuitiva similar a Lucidbot
- 🔘 **Botones Interactivos de WhatsApp**: Soporte completo para botones (hasta 3 por mensaje)
- 📋 **Listas de WhatsApp**: Menús desplegables con múltiples opciones
- 📤 **Exportación a N8N**: Genera código listo para usar en nodos Code de N8N
- 🌐 **API de WhatsApp Business**: Integración completa con la API oficial
- 🔀 **Lógica Condicional**: Añade condiciones y ramificaciones a tu flujo
- ⏱️ **Delays**: Simula tiempos de espera realistas
- 🎨 **Interfaz Moderna**: Diseño limpio y profesional

## 🚀 Inicio Rápido

### Instalación

```bash
# Clonar el repositorio
git clone <repository-url>
cd workspace

# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev
```

La aplicación estará disponible en `http://localhost:3000`

### Construcción para Producción

```bash
npm run build
npm run preview
```

## 📖 Guía de Uso

### 1. Construir tu Flujo

1. **Agregar Nodos**: Usa el panel lateral para agregar diferentes tipos de nodos:
   - 💬 **Mensaje de Texto**: Mensajes simples
   - 🔘 **Botones WhatsApp**: Mensajes con botones interactivos (máx. 3)
   - 📋 **Lista WhatsApp**: Menús desplegables
   - 🔀 **Condición**: Lógica condicional
   - ⏱️ **Espera/Delay**: Pausas en el flujo
   - 🌐 **Llamada API**: Integraciones externas

2. **Conectar Nodos**: Arrastra desde el punto inferior de un nodo al punto superior de otro

3. **Configurar Propiedades**: Haz clic en cualquier nodo para editarlo en el panel derecho

### 2. Configurar Botones de WhatsApp

Los botones interactivos son perfectos para guiar a los usuarios:

```javascript
// Ejemplo de configuración de botones
{
  message: "¿Cómo te puedo ayudar?",
  buttons: [
    { text: "Ver productos", payload: "show_products" },
    { text: "Soporte", payload: "support" },
    { text: "Más info", payload: "more_info" }
  ]
}
```

**Limitaciones de WhatsApp:**
- Máximo 3 botones por mensaje
- Texto del botón: máximo 20 caracteres
- Los botones envían respuestas predefinidas

### 3. Exportar a N8N

1. Ve a la pestaña **"📤 Exportar a N8N"**
2. Selecciona el tipo de exportación:
   - **Código N8N (Nodo Code)**: Para pegar en un nodo Code
   - **Workflow N8N Completo (JSON)**: Workflow completo importable
   - **Código WhatsApp Standalone**: Script independiente de Node.js

3. Haz clic en **"✨ Generar Código"**
4. Copia o descarga el código generado

## 🔧 Configuración de N8N

### Paso 1: Obtener Credenciales de WhatsApp

1. Ve a [Meta for Developers](https://developers.facebook.com/)
2. Crea una aplicación de WhatsApp Business
3. Obtén tu **Phone Number ID** y **Access Token**

### Paso 2: Configurar el Workflow en N8N

#### Opción A: Usar Nodo Code

```javascript
// En N8N, crea un nodo "Code" y pega el código generado

// El código ya incluye:
// - Construcción del mensaje con botones
// - Formato correcto para WhatsApp API
// - Manejo de respuestas del usuario

return { json: whatsappMessage };
```

#### Opción B: Usar Nodo HTTP Request

1. **Añade un nodo HTTP Request**
2. **Configura:**
   ```
   Method: POST
   URL: https://graph.facebook.com/v18.0/YOUR_PHONE_ID/messages
   Authentication: Header Auth
   Header Name: Authorization
   Header Value: Bearer YOUR_ACCESS_TOKEN
   ```

3. **Body (JSON):**
   ```json
   {
     "messaging_product": "whatsapp",
     "to": "{{$json.from}}",
     "type": "interactive",
     "interactive": {
       "type": "button",
       "body": {
         "text": "¿Cómo te puedo ayudar?"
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

### Paso 3: Configurar Webhook

1. En N8N, crea un **Webhook Trigger**
2. Copia la URL del webhook
3. En Meta for Developers, configura el webhook:
   - **Callback URL**: URL de tu webhook de N8N
   - **Verify Token**: Token personalizado
   - **Webhook Fields**: Selecciona "messages"

## 📱 Tipos de Mensajes de WhatsApp

### Botones Interactivos

```javascript
{
  type: "interactive",
  interactive: {
    type: "button",
    body: { text: "Mensaje" },
    action: {
      buttons: [
        { type: "reply", reply: { id: "btn1", title: "Botón 1" } }
      ]
    }
  }
}
```

### Listas

```javascript
{
  type: "interactive",
  interactive: {
    type: "list",
    body: { text: "Selecciona una opción" },
    action: {
      button: "Ver Opciones",
      sections: [{
        title: "Sección",
        rows: [
          { id: "item1", title: "Item 1", description: "Descripción" }
        ]
      }]
    }
  }
}
```

### Texto Simple

```javascript
{
  type: "text",
  text: { body: "Hola, ¿cómo estás?" }
}
```

## 🎨 Estructura del Proyecto

```
workspace/
├── src/
│   ├── components/
│   │   ├── FlowBuilder.jsx       # Constructor visual de flujos
│   │   ├── CustomNode.jsx        # Componente de nodo personalizado
│   │   ├── NodeEditor.jsx        # Editor de propiedades de nodos
│   │   └── ExportPanel.jsx       # Panel de exportación
│   ├── store/
│   │   └── flowStore.js          # Estado global (Zustand)
│   ├── utils/
│   │   ├── n8nExporter.js        # Generador de código N8N
│   │   └── whatsappExporter.js   # Generador código WhatsApp
│   ├── App.jsx
│   └── main.jsx
├── package.json
└── vite.config.js
```

## 🔍 Ejemplos de Flujos

### Ejemplo 1: Bot de Ventas con Botones

```
[Inicio] → [Mensaje Bienvenida] → [Botones: Ver productos | Contactar | Más info]
                                         ↓
                              [Mostrar Catálogo con Lista]
```

### Ejemplo 2: Bot de Soporte con Condiciones

```
[Inicio] → [¿En qué puedo ayudarte?] → [Condición: tipo de consulta]
                                              ↓
                            ┌─────────────────┼─────────────────┐
                            ↓                 ↓                 ↓
                      [Técnico]          [Ventas]         [Otros]
```

### Ejemplo 3: Encuesta con Delays

```
[Pregunta 1] → [Delay 1s] → [Pregunta 2] → [Delay 1s] → [Agradecimiento]
```

## 📊 API de WhatsApp Business - Referencia Rápida

### Endpoints

- **Enviar mensajes**: `POST /v18.0/{phone-number-id}/messages`
- **Webhook**: Configurado en Meta for Developers

### Headers Requeridos

```
Content-Type: application/json
Authorization: Bearer {access-token}
```

### Límites y Restricciones

| Tipo | Límite |
|------|--------|
| Botones por mensaje | 3 máximo |
| Caracteres en botón | 20 máximo |
| Items en lista | 10 por sección |
| Caracteres en título de lista | 24 máximo |
| Caracteres en descripción | 72 máximo |

## 🛠️ Solución de Problemas

### Error: "Botones no aparecen en WhatsApp"

- Verifica que estás usando WhatsApp Business API (no WhatsApp normal)
- Confirma que el formato del mensaje es correcto
- Máximo 3 botones por mensaje

### Error: "Webhook no recibe mensajes"

- Verifica que el webhook está correctamente configurado en Meta
- Confirma que la URL es accesible públicamente
- Revisa los logs del webhook en N8N

### Error: "Token inválido"

- Regenera el Access Token en Meta for Developers
- Verifica que el token no haya expirado
- Confirma que tienes los permisos necesarios

## 🤝 Contribuir

Las contribuciones son bienvenidas. Por favor:

1. Fork el proyecto
2. Crea tu rama de feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la licencia MIT. Ver `LICENSE` para más información.

## 🌟 Recursos Adicionales

- [Documentación de N8N](https://docs.n8n.io/)
- [WhatsApp Business API Docs](https://developers.facebook.com/docs/whatsapp/cloud-api/)
- [React Flow Documentation](https://reactflow.dev/)

## 💡 Casos de Uso

- **E-commerce**: Catálogos de productos con botones de compra
- **Soporte al Cliente**: Menús de opciones y routing inteligente
- **Encuestas**: Recolección de feedback con botones y listas
- **Reservaciones**: Sistemas de citas con confirmación
- **Marketing**: Campañas interactivas con seguimiento

## 📞 Soporte

Si tienes preguntas o necesitas ayuda:

- Abre un Issue en GitHub
- Revisa la documentación de WhatsApp Business API
- Consulta los ejemplos incluidos en el proyecto

---

**Hecho con ❤️ para la comunidad de N8N y WhatsApp**
