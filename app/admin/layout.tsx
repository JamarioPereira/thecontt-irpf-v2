import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  return (
    <div className="flex min-h-screen" style={{ background: 'var(--color-bg)' }}>
      <aside className="w-64 border-r flex flex-col gap-2 p-4" style={{ borderColor: 'var(--color-border)', background: 'var(--color-surface)' }}>
        <div style={{ color: 'var(--color-accent)', fontWeight: 700, fontSize: '1.1rem', marginBottom: '1rem' }}>
          theContt Admin
        </div>
        <nav className="flex flex-col gap-1">
          {[
            { href: '/admin', label: 'Dashboard' },
            { href: '/admin/declaracoes', label: 'Declarações' },
            { href: '/admin/clientes', label: 'Clientes' },
            { href: '/admin/lgpd', label: 'LGPD' },
            { href: '/admin/audit', label: 'Auditoria' },
          ].map((item) => (
            <a
              key={item.href}
              href={item.href}
              style={{ color: 'var(--color-text-muted)', textDecoration: 'none', padding: '0.5rem 0.75rem', borderRadius: '0.375rem' }}
            >
              {item.label}
            </a>
          ))}
        </nav>
      </aside>
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
