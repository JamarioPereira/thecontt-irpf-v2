export type Severidade = 'verde' | 'amarelo' | 'vermelho' | 'info';

export type RegraCodigo =
  | 'OMISSAO_RENDIMENTOS'
  | 'MEDICAS_INCONSISTENTES'
  | 'PATRIMONIO_VS_RENDA'
  | 'IRRF_DIVERGENTE';

export type RegraResultado = {
  codigo: RegraCodigo;
  severidade: Severidade;
  mensagem: string;
  evidencias: Record<string, unknown>;
  referenciaKb: string;
};

export type AnaliseResultado = {
  declaracaoId: string;
  riscoGeral: Severidade;
  regras: RegraResultado[];
  tempoMs: number;
};

export type Rendimento = {
  id: string;
  tipo: string;            // 'tributavel' | 'isento' | 'exclusivo'
  codigoFicha: string;
  fontePagadora: string | null;
  cnpjFonte: string | null;
  valorRecebido: string;   // numeric as string from Drizzle
  irrfPago: string;
  descricao: string | null;
  origem: string;          // 'formulario' | 'manual' | 'documento'
  documentoId: string | null;
};

export type Deducao = {
  id: string;
  tipo: string;            // 'medica' | 'dependente' | 'instrucao' | 'previdencia'
  codigoFicha: string | null;
  beneficiarioNome: string | null;
  beneficiarioCpfCnpj: string | null;
  valor: string;
  descricao: string | null;
  origem: string;
  documentoId: string | null;
};

export type Dependente = {
  id: string;
  nome: string;
  dataNascimento: string | null;
  grauParentesco: string | null;
  temRendaPropria: boolean | null;
};

export type BemPatrimonio = {
  id: string;
  grupo: string;
  codigo: string;
  descricao: string | null;
  valor3112Anterior: string;
  valor3112: string;
  localizacaoPais: string;
};

export type DocumentoInput = {
  id: string;
  categoria: string;
  bucket: string;
  enviadoPor: string;
  parsedData: unknown;
};

export type RespostasFlat = {
  recebeu_salario_pj?: string;
  recebeu_aluguel?: string;
  tem_aplicacoes_financeiras?: string;
  recebeu_pensao?: string;
  tem_atividade_autonoma?: string;
  tem_previdencia_privada?: string;
  tem_bens_imoveis?: string;
  tem_dependentes?: string;
  tem_despesas_medicas?: string;
  tem_despesas_instrucao?: string;
  tem_outros_rendimentos?: string;
  [key: string]: string | undefined;
};

export type AnaliseInput = {
  declaracaoId: string;
  respostas: RespostasFlat;
  rendimentos: Rendimento[];
  deducoes: Deducao[];
  dependentes: Dependente[];
  bens: BemPatrimonio[];
  documentos: DocumentoInput[];
};
