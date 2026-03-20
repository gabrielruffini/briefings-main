import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { type FormTemplate } from '@/lib/mockData';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { CheckCircle2, UploadCloud, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';

const PublicForm = () => {
  const { formId } = useParams();

  const [template, setTemplate] = useState<FormTemplate | null>(null);
  const [loadingTemplate, setLoadingTemplate] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [values, setValues] = useState<Record<string, any>>({});

  useEffect(() => {
    const fetchTemplate = async () => {
      if (!formId) return;
      try {
        const { data, error } = await supabase
          .from('form_templates')
          .select('*')
          .eq('id', formId)
          .single();

        if (error) throw error;
        if (data) setTemplate(data as FormTemplate);
      } catch (err) {
        console.error('Template loader error:', err);
      } finally {
        setLoadingTemplate(false);
      }
    };

    fetchTemplate();
  }, [formId]);

  if (loadingTemplate) {
    return (
      <div className="min-h-screen bg-[#111111] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-white animate-spin" />
      </div>
    );
  }

  if (!template) {
    return (
      <div className="min-h-screen bg-[#111111] flex items-center justify-center">
        <p className="text-muted-foreground">Formulário não encontrado.</p>
      </div>
    );
  }

  const handleFileChange = (fieldId: string, value: any) => {
    setValues((prev) => ({ ...prev, [fieldId]: value }));
  };

  const uploadFile = async (file: File): Promise<string | null> => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random().toString(36).substring(2, 15)}_${Date.now()}.${fileExt}`;
    const filePath = `${formId}/${fileName}`; // Folder per form/client

    const { data, error } = await supabase.storage
      .from('form_uploads')
      .upload(filePath, file);

    if (error) {
      console.error('Error uploading image:', error);
      return null;
    }

    const { data: publicUrlData } = supabase.storage
      .from('form_uploads')
      .getPublicUrl(filePath);

    return publicUrlData.publicUrl;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Check required fields
    const missing = template.fields.filter((f) => {
      if (!f.required) return false;
      const val = values[f.id];
      if (f.type === 'image-upload') return !Array.isArray(val) || val.length === 0;
      return !val;
    });

    if (missing.length > 0) {
      toast.error(`Preencha os campos obrigatórios: ${missing.map(f => f.label).join(', ')}`);
      return;
    }

    setIsSubmitting(true);

    try {
      // 1. Upload files first
      const formDataToSave: Record<string, any> = { ...values };

      for (const field of template.fields) {
        if (field.type === 'image-upload' && Array.isArray(values[field.id])) {
          const files = values[field.id] as File[];
          const urls: string[] = [];

          for (const file of files) {
            const publicUrl = await uploadFile(file);
            if (publicUrl) urls.push(publicUrl);
            else throw new Error(`Falha ao fazer upload da imagem: ${file.name}`);
          }
          formDataToSave[field.id] = urls; // replace File array with array of string URLs
        }
      }

      // 2. Save data to Supabase table
      const { error } = await supabase
        .from('onboarding_submissions')
        .insert({
          client_id: formId || 'unknown',
          form_data: formDataToSave,
        });

      if (error) throw error;

      setSubmitted(true);
      toast.success('Formulário enviado com sucesso!');
    } catch (error: any) {
      toast.error(error.message || 'Erro ao enviar o formulário, tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-[#111111] text-white flex items-center justify-center">
        <div className="text-center glass-panel bg-[#1a1a1a] border border-white/10 rounded-xl p-12">
          <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Obrigado!</h2>
          <p className="text-muted-foreground">Seu formulário foi enviado com sucesso.</p>
        </div>
      </div>
    );
  }

  const bgColor = template.branding?.backgroundColor || '#111111';
  const headerBgColor = template.branding?.headerColor || '#f62c82';
  const headerTitle = template.branding?.title || 'Onboarding - Projeto Lançamento Bagy';
  const descriptionText = template.branding?.description || `Nós estamos muito felizes em ter você como parceiro nesse projeto incrível!\n\nPara conseguirmos entregar o melhor para você, precisamos de algumas informações extremamente relevantes e contamos com a sua colaboração para fazermos juntos!\n\nO formulário é bem completo. Com isso vamos tentar garantir uma maior eficiência na entrega do seu projeto.`;
  const logoUrl = template.branding?.logoUrl;

  return (
    <div className="min-h-screen text-white flex flex-col items-center" style={{ backgroundColor: bgColor }}>
      {/* Dynamic Header Banner */}
      <div className="w-full h-40 flex items-center justify-center rounded-b-3xl mb-[-40px] z-0" style={{ backgroundColor: headerBgColor }}>
        <div className="flex items-center gap-8 px-6">
          {logoUrl ? (
            <img src={logoUrl} alt="Logo" className="max-h-20 object-contain" />
          ) : (
            <>
              <div className="text-3xl font-black italic tracking-tighter text-white">PRIME ELITE MKT</div>
              <div className="text-3xl font-black italic tracking-tighter text-white">bagy</div>
            </>
          )}
        </div>
      </div>

      <div className="w-full max-w-3xl px-4 pb-20 z-10">
        <div className="bg-[#1f1f1f] border border-white/5 rounded-2xl p-8 md:p-12 shadow-2xl">

          <div className="mb-10 text-zinc-300">
            <h1 className="text-2xl font-semibold text-white mb-4">{headerTitle}</h1>
            <p className="text-sm mb-2 whitespace-pre-wrap">{descriptionText}</p>
            <p className="text-sm font-semibold text-white underline mt-4 mb-6">Por favor, preencha todos os campos com atenção.</p>
            <h2 className="text-center font-bold text-white uppercase tracking-wide mt-8">Preencha Abaixo</h2>
          </div>
          <h2 className="text-center font-bold text-white uppercase tracking-wide mt-8">O Formulário só aceita 18 anexos (imagens)</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-12">

          <div className="space-y-6">

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {template.fields.map((field, index, array) => {
                // Determine the correct question number by counting non-section fields before this one
                const questionNumber = array.slice(0, index).filter(f => f.type !== 'section').length + 1;

                if (field.type === 'section') {
                  return (
                    <div key={field.id} className="col-span-1 md:col-span-2 pt-12 pb-4 text-center border-b border-white/10 mt-8">
                      <h3 className="text-3xl font-black uppercase tracking-tight text-white mb-2">{field.label}</h3>
                      {field.description && <p className="text-sm font-medium text-zinc-400 max-w-2xl mx-auto">{field.description}</p>}
                    </div>
                  );
                }

                return (
                  <div key={field.id} className="space-y-4 bg-[#1a1a1a] border border-white/5 rounded-xl p-6 hover:border-white/10 transition-colors">
                    <div>
                      <Label className="text-base font-semibold text-white">
                        {questionNumber}. {field.label}
                        {field.required && <span className="text-[#f62c82] ml-1">*</span>}
                      </Label>
                      {field.description && (
                        <p className="text-sm text-zinc-400 mt-1.5 leading-relaxed">{field.description}</p>
                      )}
                    </div>

                    {field.type === 'short-text' && (
                      <Input
                        value={(values[field.id] as string) || ''}
                        onChange={(e) => setValues({ ...values, [field.id]: e.target.value })}
                        className="bg-[#111111] border-white/10 focus-visible:ring-[#f62c82] text-white"
                        placeholder={field.placeholder || 'Inserir texto'}
                      />
                    )}

                    {field.type === 'number' && (
                      <Input
                        type="number"
                        value={(values[field.id] as string) || ''}
                        onChange={(e) => setValues({ ...values, [field.id]: e.target.value })}
                        className="bg-[#111111] border-white/10 focus-visible:ring-[#f62c82] text-white"
                        placeholder={field.placeholder || 'Inserir número'}
                      />
                    )}

                    {field.type === 'long-text' && (
                      <textarea
                        value={(values[field.id] as string) || ''}
                        onChange={(e) => setValues({ ...values, [field.id]: e.target.value })}
                        className="w-full rounded-md bg-[#111111] border border-white/10 p-3 text-sm h-24 resize-none text-white focus:outline-none focus-visible:ring-1 focus-visible:ring-[#f62c82] focus:border-[#f62c82]"
                        placeholder={field.placeholder || 'Inserir texto'}
                      />
                    )}

                    {field.type === 'image-upload' && (
                      <div className="border border-dashed border-white/20 rounded-lg p-6 text-center cursor-pointer hover:border-[#f62c82] transition-colors bg-[#111111]">
                        <input
                          type="file"
                          accept=".png,.jpg,.jpeg,.heic,.webp"
                          multiple
                          className="hidden"
                          id={`upload-${field.id}`}
                          onChange={(e) => {
                            const newFiles = Array.from(e.target.files || []);
                            const currentFiles = values[field.id] || [];
                            const combined = [...currentFiles, ...newFiles];
                            if (combined.length > 15) {
                              toast.error('Você só pode anexar até 15 imagens no total.');
                              return;
                            }
                            handleFileChange(field.id, combined);
                          }}
                        />
                        <label htmlFor={`upload-${field.id}`} className="cursor-pointer flex flex-col items-center gap-2">
                          <UploadCloud className="w-6 h-6 text-zinc-400" />
                          <span className="text-sm text-zinc-400">
                            {Array.isArray(values[field.id]) && values[field.id].length > 0
                              ? `${values[field.id].length} arquivo(s) selecionado(s)`
                              : "Clique ou arraste arquivos (PNG, JPG, JPEG, HEIC, WEBP) - Máx 15"}
                          </span>
                        </label>
                        {Array.isArray(values[field.id]) && values[field.id].length > 0 && (
                          <div className="mt-4 flex flex-wrap gap-2 justify-center">
                            {values[field.id].map((f: File, i: number) => (
                              <div key={i} className="bg-white/10 px-2 py-1 rounded text-xs text-white flex items-center gap-2">
                                <span className="truncate max-w-[100px]">{f.name}</span>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    const newArray = values[field.id].filter((_: any, idx: number) => idx !== i);
                                    handleFileChange(field.id, newArray);
                                  }}
                                  className="text-red-400 hover:text-red-300"
                                >
                                  ×
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {field.type === 'checkbox' && (
                      <div className="space-y-3 mt-2">
                        {field.options && field.options.length > 0 ? (
                          field.options.map((opt, i) => {
                            const isChecked = Array.isArray(values[field.id]) && values[field.id].includes(opt);
                            return (
                              <div key={i} className="flex items-center gap-2">
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={(e) => {
                                    const currentArr = Array.isArray(values[field.id]) ? [...values[field.id]] : [];
                                    if (e.target.checked) {
                                      setValues({ ...values, [field.id]: [...currentArr, opt] });
                                    } else {
                                      setValues({ ...values, [field.id]: currentArr.filter(item => item !== opt) });
                                    }
                                  }}
                                  className="rounded accent-[#f62c82] w-4 h-4 cursor-pointer"
                                />
                                <span className="text-sm text-zinc-300">{opt}</span>
                              </div>
                            );
                          })
                        ) : (
                          <div className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={!!values[field.id]}
                              onChange={(e) => setValues({ ...values, [field.id]: e.target.checked })}
                              className="rounded accent-[#f62c82] w-4 h-4 cursor-pointer"
                            />
                            <span className="text-sm text-zinc-300">Sim, confirmo.</span>
                          </div>
                        )}
                      </div>
                    )}

                    {field.type === 'select' && (
                      <select
                        value={(values[field.id] as string) || ''}
                        onChange={(e) => setValues({ ...values, [field.id]: e.target.value })}
                        className="w-full h-10 px-3 py-2 rounded-md bg-[#111111] border border-white/10 text-white text-sm focus:outline-none focus:ring-1 focus:ring-[#f62c82] focus:border-[#f62c82] appearance-none"
                      >
                        <option value="" disabled className="text-zinc-500">
                          Selecione uma opção
                        </option>
                        {field.options?.map((opt, i) => (
                          <option key={i} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <Button
            type="submit"
            className="w-full mt-8 bg-[#f62c82] hover:bg-[#d51a65] text-white font-bold h-12 text-lg disabled:opacity-50"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Enviando...
              </>
            ) : (
              'Enviar Formulário'
            )}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default PublicForm;
