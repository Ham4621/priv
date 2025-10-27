// Tipos para definir flujos conversacionales estilo Lucidbot
export interface FlowNode {
  id: string;
  type: 'message' | 'question' | 'condition' | 'action' | 'webhook';
  title: string;
  content?: string;
  buttons?: Button[];
  conditions?: Condition[];
  nextNode?: string;
  webhookUrl?: string;
  position: { x: number; y: number };
}

export interface Button {
  id: string;
  text: string;
  value: string;
  nextNode?: string;
  type?: 'quick_reply' | 'url' | 'phone' | 'postback';
  url?: string;
  phoneNumber?: string;
}

export interface Condition {
  field: string;
  operator: 'equals' | 'contains' | 'not_equals' | 'greater_than' | 'less_than';
  value: string;
  nextNode: string;
}

export interface Flow {
  id: string;
  name: string;
  description: string;
  startNode: string;
  nodes: FlowNode[];
  variables: Variable[];
  createdAt: string;
  updatedAt: string;
}

export interface Variable {
  name: string;
  type: 'string' | 'number' | 'boolean';
  defaultValue?: any;
  description?: string;
}

export interface LucidBotExport {
  version: string;
  flows: Flow[];
  metadata: {
    exportedAt: string;
    exportedBy: string;
    platform: 'whatsapp' | 'telegram' | 'messenger';
  };
}

export interface N8NNode {
  id: string;
  name: string;
  type: string;
  typeVersion: number;
  position: [number, number];
  parameters: Record<string, any>;
  credentials?: Record<string, any>;
}

export interface N8NWorkflow {
  name: string;
  nodes: N8NNode[];
  connections: Record<string, any>;
  settings: {
    executionOrder: string;
  };
}