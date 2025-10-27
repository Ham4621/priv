// Utilidades para la API de WhatsApp Business
export class WhatsAppAPI {
  constructor(accessToken, phoneNumberId) {
    this.accessToken = accessToken
    this.phoneNumberId = phoneNumberId
    this.baseURL = 'https://graph.facebook.com/v17.0'
  }

  async sendMessage(to, message) {
    const url = `${this.baseURL}/${this.phoneNumberId}/messages`
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: to,
        ...message
      })
    })

    if (!response.ok) {
      throw new Error(`Error de WhatsApp API: ${response.status} ${response.statusText}`)
    }

    return await response.json()
  }

  async sendTextMessage(to, text) {
    return this.sendMessage(to, {
      type: 'text',
      text: { body: text }
    })
  }

  async sendInteractiveMessage(to, interactiveData) {
    return this.sendMessage(to, {
      type: 'interactive',
      interactive: interactiveData
    })
  }

  async sendButtonMessage(to, text, buttons) {
    const interactiveData = {
      type: 'button',
      body: { text: text },
      action: {
        buttons: buttons.map(btn => ({
          type: 'reply',
          reply: {
            id: btn.id,
            title: btn.text
          }
        }))
      }
    }

    return this.sendInteractiveMessage(to, interactiveData)
  }

  async sendListMessage(to, text, buttonText, sections) {
    const interactiveData = {
      type: 'list',
      body: { text: text },
      action: {
        button: buttonText,
        sections: sections
      }
    }

    return this.sendInteractiveMessage(to, interactiveData)
  }

  async sendTemplateMessage(to, templateName, languageCode = 'es', components = []) {
    return this.sendMessage(to, {
      type: 'template',
      template: {
        name: templateName,
        language: {
          code: languageCode
        },
        components: components
      }
    })
  }

  // Método para manejar webhooks de WhatsApp
  async handleWebhook(body) {
    const { entry } = body
    
    for (const entryItem of entry) {
      const { changes } = entryItem
      
      for (const change of changes) {
        if (change.field === 'messages') {
          const { messages } = change.value
          
          for (const message of messages) {
            await this.processIncomingMessage(message)
          }
        }
      }
    }
  }

  async processIncomingMessage(message) {
    const { from, type, text, interactive } = message

    switch (type) {
      case 'text':
        return {
          type: 'text',
          from: from,
          content: text.body,
          timestamp: message.timestamp
        }

      case 'interactive':
        if (interactive.type === 'button_reply') {
          return {
            type: 'button_click',
            from: from,
            buttonId: interactive.button_reply.id,
            buttonText: interactive.button_reply.title,
            timestamp: message.timestamp
          }
        }
        break

      default:
        return {
          type: 'unknown',
          from: from,
          content: message,
          timestamp: message.timestamp
        }
    }
  }
}

// Plantillas predefinidas para mensajes comunes
export const WhatsAppTemplates = {
  welcome: {
    text: "¡Bienvenido! ¿En qué puedo ayudarte?",
    buttons: [
      { id: "help", text: "Ayuda" },
      { id: "products", text: "Productos" },
      { id: "contact", text: "Contacto" }
    ]
  },

  productCatalog: {
    text: "Aquí tienes nuestros productos:",
    buttons: [
      { id: "electronics", text: "Electrónicos" },
      { id: "clothing", text: "Ropa" },
      { id: "books", text: "Libros" },
      { id: "other", text: "Otros" }
    ]
  },

  support: {
    text: "¿Necesitas ayuda? Elige una opción:",
    buttons: [
      { id: "technical", text: "Soporte Técnico" },
      { id: "billing", text: "Facturación" },
      { id: "general", text: "Consulta General" }
    ]
  }
}

// Validador de configuración
export function validateWhatsAppConfig(config) {
  const errors = []

  if (!config.accessToken) {
    errors.push('Access Token es requerido')
  }

  if (!config.phoneNumberId) {
    errors.push('Phone Number ID es requerido')
  }

  if (config.accessToken && !config.accessToken.startsWith('EAA')) {
    errors.push('Access Token parece inválido (debe empezar con EAA)')
  }

  if (config.phoneNumberId && !/^\d+$/.test(config.phoneNumberId)) {
    errors.push('Phone Number ID debe ser numérico')
  }

  return {
    isValid: errors.length === 0,
    errors
  }
}