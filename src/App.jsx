import React, { useState, useCallback, useRef } from 'react'
import ReactFlow, {
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  ReactFlowProvider,
  Panel,
} from 'reactflow'
import 'reactflow/dist/style.css'
import FlowBuilder from './components/FlowBuilder'
import NodeEditor from './components/NodeEditor'
import N8NExporter from './components/N8NExporter'
import WhatsAppButtonGenerator from './components/WhatsAppButtonGenerator'

const initialNodes = [
  {
    id: '1',
    type: 'start',
    position: { x: 250, y: 25 },
    data: { label: 'Inicio' },
  },
]

const initialEdges = []

function App() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges)
  const [selectedNode, setSelectedNode] = useState(null)
  const [showExporter, setShowExporter] = useState(false)
  const [showWhatsAppGenerator, setShowWhatsAppGenerator] = useState(false)

  const onConnect = useCallback(
    (params) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  )

  const onNodeClick = useCallback((event, node) => {
    setSelectedNode(node)
  }, [])

  const onPaneClick = useCallback(() => {
    setSelectedNode(null)
  }, [])

  return (
    <div style={{ height: '100vh', display: 'flex' }}>
      <div style={{ flex: 1 }}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={onNodeClick}
          onPaneClick={onPaneClick}
          fitView
        >
          <Controls />
          <MiniMap />
          <Background variant="dots" gap={12} size={1} />
          <Panel position="top-left">
            <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
              <button
                className="btn"
                onClick={() => setShowExporter(!showExporter)}
              >
                {showExporter ? 'Ocultar' : 'Mostrar'} Exportador N8N
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => setShowWhatsAppGenerator(!showWhatsAppGenerator)}
              >
                {showWhatsAppGenerator ? 'Ocultar' : 'Mostrar'} Generador WhatsApp
              </button>
            </div>
            <FlowBuilder
              nodes={nodes}
              setNodes={setNodes}
              edges={edges}
              setEdges={setEdges}
            />
          </Panel>
        </ReactFlow>
      </div>
      
      {selectedNode && (
        <div style={{ width: '350px', borderLeft: '1px solid #e2e8f0' }}>
          <NodeEditor
            node={selectedNode}
            setNodes={setNodes}
            onClose={() => setSelectedNode(null)}
          />
        </div>
      )}

      {showExporter && (
        <div style={{ width: '400px', borderLeft: '1px solid #e2e8f0' }}>
          <N8NExporter nodes={nodes} edges={edges} />
        </div>
      )}

      {showWhatsAppGenerator && (
        <div style={{ width: '400px', borderLeft: '1px solid #e2e8f0' }}>
          <WhatsAppButtonGenerator />
        </div>
      )}
    </div>
  )
}

export default function AppWithProvider() {
  return (
    <ReactFlowProvider>
      <App />
    </ReactFlowProvider>
  )
}