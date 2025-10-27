import { create } from 'zustand';

const useFlowStore = create((set, get) => ({
  nodes: [],
  edges: [],
  selectedNode: null,

  addNode: (node) => set((state) => ({
    nodes: [...state.nodes, node]
  })),

  updateNode: (nodeId, updates) => set((state) => ({
    nodes: state.nodes.map(node => 
      node.id === nodeId ? { ...node, ...updates } : node
    )
  })),

  deleteNode: (nodeId) => set((state) => ({
    nodes: state.nodes.filter(node => node.id !== nodeId),
    edges: state.edges.filter(edge => 
      edge.source !== nodeId && edge.target !== nodeId
    )
  })),

  addEdge: (edge) => set((state) => ({
    edges: [...state.edges, edge]
  })),

  setNodes: (nodes) => set({ nodes }),
  setEdges: (edges) => set({ edges }),
  setSelectedNode: (node) => set({ selectedNode: node }),

  clearFlow: () => set({ nodes: [], edges: [], selectedNode: null }),

  getFlowData: () => {
    const state = get();
    return {
      nodes: state.nodes,
      edges: state.edges
    };
  }
}));

export default useFlowStore;
