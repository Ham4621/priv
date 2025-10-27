import React, { useState, useCallback } from 'react';
import { Flow, FlowNode, Button } from '../types/flow';
import { v4 as uuidv4 } from 'uuid';

interface FlowBuilderProps {
  onFlowChange: (flow: Flow) => void;
}

const FlowBuilder: React.FC<FlowBuilderProps> = ({ onFlowChange }) => {
  const [flow, setFlow] = useState<Flow>({
    id: uuidv4(),
    name: 'Nuevo Flujo WhatsApp',
    description: 'Flujo conversacional con botones para WhatsApp',
    startNode: '',
    nodes: [],
    variables: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  });

  const [selectedNode, setSelectedNode] = useState<string | null>(null);

  const addNode = useCallback((type: FlowNode['type']) => {
    const newNode: FlowNode = {
      id: uuidv4(),
      type,
      title: `Nuevo ${type}`,
      content: type === 'message' ? 'Mensaje de ejemplo' : '',
      buttons: type === 'question' ? [] : undefined,
      position: { x: Math.random() * 400, y: Math.random() * 300 }
    };

    const updatedFlow = {
      ...flow,
      nodes: [...flow.nodes, newNode],
      startNode: flow.nodes.length === 0 ? newNode.id : flow.startNode,
      updatedAt: new Date().toISOString()
    };

    setFlow(updatedFlow);
    onFlowChange(updatedFlow);
  }, [flow, onFlowChange]);

  const updateNode = useCallback((nodeId: string, updates: Partial<FlowNode>) => {
    const updatedFlow = {
      ...flow,
      nodes: flow.nodes.map(node => 
        node.id === nodeId ? { ...node, ...updates } : node
      ),
      updatedAt: new Date().toISOString()
    };

    setFlow(updatedFlow);
    onFlowChange(updatedFlow);
  }, [flow, onFlowChange]);

  const addButton = useCallback((nodeId: string) => {
    const node = flow.nodes.find(n => n.id === nodeId);
    if (!node) return;

    const newButton: Button = {
      id: uuidv4(),
      text: 'Nuevo Botón',
      value: 'nuevo_boton',
      type: 'quick_reply'
    };

    updateNode(nodeId, {
      buttons: [...(node.buttons || []), newButton]
    });
  }, [flow.nodes, updateNode]);

  const updateButton = useCallback((nodeId: string, buttonId: string, updates: Partial<Button>) => {
    const node = flow.nodes.find(n => n.id === nodeId);
    if (!node || !node.buttons) return;

    const updatedButtons = node.buttons.map(button =>
      button.id === buttonId ? { ...button, ...updates } : button
    );

    updateNode(nodeId, { buttons: updatedButtons });
  }, [flow.nodes, updateNode]);

  const deleteButton = useCallback((nodeId: string, buttonId: string) => {
    const node = flow.nodes.find(n => n.id === nodeId);
    if (!node || !node.buttons) return;

    const updatedButtons = node.buttons.filter(button => button.id !== buttonId);
    updateNode(nodeId, { buttons: updatedButtons });
  }, [flow.nodes, updateNode]);

  const selectedNodeData = selectedNode ? flow.nodes.find(n => n.id === selectedNode) : null;

  return (
    <div className="flow-builder" style={{ display: 'flex', height: '100vh' }}>
      {/* Panel de herramientas */}
      <div className="toolbar" style={{ width: '250px', padding: '20px', borderRight: '1px solid #ccc' }}>
        <h3>Herramientas</h3>
        <div style={{ marginBottom: '20px' }}>
          <h4>Agregar Nodos</h4>
          <button onClick={() => addNode('message')} style={{ display: 'block', margin: '5px 0', padding: '8px', width: '100%' }}>
            📝 Mensaje
          </button>
          <button onClick={() => addNode('question')} style={{ display: 'block', margin: '5px 0', padding: '8px', width: '100%' }}>
            ❓ Pregunta con Botones
          </button>
          <button onClick={() => addNode('condition')} style={{ display: 'block', margin: '5px 0', padding: '8px', width: '100%' }}>
            🔀 Condición
          </button>
          <button onClick={() => addNode('webhook')} style={{ display: 'block', margin: '5px 0', padding: '8px', width: '100%' }}>
            🔗 Webhook
          </button>
        </div>

        <div>
          <h4>Información del Flujo</h4>
          <input
            type="text"
            value={flow.name}
            onChange={(e) => setFlow({ ...flow, name: e.target.value })}
            placeholder="Nombre del flujo"
            style={{ width: '100%', margin: '5px 0', padding: '5px' }}
          />
          <textarea
            value={flow.description}
            onChange={(e) => setFlow({ ...flow, description: e.target.value })}
            placeholder="Descripción del flujo"
            style={{ width: '100%', margin: '5px 0', padding: '5px', height: '60px' }}
          />
        </div>
      </div>

      {/* Canvas del flujo */}
      <div className="canvas" style={{ flex: 1, padding: '20px', overflow: 'auto' }}>
        <h3>Canvas del Flujo</h3>
        <div style={{ position: 'relative', minHeight: '500px', border: '1px dashed #ccc', padding: '20px' }}>
          {flow.nodes.map(node => (
            <div
              key={node.id}
              onClick={() => setSelectedNode(node.id)}
              style={{
                position: 'absolute',
                left: node.position.x,
                top: node.position.y,
                width: '200px',
                padding: '10px',
                border: selectedNode === node.id ? '2px solid #007bff' : '1px solid #ccc',
                borderRadius: '8px',
                backgroundColor: '#fff',
                cursor: 'pointer',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
              }}
            >
              <div style={{ fontWeight: 'bold', marginBottom: '5px' }}>
                {node.type === 'message' && '📝'} 
                {node.type === 'question' && '❓'} 
                {node.type === 'condition' && '🔀'} 
                {node.type === 'webhook' && '🔗'} 
                {node.title}
              </div>
              <div style={{ fontSize: '12px', color: '#666' }}>
                {node.content && <div>{node.content.substring(0, 50)}...</div>}
                {node.buttons && <div>Botones: {node.buttons.length}</div>}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Panel de propiedades */}
      {selectedNodeData && (
        <div className="properties" style={{ width: '300px', padding: '20px', borderLeft: '1px solid #ccc' }}>
          <h3>Propiedades del Nodo</h3>
          
          <div style={{ marginBottom: '15px' }}>
            <label>Título:</label>
            <input
              type="text"
              value={selectedNodeData.title}
              onChange={(e) => updateNode(selectedNode!, { title: e.target.value })}
              style={{ width: '100%', margin: '5px 0', padding: '5px' }}
            />
          </div>

          {(selectedNodeData.type === 'message' || selectedNodeData.type === 'question') && (
            <div style={{ marginBottom: '15px' }}>
              <label>Contenido:</label>
              <textarea
                value={selectedNodeData.content || ''}
                onChange={(e) => updateNode(selectedNode!, { content: e.target.value })}
                style={{ width: '100%', margin: '5px 0', padding: '5px', height: '80px' }}
              />
            </div>
          )}

          {selectedNodeData.type === 'question' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h4>Botones</h4>
                <button onClick={() => addButton(selectedNode!)} style={{ padding: '5px 10px' }}>
                  + Agregar
                </button>
              </div>
              
              {selectedNodeData.buttons?.map(button => (
                <div key={button.id} style={{ border: '1px solid #eee', padding: '10px', margin: '5px 0', borderRadius: '4px' }}>
                  <input
                    type="text"
                    value={button.text}
                    onChange={(e) => updateButton(selectedNode!, button.id, { text: e.target.value })}
                    placeholder="Texto del botón"
                    style={{ width: '100%', margin: '2px 0', padding: '3px' }}
                  />
                  <input
                    type="text"
                    value={button.value}
                    onChange={(e) => updateButton(selectedNode!, button.id, { value: e.target.value })}
                    placeholder="Valor del botón"
                    style={{ width: '100%', margin: '2px 0', padding: '3px' }}
                  />
                  <select
                    value={button.type || 'quick_reply'}
                    onChange={(e) => updateButton(selectedNode!, button.id, { type: e.target.value as Button['type'] })}
                    style={{ width: '100%', margin: '2px 0', padding: '3px' }}
                  >
                    <option value="quick_reply">Respuesta Rápida</option>
                    <option value="url">URL</option>
                    <option value="phone">Teléfono</option>
                    <option value="postback">Postback</option>
                  </select>
                  <button 
                    onClick={() => deleteButton(selectedNode!, button.id)}
                    style={{ backgroundColor: '#dc3545', color: 'white', padding: '3px 8px', border: 'none', borderRadius: '3px', marginTop: '5px' }}
                  >
                    Eliminar
                  </button>
                </div>
              ))}
            </div>
          )}

          {selectedNodeData.type === 'webhook' && (
            <div style={{ marginBottom: '15px' }}>
              <label>URL del Webhook:</label>
              <input
                type="url"
                value={selectedNodeData.webhookUrl || ''}
                onChange={(e) => updateNode(selectedNode!, { webhookUrl: e.target.value })}
                style={{ width: '100%', margin: '5px 0', padding: '5px' }}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default FlowBuilder;