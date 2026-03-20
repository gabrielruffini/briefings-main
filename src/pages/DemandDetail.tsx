import { useLocation, useNavigate, useParams, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Calendar, Paperclip, Download, Eye, ArrowLeft, LogOut, Trash2 } from 'lucide-react';
import { useAuth } from '@/lib/authContext';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import type { Demand } from '@/lib/mockData';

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

const DemandDetail = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { id } = useParams();
    const { logout } = useAuth();

    const demand = location.state?.demand as Demand | undefined;

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const handleDelete = async () => {
        if (!demand) return;

        const isConfirmed = window.confirm("Tem certeza que deseja excluir esta demanda? Esta ação não pode ser desfeita.");
        if (!isConfirmed) return;

        try {
            const { error } = await supabase
                .from('onboarding_submissions')
                .delete()
                .eq('id', demand.id);

            if (error) throw error;

            toast.success("Demanda excluída com sucesso!");
            navigate('/admin');
        } catch (error: any) {
            console.error("Erro ao excluir demanda:", error);
            toast.error(error.message || "Erro ao excluir a demanda.");
        }
    };

    if (!demand) {
        return (
            <div className="min-h-screen bg-background p-6 flex flex-col items-center justify-center">
                <h1 className="text-2xl font-bold mb-4">Demanda não encontrada</h1>
                <p className="text-muted-foreground mb-6">A demanda {id} não está disponível ou você tentou acessar diretamente.</p>
                <Button onClick={() => navigate('/admin')}>Voltar ao Painel</Button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background">
            {/* Header */}
            <header className="border-b border-border px-6 py-4 flex items-center justify-between glass-panel rounded-none border-x-0 border-t-0 sticky top-0 z-10 w-full mb-6">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                        <span className="text-primary-foreground font-bold text-sm">GR</span>
                    </div>
                    <h1 className="text-lg font-bold tracking-tight">Painel de Gestão</h1>
                </div>
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="sm" onClick={handleDelete} className="text-destructive hover:text-destructive hover:bg-destructive/10">
                        <Trash2 className="w-4 h-4 mr-1" /> Excluir Demanda
                    </Button>
                    <Button variant="ghost" size="sm" asChild>
                        <Link to="/admin">
                            <ArrowLeft className="w-4 h-4 mr-1" /> Voltar
                        </Link>
                    </Button>
                    <Button variant="ghost" size="sm" onClick={handleLogout} className="text-muted-foreground">
                        <LogOut className="w-4 h-4 mr-1" /> Sair
                    </Button>
                </div>
            </header>

            <main className="max-w-4xl mx-auto p-6 bg-card border-border rounded-xl shadow-sm border mb-16">
                <div className="mb-6">
                    <h1 className="text-3xl font-bold">{demand.clientName}</h1>
                    <div className="flex items-center gap-4 mt-4">
                        <Badge variant="secondary" className="bg-primary/10 text-primary border-0 text-sm py-1 px-3">
                            {demand.status}
                        </Badge>
                        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                            <Calendar className="w-4 h-4" />
                            <span>Criado em: {new Date(demand.submittedAt).toLocaleDateString('pt-BR')}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                            <Paperclip className="w-4 h-4" />
                            <span>{demand.attachments} anexos anexados</span>
                        </div>
                    </div>
                </div>

                <Separator className="my-6" />

                <div className="space-y-6">
                    <h2 className="text-lg font-semibold text-muted-foreground uppercase tracking-wide">
                        Respostas do Formulário
                    </h2>
                    {demand.fields.map((field) => (
                        <div key={field.id} className="bg-secondary/30 rounded-lg p-5 border border-border/50">
                            <p className="text-sm font-semibold text-muted-foreground mb-2">{field.label}</p>
                            <div className="text-md whitespace-pre-wrap text-foreground">
                                {field.type === 'checkbox'
                                    ? (Array.isArray(field.value) ? field.value.join(', ') : (field.value ? 'Sim' : 'Não'))
                                    : field.type === 'image-upload'
                                        ? (Array.isArray(field.value) && field.value.length > 0 ? (
                                            <div className="flex flex-wrap gap-3 mt-3">
                                                {field.value.map((url: string, i: number) => (
                                                    <div key={i} className="flex flex-col items-center gap-2 bg-secondary/80 p-3 rounded-lg border border-border min-w-[120px]">
                                                        <span className="text-xs font-medium w-full text-center mb-1">Anexo {i + 1}</span>
                                                        <div className="flex items-center gap-2 w-full justify-center">
                                                            <a href={url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center flex-1 gap-1 text-xs bg-primary/10 text-primary hover:bg-primary/20 px-2 py-1.5 rounded transition-colors" title="Visualizar em nova aba">
                                                                <Eye className="w-3.5 h-3.5" /> Ver
                                                            </a>
                                                            <button onClick={() => handleDownload(url, i)} className="flex items-center justify-center flex-1 gap-1 text-xs bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 px-2 py-1.5 rounded transition-colors" title="Fazer download">
                                                                <Download className="w-3.5 h-3.5" /> Baixar
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : 'Nenhum arquivo enviado')
                                        : String(field.value || 'Nenhuma resposta enviada')}
                            </div>
                        </div>
                    ))}
                </div>
            </main>
        </div>
    );
};

export default DemandDetail;
