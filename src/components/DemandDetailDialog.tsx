import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Calendar, Paperclip, Download, Eye } from 'lucide-react';
import type { Demand } from '@/lib/mockData';

interface DemandDetailDialogProps {
  demand: Demand | null;
  onClose: () => void;
}

const handleDownload = async (url: string, index: number) => {
  try {
    const response = await fetch(url);
    const blob = await response.blob();
    const downloadUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = `anexo-${index + 1}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(downloadUrl);
  } catch (error) {
    console.error('Erro ao baixar arquivo:', error);
  }
};

const DemandDetailDialog = ({ demand, onClose }: DemandDetailDialogProps) => {
  if (!demand) return null;

  return (
    <Dialog open={!!demand} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto bg-card border-border">
        <DialogHeader>
          <DialogTitle className="text-xl">{demand.clientName}</DialogTitle>
          <div className="flex items-center gap-3 mt-2">
            <Badge variant="secondary" className="bg-primary/10 text-primary border-0">
              {demand.status}
            </Badge>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Calendar className="w-3 h-3" />
              <span>{new Date(demand.submittedAt).toLocaleDateString('pt-BR')}</span>
            </div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Paperclip className="w-3 h-3" />
              <span>{demand.attachments} anexos</span>
            </div>
          </div>
        </DialogHeader>

        <Separator className="my-4" />

        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Respostas do Formulário</h3>
          {demand.fields.map((field) => (
            <div key={field.id} className="bg-secondary/50 rounded-lg p-4">
              <p className="text-xs font-medium text-muted-foreground mb-1">{field.label}</p>
              <p className="text-sm whitespace-pre-wrap">
                {field.type === 'checkbox'
                  ? (Array.isArray(field.value) ? field.value.join(', ') : (field.value ? 'Sim' : 'Não'))
                  : field.type === 'image-upload'
                    ? (Array.isArray(field.value) && field.value.length > 0 ? (
                      <div className="flex flex-wrap gap-2 mt-2">
                        {field.value.map((url: string, i: number) => (
                          <div key={i} className="flex items-center gap-2 bg-secondary/80 px-3 py-2 rounded-md border border-border">
                            <span className="text-xs font-medium">Anexo {i + 1}</span>
                            <div className="flex items-center gap-1 ml-2">
                              <a href={url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs bg-primary/10 text-primary hover:bg-primary/20 px-2 py-1 rounded transition-colors" title="Visualizar em nova aba">
                                <Eye className="w-3 h-3" /> Ver
                              </a>
                              <button onClick={() => handleDownload(url, i)} className="flex items-center gap-1 text-xs bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 px-2 py-1 rounded transition-colors" title="Fazer download">
                                <Download className="w-3 h-3" /> Baixar
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : '—')
                    : String(field.value || '—')}
              </p>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DemandDetailDialog;
