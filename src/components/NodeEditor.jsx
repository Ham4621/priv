import React, { useState, useEffect } from 'react'
import { X, Plus, Trash2 } from 'lucide-react'

function NodeEditor({ node, setNodes, onClose }) {
  const [formData, setFormData] = useState({
    label: node.data.label || '',
    content: node.data.content || '',
    buttons: node.data.buttons || []
  })

  useEffect(() => {
    setFormData({
      label: node.data.label || '',
      content: node.data.content || '',
      buttons: node.data.buttons || []
    })
  }, [node])

  const updateNode = (updates) => {
    setNodes(nds => 
      nds.map(n => 
        n.id === node.id 
          ? { ...n, data: { ...n.data, ...updates } }
          : n
      )
    )
  }

  const handleSave = () => {
    updateNode(formData)
  }

  const addButton = () => {
    const newButton = {
      id: `btn-${Date.now()}`,
      text: 'Nuevo Botón',
      action: 'message',
      value: ''
    }
    setFormData(prev => ({
      ...prev,
      buttons: [...prev.buttons, newButton]
    }))
  }

  const updateButton = (buttonId, updates) => {
    setFormData(prev => ({
      ...prev,
      buttons: prev.buttons.map(btn => 
        btn.id === buttonId ? { ...btn, ...updates } : btn
      )
    }))
  }

  const removeButton = (buttonId) => {
    setFormData(prev => ({
      ...prev,
      buttons: prev.buttons.filter(btn => btn.id !== buttonId)
    }))
  }

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ 
        padding: '16px', 
        borderBottom: '1px solid #e2e8f0',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <h3 style={{ fontSize: '16px', fontWeight: '600' }}>
          Editar Nodo: {node.type}
        </h3>
        <button
          onClick={onClose}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: '4px'
          }}
        >
          <X size={20} />
        </button>
      </div>

      <div style={{ padding: '16px', flex: 1, overflow: 'auto' }}>
        <div style={{ marginBottom: '16px' }}>
          <label className="label">Etiqueta del Nodo</label>
          <input
            className="input"
            value={formData.label}
            onChange={(e) => setFormData(prev => ({ ...prev, label: e.target.value }))}
            placeholder="Nombre del nodo"
          />
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label className="label">Contenido del Mensaje</label>
          <textarea
            className="textarea"
            value={formData.content}
            onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
            placeholder="Escribe el contenido del mensaje aquí..."
            rows={4}
          />
        </div>

        {node.type === 'whatsapp' && (
          <div style={{ marginBottom: '16px' }}>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              marginBottom: '8px'
            }}>
              <label className="label">Botones de WhatsApp</label>
              <button
                className="btn btn-secondary"
                onClick={addButton}
                style={{ padding: '4px 8px', fontSize: '12px' }}
              >
                <Plus size={14} style={{ marginRight: '4px' }} />
                Agregar
              </button>
            </div>

            {formData.buttons.map((button, index) => (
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
                    onClick={() => removeButton(button.id)}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: '#ef4444'
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>

                <div style={{ marginBottom: '8px' }}>
                  <label style={{ fontSize: '12px', color: '#374151' }}>Texto del Botón</label>
                  <input
                    className="input"
                    value={button.text}
                    onChange={(e) => updateButton(button.id, { text: e.target.value })}
                    placeholder="Texto del botón"
                    style={{ fontSize: '12px' }}
                  />
                </div>

                <div style={{ marginBottom: '8px' }}>
                  <label style={{ fontSize: '12px', color: '#374151' }}>Acción</label>
                  <select
                    className="input"
                    value={button.action}
                    onChange={(e) => updateButton(button.id, { action: e.target.value })}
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
                    onChange={(e) => updateButton(button.id, { value: e.target.value })}
                    placeholder="Valor de la acción"
                    style={{ fontSize: '12px' }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        <button
          className="btn btn-success"
          onClick={handleSave}
          style={{ width: '100%' }}
        >
          Guardar Cambios
        </button>
      </div>
    </div>
  )
}

export default NodeEditor