import React, { useCallback, useState } from 'react';
import ReactFlow, {
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Panel
} from 'reactflow';
import 'reactflow/dist/style.css';
import useFlowStore from '../store/flowStore';
import CustomNode from './CustomNode';
import './FlowBuilder.css';

const nodeTypes = {
  custom: CustomNode
};

const FlowBuilder = () => {
  const { nodes, edges, setNodes, setEdges, addNode, setSelectedNode } = useFlowStore();
  const [reactFlowNodes, setReactFlowNodes, onNodesChange] = useNodesState(nodes);
  const [reactFlowEdges, setReactFlowEdges, onEdgesChange] = useEdgesState(edges);
  const [nodeIdCounter, setNodeIdCounter] = useState(1);

  const onConnect = useCallback((params) => {
    const newEdge = { ...params, id: `e${params.source}-${params.target}` };
    setReactFlowEdges((eds) => addEdge(newEdge, eds));
    setEdges(addEdge(newEdge, edges));
  }, [edges, setEdges, setReactFlowEdges]);

  const onNodeClick = useCallback((event, node) => {
    setSelectedNode(node);
  }, [setSelectedNode]);

  const createNode = (type) => {
    const newNode = {
      id: `node_${nodeIdCounter}`,
      type: 'custom',
      position: { 
        x: Math.random() * 400 + 100, 
        y: Math.random() * 300 + 100 
      },
      data: {
        label: `${type} ${nodeIdCounter}`,
        nodeType: type,
        message: '',
        buttons: type === 'buttons' ? [
          { id: 'btn1', text: 'Opción 1', payload: 'option_1' },
          { id: 'btn2', text: 'Opción 2', payload: 'option_2' }
        ] : [],
        listItems: type === 'list' ? [] : [],
        condition: type === 'condition' ? '' : null,
        delay: type === 'delay' ? 1000 : null,
        apiEndpoint: type === 'api' ? '' : null
      }
    };

    addNode(newNode);
    setReactFlowNodes((nds) => [...nds, newNode]);
    setNodes([...nodes, newNode]);
    setNodeIdCounter(nodeIdCounter + 1);
  };

  React.useEffect(() => {
    setReactFlowNodes(nodes);
  }, [nodes, setReactFlowNodes]);

  React.useEffect(() => {
    setReactFlowEdges(edges);
  }, [edges, setReactFlowEdges]);

  return (
    <div className="flow-builder">
      <ReactFlow
        nodes={reactFlowNodes}
        edges={reactFlowEdges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        nodeTypes={nodeTypes}
        fitView
      >
        <Panel position="top-left" className="node-panel">
          <div className="node-palette">
            <h3>🎨 Agregar Nodos</h3>
            <button onClick={() => createNode('message')} className="palette-btn">
              💬 Mensaje de Texto
            </button>
            <button onClick={() => createNode('buttons')} className="palette-btn primary">
              🔘 Botones WhatsApp
            </button>
            <button onClick={() => createNode('list')} className="palette-btn">
              📋 Lista WhatsApp
            </button>
            <button onClick={() => createNode('condition')} className="palette-btn">
              🔀 Condición
            </button>
            <button onClick={() => createNode('delay')} className="palette-btn">
              ⏱️ Espera/Delay
            </button>
            <button onClick={() => createNode('api')} className="palette-btn">
              🌐 Llamada API
            </button>
          </div>
        </Panel>
        <Controls />
        <MiniMap />
        <Background variant="dots" gap={12} size={1} />
      </ReactFlow>
    </div>
  );
};

export default FlowBuilder;
