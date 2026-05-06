export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen" style={{ background: 'var(--color-bg)' }}>
      <header className="border-b" style={{ borderColor: 'var(--color-border)', padding: '1rem 2rem' }}>
        <span style={{ color: 'var(--color-accent)', fontWeight: 700, fontSize: '1.25rem' }}>
          theContt
        </span>
      </header>
      <main>{children}</main>
    </div>
  );
}
