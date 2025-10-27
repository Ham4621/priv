import React, { useState, useEffect } from 'react';
import useFlowStore from '../store/flowStore';
import './NodeEditor.css';

const NodeEditor = () => {
  const { selectedNode, updateNode } = useFlowStore();
  const [formData, setFormData] = useState(null);

  useEffect(() => {
    if (selectedNode) {
      setFormData({ ...selectedNode.data });
    }
  }, [selectedNode]);

  if (!selectedNode || !formData) {
    return (
      <div className="node-editor-empty">
        <div className="empty-state">
          <span className="empty-icon">👈</span>
          <h3>Selecciona un nodo</h3>
          <p>Haz clic en un nodo del flujo para editar sus propiedades</p>
        </div>
      </div>
    );
  }

  const handleChange = (field, value) => {
    const newData = { ...formData, [field]: value };
    setFormData(newData);
    updateNode(selectedNode.id, { data: newData });
  };

  const handleButtonChange = (index, field, value) => {
    const newButtons = [...(formData.buttons || [])];
    newButtons[index] = { ...newButtons[index], [field]: value };
    handleChange('buttons', newButtons);
  };

  const addButton = () => {
    const newButtons = [...(formData.buttons || []), {
      id: `btn${(formData.buttons?.length || 0) + 1}`,
      text: `Opción ${(formData.buttons?.length || 0) + 1}`,
      payload: `option_${(formData.buttons?.length || 0) + 1}`
    }];
    handleChange('buttons', newButtons);
  };

  const removeButton = (index) => {
    const newButtons = formData.buttons.filter((_, i) => i !== index);
    handleChange('buttons', newButtons);
  };

  const addListItem = () => {
    const newItems = [...(formData.listItems || []), {
      id: `item${(formData.listItems?.length || 0) + 1}`,
      title: `Item ${(formData.listItems?.length || 0) + 1}`,
      description: '',
      payload: `item_${(formData.listItems?.length || 0) + 1}`
    }];
    handleChange('listItems', newItems);
  };

  const handleListItemChange = (index, field, value) => {
    const newItems = [...(formData.listItems || [])];
    newItems[index] = { ...newItems[index], [field]: value };
    handleChange('listItems', newItems);
  };

  const removeListItem = (index) => {
    const newItems = formData.listItems.filter((_, i) => i !== index);
    handleChange('listItems', newItems);
  };

  return (
    <div className="node-editor">
      <div className="editor-header">
        <h2>✏️ Editor de Nodo</h2>
        <span className="node-type-badge">{formData.nodeType}</span>
      </div>

      <div className="editor-form">
        <div className="form-group">
          <label>Etiqueta del Nodo</label>
          <input
            type="text"
            value={formData.label}
            onChange={(e) => handleChange('label', e.target.value)}
            placeholder="Nombre del nodo"
          />
        </div>

        {(formData.nodeType === 'message' || formData.nodeType === 'buttons') && (
          <div className="form-group">
            <label>Mensaje</label>
            <textarea
              value={formData.message}
              onChange={(e) => handleChange('message', e.target.value)}
              placeholder="Escribe tu mensaje aquí..."
              rows={4}
            />
          </div>
        )}

        {formData.nodeType === 'buttons' && (
          <div className="form-section">
            <div className="section-header">
              <h3>🔘 Botones Interactivos</h3>
              <button className="btn-add" onClick={addButton}>+ Agregar Botón</button>
            </div>
            <div className="buttons-list">
              {formData.buttons?.map((button, index) => (
                <div key={button.id} className="button-item">
                  <div className="button-item-header">
                    <span>Botón {index + 1}</span>
                    <button 
                      className="btn-remove"
                      onClick={() => removeButton(index)}
                    >
                      ✕
                    </button>
                  </div>
                  <input
                    type="text"
                    placeholder="Texto del botón"
                    value={button.text}
                    onChange={(e) => handleButtonChange(index, 'text', e.target.value)}
                  />
                  <input
                    type="text"
                    placeholder="Payload (valor de respuesta)"
                    value={button.payload}
                    onChange={(e) => handleButtonChange(index, 'payload', e.target.value)}
                  />
                </div>
              ))}
            </div>
            <div className="info-box">
              ℹ️ Los botones interactivos son compatibles con WhatsApp Business API
            </div>
          </div>
        )}

        {formData.nodeType === 'list' && (
          <div className="form-section">
            <div className="section-header">
              <h3>📋 Items de Lista</h3>
              <button className="btn-add" onClick={addListItem}>+ Agregar Item</button>
            </div>
            <div className="form-group">
              <label>Mensaje de Introducción</label>
              <textarea
                value={formData.message || ''}
                onChange={(e) => handleChange('message', e.target.value)}
                placeholder="Texto que aparece antes de la lista"
                rows={2}
              />
            </div>
            <div className="buttons-list">
              {formData.listItems?.map((item, index) => (
                <div key={item.id} className="button-item">
                  <div className="button-item-header">
                    <span>Item {index + 1}</span>
                    <button 
                      className="btn-remove"
                      onClick={() => removeListItem(index)}
                    >
                      ✕
                    </button>
                  </div>
                  <input
                    type="text"
                    placeholder="Título"
                    value={item.title}
                    onChange={(e) => handleListItemChange(index, 'title', e.target.value)}
                  />
                  <input
                    type="text"
                    placeholder="Descripción"
                    value={item.description}
                    onChange={(e) => handleListItemChange(index, 'description', e.target.value)}
                  />
                  <input
                    type="text"
                    placeholder="Payload"
                    value={item.payload}
                    onChange={(e) => handleListItemChange(index, 'payload', e.target.value)}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {formData.nodeType === 'condition' && (
          <div className="form-group">
            <label>Condición (JavaScript)</label>
            <textarea
              value={formData.condition}
              onChange={(e) => handleChange('condition', e.target.value)}
              placeholder="ej: input === 'si' || input.includes('sí')"
              rows={3}
            />
            <div className="info-box">
              ℹ️ Usa 'input' para referenciar la respuesta del usuario
            </div>
          </div>
        )}

        {formData.nodeType === 'delay' && (
          <div className="form-group">
            <label>Tiempo de Espera (milisegundos)</label>
            <input
              type="number"
              value={formData.delay}
              onChange={(e) => handleChange('delay', parseInt(e.target.value))}
              placeholder="1000"
            />
            <div className="info-box">
              ℹ️ 1000ms = 1 segundo
            </div>
          </div>
        )}

        {formData.nodeType === 'api' && (
          <>
            <div className="form-group">
              <label>Endpoint de API</label>
              <input
                type="text"
                value={formData.apiEndpoint || ''}
                onChange={(e) => handleChange('apiEndpoint', e.target.value)}
                placeholder="https://api.ejemplo.com/endpoint"
              />
            </div>
            <div className="form-group">
              <label>Método HTTP</label>
              <select
                value={formData.apiMethod || 'GET'}
                onChange={(e) => handleChange('apiMethod', e.target.value)}
              >
                <option value="GET">GET</option>
                <option value="POST">POST</option>
                <option value="PUT">PUT</option>
                <option value="DELETE">DELETE</option>
              </select>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default NodeEditor;
