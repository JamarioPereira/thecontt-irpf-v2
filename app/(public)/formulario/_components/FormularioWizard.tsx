'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ProgressoSecoes } from './ProgressoSecoes';
import { SecaoSimNao } from './SecaoSimNao';
import { DadosPessoais } from './DadosPessoais';
import { ConfirmacaoEnvio } from './ConfirmacaoEnvio';
import { Button } from '@/components/ui/button';
import { enviarFormulario } from '@/app/actions/formulario';

type SimNao = 'sim' | 'nao';

const STEP_LABELS = [
  'Rendimentos',
  'Bens e patrimônio',
  'Dependentes e previdência',
  'Despesas',
  'Seus dados',
  'Confirmação',
];

const TOTAL_STEPS = STEP_LABELS.length;

export function FormularioWizard() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [erros, setErros] = useState<Record<string, string>>({});

  const [secoes, setSecoes] = useState<Record<string, SimNao>>({
    recebeu_salario_pj: 'nao',
    recebeu_aluguel: 'nao',
    tem_aplicacoes_financeiras: 'nao',
    recebeu_pensao: 'nao',
    tem_atividade_autonoma: 'nao',
    tem_previdencia_privada: 'nao',
    tem_bens_imoveis: 'nao',
    tem_dependentes: 'nao',
    tem_despesas_medicas: 'nao',
    tem_despesas_instrucao: 'nao',
    tem_outros_rendimentos: 'nao',
  });

  const [dados, setDados] = useState({
    nome_completo: '',
    cpf: '',
    email: '',
    telefone: '',
    aceito_termos: false,
  });

  function setSecao(campo: string, valor: SimNao) {
    setSecoes((prev) => ({ ...prev, [campo]: valor }));
  }

  function setDado(campo: string, valor: string | boolean) {
    setDados((prev) => ({ ...prev, [campo]: valor }));
  }

  function podeAvancar(): boolean {
    if (step === TOTAL_STEPS - 1) {
      const errosNovos: Record<string, string> = {};
      if (!dados.nome_completo.trim()) errosNovos.nome_completo = 'Campo obrigatório';
      if (!dados.cpf.replace(/\D/g, '').match(/^\d{11}$/)) errosNovos.cpf = 'CPF inválido';
      if (!dados.email.includes('@')) errosNovos.email = 'E-mail inválido';
      if (!dados.aceito_termos) errosNovos.aceito_termos = 'Consentimento obrigatório';
      setErros(errosNovos);
      return Object.keys(errosNovos).length === 0;
    }
    return true;
  }

  function proximo() {
    if (!podeAvancar()) return;
    setStep((s) => Math.min(s + 1, TOTAL_STEPS));
  }

  function voltar() {
    setStep((s) => Math.max(s - 1, 1));
  }

  async function confirmar() {
    setLoading(true);
    try {
      const result = await enviarFormulario({
        ...secoes as Record<string, SimNao>,
        nome_completo: dados.nome_completo,
        cpf: dados.cpf,
        email: dados.email,
        telefone: dados.telefone || undefined,
        aceito_termos: true,
        versao_termo: '1.0',
      });
      router.push(`/formulario/sucesso?id=${result.declaracaoId}`);
    } catch {
      setErros({ geral: 'Erro ao enviar. Tente novamente.' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <ProgressoSecoes atual={step} total={TOTAL_STEPS} labels={STEP_LABELS} />

      {step === 1 && (
        <SecaoSimNao
          titulo="Rendimentos"
          perguntas={[
            { campo: 'recebeu_salario_pj', label: 'Recebeu salário, pro-labore ou rendimento como PJ?' },
            { campo: 'recebeu_aluguel', label: 'Recebeu renda de aluguel?' },
            { campo: 'tem_aplicacoes_financeiras', label: 'Possui aplicações financeiras (poupança, CDB, ações, fundos)?' },
            { campo: 'recebeu_pensao', label: 'Recebeu ou pagou pensão alimentícia?' },
            { campo: 'tem_atividade_autonoma', label: 'Exerceu atividade autônoma / profissional liberal?' },
            { campo: 'tem_outros_rendimentos', label: 'Recebeu outros rendimentos (prêmios, heranças, RRA, etc.)?' },
          ]}
          valores={secoes}
          onChange={setSecao}
        />
      )}

      {step === 2 && (
        <SecaoSimNao
          titulo="Bens e patrimônio"
          perguntas={[
            { campo: 'tem_bens_imoveis', label: 'Possui imóveis, veículos ou outros bens a declarar?', descricao: 'Inclui compra, venda ou alteração de valor em 2025.' },
          ]}
          valores={secoes}
          onChange={setSecao}
        />
      )}

      {step === 3 && (
        <SecaoSimNao
          titulo="Dependentes e previdência"
          perguntas={[
            { campo: 'tem_dependentes', label: 'Possui dependentes (filhos, cônjuge, pais)?' },
            { campo: 'tem_previdencia_privada', label: 'Possui previdência privada (PGBL / VGBL)?' },
          ]}
          valores={secoes}
          onChange={setSecao}
        />
      )}

      {step === 4 && (
        <SecaoSimNao
          titulo="Despesas dedutíveis"
          perguntas={[
            { campo: 'tem_despesas_medicas', label: 'Teve despesas médicas, odontológicas ou plano de saúde?', descricao: 'Desde 01/01/2025 exige recibo eletrônico via Receita Saúde para profissionais PF.' },
            { campo: 'tem_despesas_instrucao', label: 'Teve despesas de instrução (ensino fundamental ao superior)?' },
          ]}
          valores={secoes}
          onChange={setSecao}
        />
      )}

      {step === 5 && (
        <DadosPessoais valores={dados} onChange={setDado} erros={erros} />
      )}

      {step === 6 && (
        <ConfirmacaoEnvio
          resumo={{ nome: dados.nome_completo, email: dados.email, secoes }}
          onConfirmar={confirmar}
          onVoltar={voltar}
          loading={loading}
        />
      )}

      {erros.geral && (
        <p className="mt-3 text-sm text-center" style={{ color: 'var(--color-danger)' }}>{erros.geral}</p>
      )}

      {step < TOTAL_STEPS && (
        <div className="flex justify-between mt-6">
          {step > 1 ? (
            <Button variant="outline" onClick={voltar}>Voltar</Button>
          ) : <div />}
          {step < TOTAL_STEPS && (
            <Button onClick={proximo}>
              {step === TOTAL_STEPS - 1 ? 'Revisar' : 'Próximo'}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
