import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, GripVertical, Trash2, FileText, Copy, Eye, Pencil, CopyPlus } from 'lucide-react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import type { FormField, FormTemplate, FormBranding } from '@/lib/mockData';
import { toast } from 'sonner';

const fieldTypeLabels: Record<FormField['type'], string> = {
  'section': 'Título de Seção (Divisor)',
  'short-text': 'Texto Curto',
  'long-text': 'Texto Longo',
  'number': 'Número',
  'checkbox': 'Checkbox',
  'image-upload': 'Upload de Imagem',
  'select': 'Caixa de Seleção (Dropdown)',
};

interface FormBuilderProps {
  templates: FormTemplate[];
  onSave: (template: FormTemplate) => void;
  onDelete?: (templateId: string) => void;
}

const FormBuilder = ({ templates, onSave, onDelete }: FormBuilderProps) => {
  const [open, setOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewTemplate, setPreviewTemplate] = useState<FormTemplate | null>(null);
  const [formName, setFormName] = useState('');
  const [branding, setBranding] = useState<FormBranding>({ backgroundColor: '#111111', title: 'Onboarding - Projeto Lançamento Bagy' });
  const [fields, setFields] = useState<FormField[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
      setFormName('');
      setBranding({ backgroundColor: '#111111', title: 'Onboarding - Projeto Lançamento Bagy' });
      setFields([]);
      setEditingId(null);
    }
    setOpen(isOpen);
  };

  const handleEdit = (template: FormTemplate) => {
    setFormName(template.name);
    setBranding(template.branding || { backgroundColor: '#111111', title: 'Onboarding - Projeto Lançamento Bagy' });
    setFields(template.fields);
    setEditingId(template.id);
    setOpen(true);
  };

  const onDragEnd = (result: any) => {
    if (!result.destination) return;

    const newFields = Array.from(fields);
    const [reorderedItem] = newFields.splice(result.source.index, 1);
    newFields.splice(result.destination.index, 0, reorderedItem);

    setFields(newFields);
  };

  const addField = () => {
    setFields([
      ...fields,
      {
        id: `field-${Date.now()}`,
        label: '',
        type: 'short-text',
        required: false,
      },
    ]);
  };

  const updateField = (index: number, updates: Partial<FormField>) => {
    setFields(fields.map((f, i) => (i === index ? { ...f, ...updates } : f)));
  };

  const removeField = (index: number) => {
    setFields(fields.filter((_, i) => i !== index));
  };

  const handleSave = () => {
    if (!formName.trim()) {
      toast.error('Digite um nome para o formulário');
      return;
    }
    if (fields.length === 0) {
      toast.error('Adicione pelo menos um campo');
      return;
    }
    if (fields.some(f => !f.label.trim())) {
      toast.error('Todos os campos precisam ter um label');
      return;
    }
    const template: FormTemplate = {
      id: editingId || `form-${Date.now()}`,
      name: formName,
      fields,
      branding,
      createdAt: new Date().toISOString().split('T')[0],
    };
    onSave(template);
    setFormName('');
    setBranding({ backgroundColor: '#111111', title: 'Onboarding - Projeto Lançamento Bagy' });
    setFields([]);
    setEditingId(null);
    setOpen(false);
    toast.success(editingId ? 'Formulário atualizado com sucesso!' : 'Formulário criado com sucesso!');
  };

  const handleDuplicate = (template: FormTemplate) => {
    const duplicatedTemplate: FormTemplate = {
      ...template,
      id: `form-${Date.now()}`,
      name: `${template.name} (Cópia)`,
      createdAt: new Date().toISOString().split('T')[0],
      // Deep copy fields to prevent reference issues if needed, though they are value objects here
      fields: template.fields.map(f => ({ ...f, id: `field-${Math.random().toString(36).substr(2, 9)}` }))
    };
    onSave(duplicatedTemplate);
  };

  const handlePreview = (template: FormTemplate) => {
    setPreviewTemplate(template);
    setPreviewOpen(true);
  };

  const copyLink = (templateId: string) => {
    const url = `${window.location.origin}/form/${templateId}`;
    navigator.clipboard.writeText(url);
    toast.success('Link copiado!');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Formulários</h2>
        <Dialog open={open} onOpenChange={handleOpenChange} modal={false}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus className="w-4 h-4 mr-1" /> Novo Formulário
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto bg-card border-border">
            <DialogHeader>
              <DialogTitle>{editingId ? 'Editar Formulário' : 'Criar Formulário'}</DialogTitle>
            </DialogHeader>

            <div className="space-y-4 mt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Nome do Formulário (Interno)</Label>
                  <Input
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="Ex: Formulário Site Novo"
                    className="bg-secondary border-border mt-1"
                  />
                </div>
                <div>
                  <Label>Cor de Fundo (Público)</Label>
                  <div className="flex gap-2 mt-1">
                    <Input
                      type="color"
                      value={branding.backgroundColor}
                      onChange={(e) => setBranding({ ...branding, backgroundColor: e.target.value })}
                      className="w-12 h-10 p-1 bg-secondary border-border cursor-pointer"
                    />
                    <Input
                      value={branding.backgroundColor}
                      onChange={(e) => setBranding({ ...branding, backgroundColor: e.target.value })}
                      placeholder="#111111"
                      className="bg-secondary border-border flex-1 uppercase"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Título Principal (Público)</Label>
                  <Input
                    value={branding.title}
                    onChange={(e) => setBranding({ ...branding, title: e.target.value })}
                    placeholder="Ex: Onboarding Especial do Cliente"
                    className="bg-secondary border-border mt-1"
                  />
                </div>
                <div>
                  <Label>Cor do Cabeçalho (Público)</Label>
                  <div className="flex gap-2 mt-1">
                    <Input
                      type="color"
                      value={branding.headerColor || '#f62c82'}
                      onChange={(e) => setBranding({ ...branding, headerColor: e.target.value })}
                      className="w-12 h-10 p-1 bg-secondary border-border cursor-pointer"
                    />
                    <Input
                      value={branding.headerColor || '#f62c82'}
                      onChange={(e) => setBranding({ ...branding, headerColor: e.target.value })}
                      placeholder="#f62c82"
                      className="bg-secondary border-border flex-1 uppercase"
                    />
                  </div>
                </div>
              </div>

              <div>
                <Label>Texto Descritivo Principal (Público)</Label>
                <textarea
                  value={branding.description || ''}
                  onChange={(e) => setBranding({ ...branding, description: e.target.value })}
                  placeholder="Ex: Nós estamos muito felizes em ter você como parceiro nesse projeto..."
                  className="w-full rounded-md bg-secondary border border-border mt-1 p-3 text-sm min-h-[100px] resize-none focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>              <div>
                <Label>Link da Logo Visual (Público)</Label>
                <Input
                  value={branding.logoUrl || ''}
                  onChange={(e) => setBranding({ ...branding, logoUrl: e.target.value })}
                  placeholder="https://suasite.com/logo.png"
                  className="bg-secondary border-border mt-1"
                />
              </div>

              <div className="space-y-3">
                <Label>Campos</Label>
                <DragDropContext onDragEnd={onDragEnd}>
                  <Droppable droppableId="fields-list">
                    {(provided) => (
                      <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-3">
                        {fields.map((field, index) => (
                          <Draggable key={field.id} draggableId={field.id} index={index}>
                            {(provided) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                className="flex items-start gap-2 bg-secondary/50 rounded-lg p-3"
                              >
                                <div {...provided.dragHandleProps} className="mt-2.5">
                                  <GripVertical className="w-4 h-4 text-muted-foreground flex-shrink-0 cursor-grab active:cursor-grabbing" />
                                </div>
                                <div className="flex-1 space-y-2">
                                  <Input
                                    value={field.label}
                                    onChange={(e) => updateField(index, { label: e.target.value })}
                                    placeholder={field.type === 'section' ? "Título da Seção (Ex: SOBRE SUA MARCA)" : "Label do campo"}
                                    className="bg-secondary border-border"
                                  />
                                  <div className="flex items-center gap-3">
                                    <Select
                                      value={field.type}
                                      onValueChange={(v) => updateField(index, { type: v as FormField['type'], required: v === 'section' ? false : field.required })}
                                    >
                                      <SelectTrigger className="w-[200px] bg-secondary border-border">
                                        <SelectValue />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {Object.entries(fieldTypeLabels).map(([value, label]) => (
                                          <SelectItem key={value} value={value}>{label}</SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                    {field.type !== 'section' && (
                                      <div className="flex items-center gap-2">
                                        <Switch
                                          checked={field.required}
                                          onCheckedChange={(v) => updateField(index, { required: v })}
                                        />
                                        <span className="text-xs text-muted-foreground">Obrigatório</span>
                                      </div>
                                    )}
                                  </div>
                                  <Input
                                    value={field.description || ''}
                                    onChange={(e) => updateField(index, { description: e.target.value })}
                                    placeholder={field.type === 'section' ? "Subtítulo da Seção (Opcional)" : "Subtítulo da pergunta (Opcional)"}
                                    className="bg-secondary/50 border-border text-xs"
                                  />
                                  {(field.type === 'short-text' || field.type === 'long-text' || field.type === 'number') && (
                                    <Input
                                      value={field.placeholder || ''}
                                      onChange={(e) => updateField(index, { placeholder: e.target.value })}
                                      placeholder='Texto de dica, ex: "Sua resposta..."'
                                      className="bg-secondary/50 border-border text-xs"
                                    />
                                  )}
                                  {(field.type === 'select' || field.type === 'checkbox') && (
                                    <div className="mt-2">
                                      <Input
                                        className="bg-secondary border-border text-sm"
                                        placeholder="Opções separadas por vírgula (Ex: Opção A, Opção B, Opção C)"
                                        value={field.options?.join(', ') || ''}
                                        onChange={(e) => updateField(index, { options: e.target.value.split(',').map(o => o.trim()).filter(Boolean) })}
                                      />
                                    </div>
                                  )}
                                </div>
                                <Button variant="ghost" size="icon" onClick={() => removeField(index)} className="text-destructive hover:text-destructive mt-1 shrink-0">
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            )}
                          </Draggable>
                        ))}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                </DragDropContext>

                <Button variant="outline" onClick={addField} className="w-full border-dashed mt-2">
                  <Plus className="w-4 h-4 mr-1" /> Adicionar Campo
                </Button>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
                <Button onClick={handleSave}>Salvar Formulário</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-3">
        {templates.map((t) => (
          <div key={t.id} className="glass-panel p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <FileText className="w-5 h-5 text-primary" />
              <div>
                <p className="font-medium text-sm">{t.name}</p>
                <p className="text-xs text-muted-foreground">{t.fields.length} campos · Criado em {new Date(t.createdAt).toLocaleDateString('pt-BR')}</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="icon" onClick={() => handlePreview(t)} title="Visualizar">
                <Eye className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => copyLink(t.id)} title="Copiar link">
                <Copy className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => handleDuplicate(t)} title="Duplicar Formulário">
                <CopyPlus className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => handleEdit(t)} title="Editar">
                <Pencil className="w-4 h-4" />
              </Button>
              {onDelete && (
                <Button variant="ghost" size="icon" onClick={() => onDelete(t.id)} title="Excluir" className="text-destructive hover:text-destructive">
                  <Trash2 className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Preview Dialog */}
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-w-xl max-h-[85vh] overflow-y-auto bg-card border-border">
          <DialogHeader>
            <DialogTitle>Prévia: {previewTemplate?.name}</DialogTitle>
          </DialogHeader>
          {previewTemplate && (
            <div className="space-y-4 mt-4">
              {previewTemplate.fields.map((field, index, array) => {
                // Determine the correct question number by counting non-section fields before this one
                const questionNumber = array.slice(0, index).filter(f => f.type !== 'section').length + 1;

                if (field.type === 'section') {
                  return (
                    <div key={field.id} className="pt-10 pb-4 text-center border-b border-border mt-6">
                      <h3 className="text-2xl font-black uppercase tracking-wide">{field.label}</h3>
                      {field.description && <p className="text-sm text-muted-foreground mt-2">{field.description}</p>}
                    </div>
                  );
                }

                return (
                  <div key={field.id} className="bg-secondary/20 p-4 rounded-lg border border-border">
                    <Label className="text-sm font-semibold">
                      {questionNumber} - {field.label}
                      {field.required && <span className="text-destructive ml-1">*</span>}
                    </Label>
                    {field.description && <p className="text-xs text-muted-foreground mt-1 mb-3">{field.description}</p>}
                    <div className="mt-2">
                      {field.type === 'short-text' && <Input disabled placeholder={field.placeholder || 'Resposta curta'} className="bg-secondary border-border" />}
                      {field.type === 'long-text' && <textarea disabled placeholder={field.placeholder || 'Resposta longa'} className="w-full rounded-lg bg-secondary border border-border p-3 text-sm h-20 resize-none" />}
                      {field.type === 'number' && <Input disabled type="number" placeholder={field.placeholder || '0'} className="bg-secondary border-border" />}
                      {field.type === 'checkbox' && (
                        <div className="space-y-2 mt-2">
                          {field.options && field.options.length > 0 ? (
                            field.options.map((opt, i) => (
                              <div key={i} className="flex items-center gap-2">
                                <input type="checkbox" disabled className="rounded" />
                                <span className="text-sm text-muted-foreground">{opt}</span>
                              </div>
                            ))
                          ) : (
                            <div className="flex items-center gap-2">
                              <input type="checkbox" disabled className="rounded" />
                              <span className="text-sm text-muted-foreground">Sim, confirmo.</span>
                            </div>
                          )}
                        </div>
                      )}
                      {field.type === 'select' && (
                        <Select disabled>
                          <SelectTrigger className="w-full bg-secondary border-border">
                            <SelectValue placeholder="Selecione uma opção" />
                          </SelectTrigger>
                        </Select>
                      )}
                      {field.type === 'image-upload' && (
                        <div className="border-2 border-dashed border-border rounded-lg p-6 text-center text-muted-foreground text-sm">
                          Arraste uma imagem ou clique para enviar
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div >
  );
};

export default FormBuilder;
