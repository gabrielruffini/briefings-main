import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/authContext';
import { useNavigate } from 'react-router-dom';
import { KanbanStatus, mockFormTemplates, type Demand, type FormTemplate } from '@/lib/mockData';
import KanbanBoard from '@/components/KanbanBoard';
import FormBuilder from '@/components/FormBuilder';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LayoutGrid, FileText, LogOut, Plus } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

const AdminDashboard = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [demands, setDemands] = useState<Demand[]>([]);
  const [templates, setTemplates] = useState<FormTemplate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isManualModalOpen, setIsManualModalOpen] = useState(false);
  const [manualDemandName, setManualDemandName] = useState('');
  const [manualDemandDate, setManualDemandDate] = useState('');

  useEffect(() => {
    fetchDemands();
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    try {
      const { data, error } = await supabase
        .from('form_templates')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      if (data) {
        setTemplates(data as FormTemplate[]);
      }
    } catch (error) {
      toast.error('Erro ao carregar os formulários configurados.');
      console.error(error);
    }
  };

  const fetchDemands = async () => {
    setIsLoading(true);
    try {
      const { data: demandsData, error: demandsError } = await supabase
        .from('onboarding_submissions')
        .select('*')
        .order('created_at', { ascending: false });

      if (demandsError) throw demandsError;

      // Also get templates to map fields correctly
      const { data: templatesData, error: templatesError } = await supabase
        .from('form_templates')
        .select('*');

      if (templatesError) throw templatesError;

      if (demandsData && templatesData) {
        const transformed: Demand[] = demandsData.map((item) => {
          let attachmentsCount = 0;
          const template = (templatesData as FormTemplate[]).find(t => t.id === item.client_id) || templatesData[0] || mockFormTemplates[0];

          const mappedFields = template.fields.map((field: any) => {
            const value = item.form_data?.[field.id];
            if (field.type === 'image-upload' && Array.isArray(value)) {
              attachmentsCount += value.length;
            }
            return {
              ...field,
              value
            };
          });

          // Sempre usa a primeira pergunta do formulário para o nome da empresa
          const companyField = mappedFields.length > 0 ? mappedFields[0] : null;

          const clientName = item.form_data?.['manual_name'] ||
            (companyField && companyField.value ? String(companyField.value) : null) ||
            item.form_data?.['f2'] ||
            item.form_data?.['f1'] ||
            'Cliente sem nome';

          return {
            id: item.id,
            clientName,
            status: (item.status || 'SITE NOVO') as KanbanStatus,
            submittedAt: item.created_at,
            formId: item.client_id,
            fields: mappedFields,
            attachments: attachmentsCount,
          };
        });
        setDemands(transformed);
      }
    } catch (error: any) {
      toast.error('Erro ao carregar demandas do Supabase.');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemandsChange = async (newDemands: Demand[]) => {
    // Find which demand changed status
    const changedDemand = newDemands.find((nd) => {
      const od = demands.find(d => d.id === nd.id);
      return od && od.status !== nd.status;
    });

    setDemands(newDemands); // Optimistic update

    if (changedDemand) {
      try {
        const { error } = await supabase
          .from('onboarding_submissions')
          .update({ status: changedDemand.status })
          .eq('id', changedDemand.id);

        if (error) throw error;
      } catch (error) {
        toast.error('Erro ao atualizar status.');
        fetchDemands(); // Revert on error
      }
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleSaveTemplate = async (template: FormTemplate) => {
    try {
      const { error } = await supabase
        .from('form_templates')
        .upsert({
          id: template.id,
          name: template.name,
          fields: template.fields,
          branding: template.branding,
        });

      if (error) throw error;

      setTemplates(prev => {
        const index = prev.findIndex(t => t.id === template.id);
        if (index >= 0) {
          const newArray = [...prev];
          newArray[index] = template;
          return newArray;
        } else {
          return [template, ...prev];
        }
      });
      toast.success('Formulário salvo no Supabase!');
    } catch (error) {
      toast.error('Erro ao salvar template.');
      console.error(error);
    }
  };

  const handleDeleteTemplate = async (templateId: string) => {
    if (!window.confirm('Tem certeza que deseja excluir este formulário? E todos os dados a ele associados?')) return;

    try {
      const { error } = await supabase
        .from('form_templates')
        .delete()
        .eq('id', templateId);

      if (error) throw error;

      setTemplates(templates.filter(t => t.id !== templateId));
      toast.success('Formulário excluído com sucesso!');
    } catch (error) {
      toast.error('Erro ao excluir template.');
      console.error(error);
    }
  };

  const handleAddManualDemand = async () => {
    if (!manualDemandName.trim()) {
      toast.error('O nome do cliente é obrigatório.');
      return;
    }

    try {
      const { error } = await supabase
        .from('onboarding_submissions')
        .insert({
          client_id: 'manual', // Indica que é manual
          form_data: { manual_name: manualDemandName.trim() },
          status: 'SITE NOVO',
          created_at: manualDemandDate ? new Date(manualDemandDate).toISOString() : new Date().toISOString()
        });

      if (error) throw error;

      toast.success('Demanda manual criada com sucesso!');
      setIsManualModalOpen(false);
      setManualDemandName('');
      setManualDemandDate('');
      fetchDemands();
    } catch (error) {
      toast.error('Erro ao adicionar demanda manual.');
      console.error(error);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border px-6 py-4 flex items-center justify-between glass-panel rounded-none border-x-0 border-t-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-sm">GR</span>
          </div>
          <h1 className="text-lg font-bold tracking-tight">Painel de Gestão</h1>
        </div>
        <Button variant="ghost" size="sm" onClick={handleLogout} className="text-muted-foreground">
          <LogOut className="w-4 h-4 mr-1" /> Sair
        </Button>
      </header>

      {/* Content */}
      <div className="p-6">
        <Tabs defaultValue="demandas" className="w-full">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <TabsList className="bg-secondary border border-border">
              <TabsTrigger value="demandas" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <LayoutGrid className="w-4 h-4 mr-1" /> Demandas
              </TabsTrigger>
              <TabsTrigger value="formularios" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <FileText className="w-4 h-4 mr-1" /> Formulários
              </TabsTrigger>
            </TabsList>
            <Button onClick={() => setIsManualModalOpen(true)} className="gap-2">
              <Plus className="w-4 h-4" /> Nova Demanda
            </Button>
          </div>

          <TabsContent value="demandas" className="mt-0">
            {isLoading ? (
              <div className="flex justify-center items-center h-64">
                <p className="text-muted-foreground">Carregando formulários...</p>
              </div>
            ) : demands.length === 0 ? (
              <div className="flex justify-center items-center h-64 border border-dashed border-border rounded-lg bg-secondary/20">
                <p className="text-muted-foreground">Nenhum formulário recebido ainda.</p>
              </div>
            ) : (
              <KanbanBoard demands={demands} onDemandsChange={handleDemandsChange} />
            )}
          </TabsContent>

          <TabsContent value="formularios" className="mt-0">
            <FormBuilder templates={templates} onSave={handleSaveTemplate} onDelete={handleDeleteTemplate} />
          </TabsContent>
        </Tabs>
      </div>
      {/* Manual Demand Dialog */}
      <Dialog open={isManualModalOpen} onOpenChange={setIsManualModalOpen}>
        <DialogContent className="max-w-md bg-card border-border">
          <DialogHeader>
            <DialogTitle>Nova Demanda Manual</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label>Nome do Cliente / Projeto *</Label>
              <Input
                value={manualDemandName}
                onChange={(e) => setManualDemandName(e.target.value)}
                placeholder="Ex: Nova Loja Teste"
                className="bg-secondary border-border"
              />
            </div>
            <div className="space-y-2">
              <Label>Data de Criação (Opcional)</Label>
              <Input
                type="date"
                value={manualDemandDate}
                onChange={(e) => setManualDemandDate(e.target.value)}
                className="bg-secondary border-border text-foreground"
              />
              <p className="text-xs text-muted-foreground">Se em branco, usará a data e hora atual.</p>
            </div>
          </div>
          <DialogFooter className="mt-6 gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setIsManualModalOpen(false)}>Cancelar</Button>
            <Button onClick={handleAddManualDemand}>Salvar Demanda</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminDashboard;
