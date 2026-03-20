export type KanbanStatus = 'SITE NOVO' | 'EM ANDAMENTO' | 'PRÉVIA ENVIADA' | 'ALTERAÇÕES' | 'INTEGRAÇÕES' | 'ENTREGUE';

export interface FormField {
  id: string;
  label: string;
  type: 'short-text' | 'long-text' | 'number' | 'checkbox' | 'image-upload' | 'select' | 'section';
  required: boolean;
  options?: string[]; // Used only when type is 'select'
  placeholder?: string;
  description?: string; // Subtitle shown below the label
  value?: string | number | boolean | string[];
}

export interface FormBranding {
  title?: string;
  logoUrl?: string; // We'll keep branding options optional 
  backgroundColor?: string;
  headerColor?: string; // Color for the top banner where the logo goes
  description?: string; // Text shown right below the title
}

export interface FormTemplate {
  id: string;
  name: string;
  fields: FormField[];
  branding?: FormBranding;
  createdAt: string;
}

export interface Demand {
  id: string;
  clientName: string;
  status: KanbanStatus;
  submittedAt: string;
  formId: string;
  fields: FormField[];
  attachments: number;
}

export const KANBAN_COLUMNS: { status: KanbanStatus; colorVar: string }[] = [
  { status: 'SITE NOVO', colorVar: 'kanban-new' },
  { status: 'EM ANDAMENTO', colorVar: 'kanban-progress' },
  { status: 'PRÉVIA ENVIADA', colorVar: 'kanban-preview' },
  { status: 'ALTERAÇÕES', colorVar: 'kanban-changes' },
  { status: 'INTEGRAÇÕES', colorVar: 'kanban-integrations' },
  { status: 'ENTREGUE', colorVar: 'kanban-delivered' },
];

export const mockFormTemplates: FormTemplate[] = [
  {
    id: 'form-1',
    name: 'Formulário Site Novo',
    createdAt: '2026-03-01',
    fields: [
      { id: 'f1', label: 'Você já criou nosso acesso ao painel da Bagy?', type: 'short-text', required: true },
      { id: 'f2', label: 'Nome da Empresa', type: 'short-text', required: true },
      { id: 'f3', label: 'CNPJ', type: 'short-text', required: true },
      { id: 'f4', label: 'Telefone para Contato', type: 'short-text', required: true },
      { id: 'f5', label: 'Email de Atendimento', type: 'short-text', required: true },
      { id: 'f6', label: 'Já Possui Loja Online?', type: 'short-text', required: true },
      { id: 'f7', label: 'Redes Sociais', type: 'long-text', required: false },
      { id: 'f8', label: 'Site de Referência 1', type: 'short-text', required: false },
      { id: 'f9', label: 'Descreva em poucas palavras o que gostou do Site 1', type: 'long-text', required: false },
      { id: 'f10', label: 'Site de Referência 2', type: 'short-text', required: false },
      { id: 'f11', label: 'Descreva em poucas palavras o que gostou do Site 2', type: 'long-text', required: false },
      { id: 'f12', label: 'Qual o Primeiro Banner?', type: 'number', required: false },
      { id: 'f13', label: 'Informações Adicionais', type: 'long-text', required: false },
      { id: 'f14', label: 'Chamada do Banner', type: 'short-text', required: false },
      { id: 'f15', label: 'Imagem do Banner', type: 'image-upload', required: false },
      { id: 'f16', label: 'Categorias (até 5)', type: 'long-text', required: false },
      { id: 'f17', label: 'Aceita os termos?', type: 'checkbox', required: true },
    ],
  },
];

