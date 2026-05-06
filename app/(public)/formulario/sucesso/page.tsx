export default function SucessoPage({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  void searchParams;
  return (
    <div style={{ maxWidth: '600px', margin: '4rem auto', padding: '2rem', textAlign: 'center' }}>
      <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>✅</div>
      <h1 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--color-text)' }}>
        Documentos recebidos!
      </h1>
      <p style={{ color: 'var(--color-text-muted)', marginBottom: '1.5rem' }}>
        A equipe theContt irá analisar sua declaração e entrará em contato se precisar de documentos adicionais.
      </p>
      <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
        Guarde os seus documentos originais. Em caso de dúvidas, entre em contato diretamente com a equipe.
      </p>
    </div>
  );
}
