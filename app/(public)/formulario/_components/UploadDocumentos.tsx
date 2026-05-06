'use client';
import { useState, useRef } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

interface UploadDocumentosProps {
  declaracaoId: string;
  categoriasEsperadas: string[];
}

interface FileStatus {
  file: File;
  categoria: string;
  status: 'pending' | 'uploading' | 'done' | 'error';
  error?: string;
}

export function UploadDocumentos({ declaracaoId, categoriasEsperadas }: UploadDocumentosProps) {
  const [files, setFiles] = useState<FileStatus[]>([]);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  function addFiles(newFiles: FileList | null, categoria = 'outros') {
    if (!newFiles) return;
    const added: FileStatus[] = Array.from(newFiles).map((f) => ({
      file: f,
      categoria,
      status: 'pending',
    }));
    setFiles((prev) => [...prev, ...added]);
  }

  async function uploadAll() {
    for (let i = 0; i < files.length; i++) {
      const current = files[i];
      if (!current || current.status !== 'pending') continue;
      setFiles((prev) => prev.map((f, idx) => idx === i ? { ...f, status: 'uploading' } : f));
      const form = new FormData();
      form.append('declaracaoId', declaracaoId);
      form.append('categoria', current.categoria);
      form.append('file', current.file);
      try {
        const res = await fetch('/api/upload-cliente', { method: 'POST', body: form });
        if (!res.ok) throw new Error((await res.json()).error ?? 'Erro no upload');
        setFiles((prev) => prev.map((f, idx) => idx === i ? { ...f, status: 'done' } : f));
      } catch (e: unknown) {
        setFiles((prev) => prev.map((f, idx) =>
          idx === i ? { ...f, status: 'error', error: e instanceof Error ? e.message : 'Erro' } : f
        ));
      }
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Envio de documentos</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm mb-4" style={{ color: 'var(--color-text-muted)' }}>
          Anexe os documentos solicitados (PDF, JPG, PNG — máximo 10 MB cada).
        </p>

        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => { e.preventDefault(); setDragging(false); addFiles(e.dataTransfer.files); }}
          onClick={() => inputRef.current?.click()}
          className="border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors"
          style={{
            borderColor: dragging ? 'var(--color-accent)' : 'var(--color-border)',
            background: dragging ? 'rgba(99,102,241,0.05)' : 'var(--color-surface-2)',
          }}
        >
          <input
            ref={inputRef}
            type="file"
            multiple
            accept=".pdf,.jpg,.jpeg,.png"
            className="hidden"
            onChange={(e) => addFiles(e.target.files)}
          />
          <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
            Arraste arquivos aqui ou <span style={{ color: 'var(--color-accent)' }}>clique para selecionar</span>
          </p>
        </div>

        {files.length > 0 && (
          <div className="mt-4 flex flex-col gap-2">
            {files.map((f, i) => (
              <div
                key={i}
                className="flex items-center justify-between rounded-lg px-3 py-2 text-sm"
                style={{ background: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
              >
                <span style={{ color: 'var(--color-text)' }} className="truncate max-w-xs">{f.file.name}</span>
                <span style={{
                  color: f.status === 'done' ? 'var(--color-success)'
                    : f.status === 'error' ? 'var(--color-danger)'
                    : f.status === 'uploading' ? 'var(--color-warning)'
                    : 'var(--color-text-muted)',
                }}>
                  {f.status === 'done' ? '✅' : f.status === 'error' ? `❌ ${f.error}` : f.status === 'uploading' ? 'Enviando...' : 'Pendente'}
                </span>
              </div>
            ))}
            <button
              type="button"
              onClick={uploadAll}
              className="mt-2 w-full py-2 rounded-lg text-sm font-medium"
              style={{ background: 'var(--color-accent)', color: '#fff' }}
            >
              Enviar documentos selecionados
            </button>
          </div>
        )}

        {categoriasEsperadas.length > 0 && (
          <div className="mt-4 pt-4 border-t" style={{ borderColor: 'var(--color-border)' }}>
            <p className="text-xs font-medium mb-2" style={{ color: 'var(--color-text-muted)' }}>
              Documentos esperados para seu perfil:
            </p>
            <div className="flex flex-wrap gap-2">
              {categoriasEsperadas.map((cat) => {
                const enviado = files.some((f) => f.categoria === cat && f.status === 'done');
                return (
                  <span key={cat} className="text-xs px-2 py-1 rounded-full" style={{
                    background: enviado ? 'rgba(34,197,94,0.15)' : 'rgba(245,158,11,0.1)',
                    color: enviado ? 'var(--color-success)' : 'var(--color-warning)',
                  }}>
                    {enviado ? '✅' : '⏳'} {cat.replace(/_/g, ' ')}
                  </span>
                );
              })}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