export const mockDemands: Demand[] = [
  {
    id: 'd1', clientName: 'Akazzo', status: 'SITE NOVO', submittedAt: '2026-03-03', formId: 'form-1', attachments: 9,
    fields: [
      { id: 'f1', label: 'Você já criou nosso acesso ao painel da Bagy?', type: 'short-text', required: true, value: 'Já criei' },
      { id: 'f3', label: 'CNPJ', type: 'short-text', required: true, value: '18530023000173' },
      { id: 'f4', label: 'Telefone para Contato', type: 'short-text', required: true, value: '+55 18 99747 0526' },
      { id: 'f5', label: 'Email de Atendimento', type: 'short-text', required: true, value: 'robsonakazzo2@icloud.com' },
      { id: 'f6', label: 'Já Possui Loja Online?', type: 'short-text', required: true, value: 'Não' },
      { id: 'f7', label: 'Redes Sociais', type: 'long-text', required: false, value: 'Instagram: https://www.instagram.com/akazzoloja' },
      { id: 'f8', label: 'Site de Referência 1', type: 'short-text', required: false, value: 'www.yoficial.com.br' },
      { id: 'f9', label: 'Descreva em poucas palavras o que gostou do Site 1', type: 'long-text', required: false, value: 'Gosto da simplicidade do site, algo fácil e direto, gostei da roleta com desconto' },
      { id: 'f14', label: 'Chamada do Banner', type: 'short-text', required: false, value: 'Frete Grátis a partir de R$200' },
      { id: 'f16', label: 'Categorias', type: 'long-text', required: false, value: 'Categoria 1: Vestidos Longos\nCategoria 2: Acessórios' },
    ],
  },
  {
    id: 'd2', clientName: 'OH JEANS!', status: 'SITE NOVO', submittedAt: '2026-03-03', formId: 'form-1', attachments: 6,
    fields: [
      { id: 'f1', label: 'Nome da Empresa', type: 'short-text', required: true, value: 'OH JEANS!' },
    ],
  },
  {
    id: 'd3', clientName: 'FruiVita Store', status: 'SITE NOVO', submittedAt: '2026-03-03', formId: 'form-1', attachments: 9,
    fields: [
      { id: 'f1', label: 'Nome da Empresa', type: 'short-text', required: true, value: 'FruiVita Store' },
    ],
  },
  {
    id: 'd4', clientName: 'Loja e brechó Balaio', status: 'SITE NOVO', submittedAt: '2026-03-04', formId: 'form-1', attachments: 15,
    fields: [
      { id: 'f1', label: 'Nome da Empresa', type: 'short-text', required: true, value: 'Loja e brechó Balaio' },
    ],
  },
  {
    id: 'd5', clientName: 'CANASTREI', status: 'EM ANDAMENTO', submittedAt: '2026-02-23', formId: 'form-1', attachments: 9,
    fields: [
      { id: 'f1', label: 'Nome da Empresa', type: 'short-text', required: true, value: 'CANASTREI' },
    ],
  },
  {
    id: 'd6', clientName: 'Papelaria Lê Vip', status: 'EM ANDAMENTO', submittedAt: '2026-02-25', formId: 'form-1', attachments: 9,
    fields: [
      { id: 'f1', label: 'Nome da Empresa', type: 'short-text', required: true, value: 'Papelaria Lê Vip' },
    ],
  },
  {
    id: 'd7', clientName: 'Vitta gummy', status: 'PRÉVIA ENVIADA', submittedAt: '2026-02-06', formId: 'form-1', attachments: 15,
    fields: [
      { id: 'f1', label: 'Nome da Empresa', type: 'short-text', required: true, value: 'Vitta gummy' },
    ],
  },
  {
    id: 'd8', clientName: 'Óticas DUDAMILA', status: 'PRÉVIA ENVIADA', submittedAt: '2026-02-24', formId: 'form-1', attachments: 8,
    fields: [
      { id: 'f1', label: 'Nome da Empresa', type: 'short-text', required: true, value: 'Óticas DUDAMILA' },
    ],
  },
  {
    id: 'd9', clientName: 'Kasulo Store', status: 'ALTERAÇÕES', submittedAt: '2026-02-19', formId: 'form-1', attachments: 5,
    fields: [
      { id: 'f1', label: 'Nome da Empresa', type: 'short-text', required: true, value: 'Kasulo Store' },
    ],
  },
  {
    id: 'd10', clientName: 'Fest Haus', status: 'INTEGRAÇÕES', submittedAt: '2026-02-26', formId: 'form-1', attachments: 10,
    fields: [
      { id: 'f1', label: 'Nome da Empresa', type: 'short-text', required: true, value: 'Fest Haus' },
    ],
  },
  {
    id: 'd11', clientName: 'SANVI', status: 'ENTREGUE', submittedAt: '2026-02-27', formId: 'form-1', attachments: 7,
    fields: [
      { id: 'f1', label: 'Nome da Empresa', type: 'short-text', required: true, value: 'SANVI' },
    ],
  },
];
