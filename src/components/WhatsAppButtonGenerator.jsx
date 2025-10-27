import React, { useState } from 'react'
import { MessageSquare, Phone, Link, ArrowRight, Copy, Download } from 'lucide-react'

function WhatsAppButtonGenerator() {
  const [messageData, setMessageData] = useState({
    text: '¡Hola! ¿Cómo puedo ayudarte hoy?',
    buttons: [
      { id: 'btn1', text: 'Ver Productos', action: 'url', value: 'https://ejemplo.com/productos' },
      { id: 'btn2', text: 'Contactar Soporte', action: 'phone', value: '+1234567890' },
      { id: 'btn3', text: 'Más Información', action: 'message', value: 'Necesito más información' }
    ]
  })

  const [generatedCode, setGeneratedCode] = useState('')

  const updateButton = (index, field, value) => {
    const newButtons = [...messageData.buttons]
    newButtons[index] = { ...newButtons[index], [field]: value }
    setMessageData({ ...messageData, buttons: newButtons })
  }

  const addButton = () => {
    if (messageData.buttons.length < 3) {
      const newButton = {
        id: `btn${Date.now()}`,
        text: 'Nuevo Botón',
        action: 'message',
        value: ''
      }
      setMessageData({
        ...messageData,
        buttons: [...messageData.buttons, newButton]
      })
    }
  }

  const removeButton = (index) => {
    const newButtons = messageData.buttons.filter((_, i) => i !== index)
    setMessageData({ ...messageData, buttons: newButtons })
  }

  const generateWhatsAppMessage = () => {
    const message = {
      messaging_product: 'whatsapp',
      to: '{{$json.phone_number}}',
      type: 'interactive',
      interactive: {
        type: 'button',
        body: {
          text: messageData.text
        },
        action: {
          buttons: messageData.buttons.map(btn => ({
            type: 'reply',
            reply: {
              id: btn.id,
              title: btn.text
            }
          }))
        }
      }
    }

    return JSON.stringify(message, null, 2)
  }

  const generateN8NNode = () => {
    const nodeCode = `{
  "parameters": {
    "url": "https://graph.facebook.com/v17.0/{{$json.phone_number_id}}/messages",
    "authentication": "predefinedCredentialType",
    "nodeCredentialType": "whatsAppApi",
    "sendHeaders": true,
    "headerParameters": {
      "parameters": [
        {
          "name": "Content-Type",
          "value": "application/json"
        }
      ]
    },
    "sendBody": true,
    "bodyParameters": {
      "parameters": [
        {
          "name": "messaging_product",
          "value": "whatsapp"
        },
        {
          "name": "to",
          "value": "{{$json.phone_number}}"
        },
        {
          "name": "type",
          "value": "interactive"
        },
        {
          "name": "interactive",
          "value": ${JSON.stringify({
            type: 'button',
            body: { text: messageData.text },
            action: {
              buttons: messageData.buttons.map(btn => ({
                type: 'reply',
                reply: { id: btn.id, title: btn.text }
              }))
            }
          }, null, 6)}
        }
      ]
    },
    "options": {}
  },
  "id": "whatsapp-message",
  "name": "Enviar Mensaje WhatsApp",
  "type": "n8n-nodes-base.httpRequest",
  "typeVersion": 1,
  "position": [250, 300],
  "webhookId": null,
  "disabled": false,
  "notes": ""
}`

    return nodeCode
  }

  const generateFlowHandler = () => {
    const code = `// Manejador de flujo para botones de WhatsApp
class WhatsAppButtonHandler {
  constructor() {
    this.buttonActions = {
      ${messageData.buttons.map(btn => 
        `'${btn.id}': { action: '${btn.action}', value: '${btn.value}' }`
      ).join(',\n      ')}
    }
  }

  async handleButtonClick(buttonId, userData) {
    const buttonConfig = this.buttonActions[buttonId]
    
    if (!buttonConfig) {
      throw new Error('Botón no reconocido: ' + buttonId)
    }

    switch (buttonConfig.action) {
      case 'message':
        return await this.sendMessage(buttonConfig.value, userData)
      
      case 'url':
        return await this.sendUrlMessage(buttonConfig.value, userData)
      
      case 'phone':
        return await this.sendPhoneMessage(buttonConfig.value, userData)
      
      case 'flow':
        return await this.executeFlow(buttonConfig.value, userData)
      
      default:
        throw new Error('Acción no soportada: ' + buttonConfig.action)
    }
  }

  async sendMessage(text, userData) {
    return {
      messaging_product: 'whatsapp',
      to: userData.phoneNumber,
      type: 'text',
      text: { body: text }
    }
  }

  async sendUrlMessage(url, userData) {
    return {
      messaging_product: 'whatsapp',
      to: userData.phoneNumber,
      type: 'interactive',
      interactive: {
        type: 'cta_url',
        header: { type: 'text', text: 'Enlace Importante' },
        body: { text: 'Haz clic en el botón para acceder al enlace' },
        action: {
          name: 'cta_url',
          parameters: {
            display_text: 'Abrir Enlace',
            url: url
          }
        }
      }
    }
  }

  async sendPhoneMessage(phone, userData) {
    return {
      messaging_product: 'whatsapp',
      to: userData.phoneNumber,
      type: 'text',
      text: { 
        body: \`Para contactar soporte, llama al: \${phone}\` 
      }
    }
  }

  async executeFlow(flowName, userData) {
    // Implementar lógica de flujo específico
    return {
      messaging_product: 'whatsapp',
      to: userData.phoneNumber,
      type: 'text',
      text: { body: \`Ejecutando flujo: \${flowName}\` }
    }
  }
}

module.exports = { WhatsAppButtonHandler }`

    return code
  }

  const handleGenerate = () => {
    const code = {
      message: generateWhatsAppMessage(),
      n8nNode: generateN8NNode(),
      flowHandler: generateFlowHandler()
    }
    setGeneratedCode(JSON.stringify(code, null, 2))
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedCode)
    alert('Código copiado al portapapeles!')
  }

  const downloadCode = () => {
    const blob = new Blob([generatedCode], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `whatsapp-buttons-${Date.now()}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ 
        padding: '16px', 
        borderBottom: '1px solid #e2e8f0',
        backgroundColor: '#f8fafc'
      }}>
        <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px' }}>
          Generador de Botones WhatsApp
        </h3>
      </div>

      <div style={{ padding: '16px', flex: 1, overflow: 'auto' }}>
        <div style={{ marginBottom: '16px' }}>
          <label className="label">Mensaje Principal</label>
          <textarea
            className="textarea"
            value={messageData.text}
            onChange={(e) => setMessageData({ ...messageData, text: e.target.value })}
            placeholder="Escribe el mensaje que aparecerá con los botones..."
            rows={3}
          />
        </div>

        <div style={{ marginBottom: '16px' }}>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            marginBottom: '8px'
          }}>
            <label className="label">Botones (máximo 3)</label>
            {messageData.buttons.length < 3 && (
              <button
                className="btn btn-secondary"
                onClick={addButton}
                style={{ padding: '4px 8px', fontSize: '12px' }}
              >
                Agregar Botón
              </button>
            )}
          </div>

          {messageData.buttons.map((button, index) => (
            <div key={button.id} style={{
              border: '1px solid #e2e8f0',
              borderRadius: '6px',
              padding: '12px',
              marginBottom: '8px',
              backgroundColor: '#f8fafc'
            }}>
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '8px'
              }}>
                <span style={{ fontSize: '12px', fontWeight: '500', color: '#6b7280' }}>
                  Botón {index + 1}
                </span>
                <button
                  onClick={() => removeButton(index)}
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: '#ef4444'
                  }}
                >
                  ×
                </button>
              </div>

              <div style={{ marginBottom: '8px' }}>
                <label style={{ fontSize: '12px', color: '#374151' }}>Texto del Botón</label>
                <input
                  className="input"
                  value={button.text}
                  onChange={(e) => updateButton(index, 'text', e.target.value)}
                  placeholder="Texto del botón"
                  style={{ fontSize: '12px' }}
                />
              </div>

              <div style={{ marginBottom: '8px' }}>
                <label style={{ fontSize: '12px', color: '#374151' }}>Acción</label>
                <select
                  className="input"
                  value={button.action}
                  onChange={(e) => updateButton(index, 'action', e.target.value)}
                  style={{ fontSize: '12px' }}
                >
                  <option value="message">Mensaje</option>
                  <option value="url">URL</option>
                  <option value="phone">Teléfono</option>
                  <option value="flow">Flujo</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '12px', color: '#374151' }}>Valor</label>
                <input
                  className="input"
                  value={button.value}
                  onChange={(e) => updateButton(index, 'value', e.target.value)}
                  placeholder="Valor de la acción"
                  style={{ fontSize: '12px' }}
                />
              </div>
            </div>
          ))}
        </div>

        <button
          className="btn"
          onClick={handleGenerate}
          style={{ width: '100%', marginBottom: '12px' }}
        >
          <MessageSquare size={16} style={{ marginRight: '8px' }} />
          Generar Código
        </button>

        {generatedCode && (
          <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
            <button
              className="btn btn-secondary"
              onClick={copyToClipboard}
              style={{ flex: 1 }}
            >
              <Copy size={16} style={{ marginRight: '8px' }} />
              Copiar
            </button>
            <button
              className="btn btn-success"
              onClick={downloadCode}
              style={{ flex: 1 }}
            >
              <Download size={16} style={{ marginRight: '8px' }} />
              Descargar
            </button>
          </div>
        )}
      </div>

      {generatedCode && (
        <div style={{ 
          padding: '16px', 
          borderTop: '1px solid #e2e8f0',
          backgroundColor: '#f8fafc',
          maxHeight: '300px',
          overflow: 'auto'
        }}>
          <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '8px' }}>
            Código Generado:
          </h4>
          <pre className="code-block" style={{ fontSize: '11px' }}>
            {generatedCode}
          </pre>
        </div>
      )}
    </div>
  )
}

export default WhatsAppButtonGenerator