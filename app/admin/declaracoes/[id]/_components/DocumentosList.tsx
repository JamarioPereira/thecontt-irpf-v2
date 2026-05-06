'use client';

import { useState } from 'react';
import { formatDateTime } from '@/lib/utils/formatters';

const CATEGORIA_LABEL: Record<string, string> = {
  informe_rendimentos: 'Informe de Rendimentos',
  recibo_medico: 'Recibo Médico',
  plano_saude: 'Plano de Saúde',
  comprovante_pagamento: 'Comprovante',
  escritura_imovel: 'Escritura de Imóvel',
  nota_fiscal_veiculo: 'Nota Fiscal Veículo',
  carne_leao: 'Carnê-Leão',
  extrato_corretora: 'Extrato Corretora',
  informe_previdencia: 'Previdência',
  comprovante_instrucao: 'Instrução',
  outros: 'Outros',
};

interface Doc {
  id: string;
  categoria: string;
  nomeOriginal: string;
  sizeBytes: number | null;
  enviadoEm: Date;
  enviadoPor: string;
  mimeType: string | null;
}

interface Props {
  documentos: Doc[];
}

export default function DocumentosList({ documentos }: Props) {
  if (documentos.length === 0) {
    return (
      <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
        Nenhum documento enviado.
      </p>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
      {documentos.map((doc) => (
        <DocRow key={doc.id} doc={doc} />
      ))}
    </div>
  );
}

function DocRow({ doc }: { doc: Doc }) {
  const [loading, setLoading] = useState(false);
  const [url, setUrl] = useState<string | null>(null);

  async function getSignedUrl() {
    setLoading(true);
    try {
      const res = await fetch(`/api/documentos/${doc.id}/signed-url`);
      const data = await res.json();
      if (data.signedUrl) {
        setUrl(data.signedUrl);
        window.open(data.signedUrl, '_blank');
      }
    } finally {
      setLoading(false);
    }
  }

  const sizeKb = doc.sizeBytes ? Math.round(doc.sizeBytes / 1024) : null;

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0.5rem 0.75rem',
      background: 'var(--color-bg)',
      border: '1px solid var(--color-border)',
      borderRadius: '0.375rem',
    }}>
      <div>
        <div style={{ fontSize: '0.85rem', fontWeight: 500 }}>{doc.nomeOriginal}</div>
        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
          {CATEGORIA_LABEL[doc.categoria] ?? doc.categoria}
          {sizeKb ? ` · ${sizeKb}KB` : ''}
          {' · '}{doc.enviadoPor}
          {' · '}{formatDateTime(doc.enviadoEm)}
        </div>
      </div>
      <button
        onClick={getSignedUrl}
        disabled={loading}
        style={{
          padding: '0.25rem 0.6rem',
          borderRadius: '0.3rem',
          border: '1px solid var(--color-border)',
          background: 'transparent',
          color: 'var(--color-accent)',
          cursor: 'pointer',
          fontSize: '0.78rem',
          opacity: loading ? 0.6 : 1,
        }}
      >
        {loading ? '...' : 'Abrir'}
      </button>
    </div>
  );
}
