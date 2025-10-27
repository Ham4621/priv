import React from 'react';
import { Handle, Position } from 'reactflow';
import './CustomNode.css';

const nodeIcons = {
  message: '💬',
  buttons: '🔘',
  list: '📋',
  condition: '🔀',
  delay: '⏱️',
  api: '🌐'
};

const nodeColors = {
  message: '#4CAF50',
  buttons: '#667eea',
  list: '#FF9800',
  condition: '#9C27B0',
  delay: '#2196F3',
  api: '#F44336'
};

const CustomNode = ({ data, selected }) => {
  const nodeType = data.nodeType || 'message';
  const icon = nodeIcons[nodeType] || '📦';
  const color = nodeColors[nodeType] || '#666';

  return (
    <div className={`custom-node ${selected ? 'selected' : ''}`} style={{ borderColor: color }}>
      <Handle type="target" position={Position.Top} />
      
      <div className="node-header" style={{ background: color }}>
        <span className="node-icon">{icon}</span>
        <span className="node-title">{data.label}</span>
      </div>
      
      <div className="node-body">
        {nodeType === 'message' && (
          <div className="node-preview">
            {data.message || 'Mensaje vacío'}
          </div>
        )}
        
        {nodeType === 'buttons' && (
          <div className="node-preview">
            <div className="preview-message">{data.message || 'Mensaje con botones'}</div>
            <div className="preview-buttons">
              {data.buttons?.map((btn, idx) => (
                <div key={idx} className="preview-btn">{btn.text}</div>
              ))}
            </div>
          </div>
        )}
        
        {nodeType === 'list' && (
          <div className="node-preview">
            📋 Lista con {data.listItems?.length || 0} items
          </div>
        )}
        
        {nodeType === 'condition' && (
          <div className="node-preview">
            Condición: {data.condition || 'Sin definir'}
          </div>
        )}
        
        {nodeType === 'delay' && (
          <div className="node-preview">
            Esperar {data.delay || 1000}ms
          </div>
        )}
        
        {nodeType === 'api' && (
          <div className="node-preview">
            API: {data.apiEndpoint || 'No configurado'}
          </div>
        )}
      </div>
      
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
};

export default CustomNode;
