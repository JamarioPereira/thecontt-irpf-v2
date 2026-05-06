// Mapping de respostas do formulário → categorias de documentos esperados

export type CategoriaDoc = {
  categoria: string;
  label: string;
  obrigatorio: boolean;
};

export const RESPOSTA_PARA_DOCS: Array<{
  respostaKey: string;
  docs: CategoriaDoc[];
}> = [
  {
    respostaKey: 'recebeu_salario_pj',
    docs: [
      { categoria: 'informe_rendimentos', label: 'Informe de Rendimentos (empresa)', obrigatorio: true },
    ],
  },
  {
    respostaKey: 'recebeu_aluguel',
    docs: [
      { categoria: 'informe_rendimentos', label: 'Recibo de Aluguel / Informe PGD', obrigatorio: true },
    ],
  },
  {
    respostaKey: 'tem_aplicacoes_financeiras',
    docs: [
      { categoria: 'extrato_corretora', label: 'Extrato de Corretora / Informe Banco', obrigatorio: true },
    ],
  },
  {
    respostaKey: 'tem_atividade_autonoma',
    docs: [
      { categoria: 'carne_leao', label: 'Carnê-Leão (relatório mensal)', obrigatorio: true },
    ],
  },
  {
    respostaKey: 'tem_despesas_medicas',
    docs: [
      { categoria: 'recibo_medico', label: 'Recibos / Notas Fiscais Médicas', obrigatorio: true },
      { categoria: 'plano_saude', label: 'Informe do Plano de Saúde', obrigatorio: false },
    ],
  },
  {
    respostaKey: 'tem_previdencia_privada',
    docs: [
      { categoria: 'informe_previdencia', label: 'Informe de Previdência Privada (PGBL/VGBL)', obrigatorio: true },
    ],
  },
  {
    respostaKey: 'tem_despesas_instrucao',
    docs: [
      { categoria: 'comprovante_instrucao', label: 'Comprovante de Pagamento de Instrução', obrigatorio: true },
    ],
  },
  {
    respostaKey: 'tem_bens_imoveis',
    docs: [
      { categoria: 'escritura_imovel', label: 'Escritura / Contrato de Compra e Venda', obrigatorio: false },
    ],
  },
  {
    respostaKey: 'tem_outros_rendimentos',
    docs: [
      { categoria: 'informe_rendimentos', label: 'Informe de outros rendimentos', obrigatorio: false },
    ],
  },
];
