export default function LandingPage() {
  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '4rem 2rem', textAlign: 'center' }}>
      <h1 style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--color-text)', marginBottom: '1rem' }}>
        Declarações IRPF 2026
      </h1>
      <p style={{ color: 'var(--color-text-muted)', marginBottom: '2rem' }}>
        Envie seus documentos para a equipe theContt
      </p>
      <a
        href="/formulario"
        style={{
          background: 'var(--color-accent)',
          color: '#fff',
          padding: '0.875rem 2rem',
          borderRadius: '0.5rem',
          textDecoration: 'none',
          fontWeight: 600,
        }}
      >
        Iniciar envio de documentos
      </a>
    </div>
  );
}
