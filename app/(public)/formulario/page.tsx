import type { Metadata } from 'next';
import { FormularioWizard } from './_components/FormularioWizard';

export const metadata: Metadata = { title: 'Enviar documentos — theContt IRPF 2026' };

export default function FormularioPage() {
  return <FormularioWizard />;
}
