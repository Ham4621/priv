import React, { useState } from 'react'
import { Plus, MessageSquare, Bot, Phone, Database, Code } from 'lucide-react'

const nodeTypes = [
  { type: 'message', label: 'Mensaje', icon: MessageSquare, color: '#3b82f6' },
  { type: 'bot', label: 'Bot', icon: Bot, color: '#10b981' },
  { type: 'whatsapp', label: 'WhatsApp', icon: Phone, color: '#25d366' },
  { type: 'database', label: 'Base de Datos', icon: Database, color: '#8b5cf6' },
  { type: 'code', label: 'Código', icon: Code, color: '#f59e0b' },
]

function FlowBuilder({ nodes, setNodes, edges, setEdges }) {
  const [isOpen, setIsOpen] = useState(false)

  const addNode = (type) => {
    const newNode = {
      id: `${type}-${Date.now()}`,
      type: type,
      position: { 
        x: Math.random() * 400 + 100, 
        y: Math.random() * 300 + 100 
      },
      data: { 
        label: `${type.charAt(0).toUpperCase() + type.slice(1)}`,
        content: '',
        buttons: type === 'whatsapp' ? [] : undefined
      },
    }
    setNodes(nds => [...nds, newNode])
    setIsOpen(false)
  }

  return (
    <div className="panel">
      <h3 style={{ marginBottom: '12px', fontSize: '16px', fontWeight: '600' }}>
        Constructor de Flujo
      </h3>
      
      <button
        className="btn"
        onClick={() => setIsOpen(!isOpen)}
        style={{ width: '100%', marginBottom: '8px' }}
      >
        <Plus size={16} style={{ marginRight: '8px' }} />
        Agregar Nodo
      </button>

      {isOpen && (
        <div style={{ 
          border: '1px solid #e2e8f0', 
          borderRadius: '6px', 
          padding: '8px',
          backgroundColor: '#f8fafc'
        }}>
          {nodeTypes.map(({ type, label, icon: Icon, color }) => (
            <button
              key={type}
              onClick={() => addNode(type)}
              style={{
                width: '100%',
                padding: '8px 12px',
                margin: '2px 0',
                border: '1px solid #e2e8f0',
                borderRadius: '4px',
                background: 'white',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                fontSize: '14px',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = '#f1f5f9'
                e.target.style.borderColor = color
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = 'white'
                e.target.style.borderColor = '#e2e8f0'
              }}
            >
              <Icon size={16} style={{ marginRight: '8px', color }} />
              {label}
            </button>
          ))}
        </div>
      )}

      <div style={{ marginTop: '12px', fontSize: '12px', color: '#6b7280' }}>
        <div>Nodos: {nodes.length}</div>
        <div>Conexiones: {edges.length}</div>
      </div>
    </div>
  )
}

export default FlowBuilder