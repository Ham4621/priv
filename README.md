# Lucidbot to N8N Exporter

Una herramienta React para exportar flujos de Lucidbot a N8N con soporte completo para botones de WhatsApp.

## 🚀 Características

- **Constructor Visual de Flujos**: Crea flujos interactivos similares a Lucidbot
- **Exportación a N8N**: Genera código JavaScript y JSON para N8N
- **Soporte para WhatsApp**: Crea mensajes con botones interactivos
- **Múltiples Tipos de Nodos**: Mensaje, Bot, WhatsApp, Base de Datos, Código
- **Generador de Botones**: Herramienta específica para crear botones de WhatsApp

## 📋 Requisitos

- Node.js 16+
- npm o yarn

## 🛠️ Instalación

1. Clona el repositorio:
```bash
git clone <repository-url>
cd lucidbot-n8n-exporter
```

2. Instala las dependencias:
```bash
npm install
```

3. Ejecuta el servidor de desarrollo:
```bash
npm run dev
```

4. Abre tu navegador en `http://localhost:3000`

## 🎯 Uso

### Constructor de Flujos

1. **Agregar Nodos**: Haz clic en "Agregar Nodo" y selecciona el tipo
2. **Conectar Nodos**: Arrastra desde un nodo a otro para crear conexiones
3. **Editar Nodos**: Haz clic en un nodo para editarlo

### Tipos de Nodos Disponibles

- **Inicio**: Punto de entrada del flujo
- **Mensaje**: Envía mensajes de texto
- **WhatsApp**: Envía mensajes con botones interactivos
- **Bot**: Procesa lógica de bot personalizada
- **Base de Datos**: Consulta bases de datos
- **Código**: Ejecuta código personalizado

### Exportación a N8N

1. **Generar Código**: Haz clic en "Generar Código" en el panel de exportación
2. **Formato JSON**: Para importar directamente en N8N
3. **Formato JavaScript**: Para usar como función personalizada

### Generador de Botones WhatsApp

1. **Configurar Mensaje**: Escribe el mensaje principal
2. **Agregar Botones**: Crea hasta 3 botones con diferentes acciones
3. **Tipos de Acción**:
   - **Mensaje**: Envía un mensaje de respuesta
   - **URL**: Abre un enlace
   - **Teléfono**: Muestra un número de teléfono
   - **Flujo**: Ejecuta un flujo específico

## 🔧 Configuración de N8N

### Credenciales de WhatsApp

1. Ve a Credentials en N8N
2. Crea una nueva credencial de tipo "WhatsApp API"
3. Configura:
   - **Access Token**: Tu token de acceso de WhatsApp Business API
   - **Phone Number ID**: ID del número de teléfono de WhatsApp

### Variables de Entorno

```env
WHATSAPP_ACCESS_TOKEN=tu_token_aqui
WHATSAPP_PHONE_NUMBER_ID=tu_phone_id_aqui
```

## 📱 Ejemplo de Uso con WhatsApp

### Mensaje con Botones

```json
{
  "messaging_product": "whatsapp",
  "to": "{{$json.phone_number}}",
  "type": "interactive",
  "interactive": {
    "type": "button",
    "body": {
      "text": "¡Hola! ¿Cómo puedo ayudarte hoy?"
    },
    "action": {
      "buttons": [
        {
          "type": "reply",
          "reply": {
            "id": "btn1",
            "title": "Ver Productos"
          }
        },
        {
          "type": "reply",
          "reply": {
            "id": "btn2",
            "title": "Contactar Soporte"
          }
        }
      ]
    }
  }
}
```

### Manejador de Respuestas

```javascript
class WhatsAppButtonHandler {
  async handleButtonClick(buttonId, userData) {
    switch (buttonId) {
      case 'btn1':
        return await this.sendProductCatalog(userData)
      case 'btn2':
        return await this.sendSupportContact(userData)
      default:
        return await this.sendDefaultMessage(userData)
    }
  }
}
```

## 🚀 Despliegue

### Build para Producción

```bash
npm run build
```

Los archivos se generarán en la carpeta `dist/`

### Despliegue en N8N

1. Exporta el flujo como JSON desde la herramienta
2. Importa el JSON en N8N
3. Configura las credenciales de WhatsApp
4. Activa el flujo

## 🤝 Contribuir

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para detalles.

## 🆘 Soporte

Si tienes problemas o preguntas:

1. Revisa la documentación
2. Busca en los issues existentes
3. Crea un nuevo issue con detalles del problema

## 🔗 Enlaces Útiles

- [Documentación de WhatsApp Business API](https://developers.facebook.com/docs/whatsapp)
- [Documentación de N8N](https://docs.n8n.io/)
- [React Flow](https://reactflow.dev/)