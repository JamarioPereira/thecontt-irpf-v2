import {
  pgTable,
  uuid,
  text,
  timestamp,
  boolean,
  integer,
  numeric,
  jsonb,
  date,
  customType,
  index,
  uniqueIndex,
} from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

const bytea = customType<{ data: Buffer }>({
  dataType() {
    return 'bytea';
  },
});

export const clientes = pgTable(
  'clientes',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    nomeCompleto: text('nome_completo').notNull(),
    cpfEncrypted: bytea('cpf_encrypted').notNull(),
    cpfHash: text('cpf_hash').notNull().unique(),
    email: text('email').notNull(),
    telefone: text('telefone'),
    consentimentoLgpdAt: timestamp('consentimento_lgpd_at', { withTimezone: true }).notNull(),
    consentimentoLgpdVersao: text('consentimento_lgpd_versao').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
    anonimizadoAt: timestamp('anonimizado_at', { withTimezone: true }),
  },
  (t) => [
    uniqueIndex('clientes_cpf_hash_idx').on(t.cpfHash),
    index('clientes_email_idx').on(t.email),
    index('clientes_nome_idx').on(t.nomeCompleto),
  ],
);

export const declaracoes = pgTable(
  'declaracoes',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    clienteId: uuid('cliente_id')
      .notNull()
      .references(() => clientes.id, { onDelete: 'cascade' }),
    exercicio: integer('exercicio').notNull().default(2026),
    anoCalendario: integer('ano_calendario').notNull().default(2025),
    status: text('status').notNull().default('rascunho'),
    docsCompletos: boolean('docs_completos').notNull().default(false),
    daaPreenchida: boolean('daa_preenchida').notNull().default(false),
    respostasFormulario: jsonb('respostas_formulario').notNull().default(sql`'{}'::jsonb`),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
    enviadoPeloClienteAt: timestamp('enviado_pelo_cliente_at', { withTimezone: true }),
    aprovadaAt: timestamp('aprovada_at', { withTimezone: true }),
    transmitidaAt: timestamp('transmitida_at', { withTimezone: true }),
    numeroReciboRfb: text('numero_recibo_rfb'),
  },
  (t) => [
    uniqueIndex('declaracoes_cliente_exercicio_idx').on(t.clienteId, t.exercicio),
    index('declaracoes_status_idx').on(t.status),
    index('declaracoes_created_at_idx').on(t.createdAt),
  ],
);

export const rendimentos = pgTable(
  'rendimentos',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    declaracaoId: uuid('declaracao_id')
      .notNull()
      .references(() => declaracoes.id, { onDelete: 'cascade' }),
    tipo: text('tipo').notNull(),
    codigoFicha: text('codigo_ficha').notNull(),
    fontePagadora: text('fonte_pagadora'),
    cnpjFonte: text('cnpj_fonte'),
    valorRecebido: numeric('valor_recebido', { precision: 15, scale: 2 }).notNull(),
    irrfPago: numeric('irrf_pago', { precision: 15, scale: 2 }).notNull().default('0'),
    descricao: text('descricao'),
    origem: text('origem').notNull().default('formulario'),
    documentoId: uuid('documento_id'),
  },
  (t) => [
    index('rendimentos_declaracao_idx').on(t.declaracaoId),
    index('rendimentos_tipo_idx').on(t.declaracaoId, t.tipo),
  ],
);

export const deducoes = pgTable(
  'deducoes',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    declaracaoId: uuid('declaracao_id')
      .notNull()
      .references(() => declaracoes.id, { onDelete: 'cascade' }),
    tipo: text('tipo').notNull(),
    codigoFicha: text('codigo_ficha'),
    beneficiarioNome: text('beneficiario_nome'),
    beneficiarioCpfCnpj: text('beneficiario_cpf_cnpj'),
    valor: numeric('valor', { precision: 15, scale: 2 }).notNull(),
    descricao: text('descricao'),
    origem: text('origem').notNull().default('formulario'),
    documentoId: uuid('documento_id'),
  },
  (t) => [index('deducoes_declaracao_idx').on(t.declaracaoId)],
);

export const dependentes = pgTable('dependentes', {
  id: uuid('id').defaultRandom().primaryKey(),
  declaracaoId: uuid('declaracao_id')
    .notNull()
    .references(() => declaracoes.id, { onDelete: 'cascade' }),
  nome: text('nome').notNull(),
  cpfEncrypted: bytea('cpf_encrypted').notNull(),
  cpfHash: text('cpf_hash').notNull(),
  dataNascimento: date('data_nascimento'),
  grauParentesco: text('grau_parentesco'),
  temRendaPropria: boolean('tem_renda_propria'),
});

export const bensPatrimonio = pgTable(
  'bens_patrimonio',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    declaracaoId: uuid('declaracao_id')
      .notNull()
      .references(() => declaracoes.id, { onDelete: 'cascade' }),
    grupo: text('grupo').notNull(),
    codigo: text('codigo').notNull(),
    descricao: text('descricao'),
    valor3112Anterior: numeric('valor_31_12_anterior', { precision: 15, scale: 2 }).notNull().default('0'),
    valor3112: numeric('valor_31_12', { precision: 15, scale: 2 }).notNull().default('0'),
    localizacaoPais: text('localizacao_pais').notNull().default('BR'),
  },
  (t) => [index('bens_declaracao_idx').on(t.declaracaoId)],
);

export const documentos = pgTable(
  'documentos',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    declaracaoId: uuid('declaracao_id')
      .notNull()
      .references(() => declaracoes.id, { onDelete: 'cascade' }),
    categoria: text('categoria').notNull(),
    nomeOriginal: text('nome_original').notNull(),
    storagePath: text('storage_path').notNull(),
    bucket: text('bucket').notNull().default('documentos-cliente'),
    mimeType: text('mime_type'),
    sizeBytes: integer('size_bytes'),
    enviadoEm: timestamp('enviado_em', { withTimezone: true }).defaultNow().notNull(),
    enviadoPor: text('enviado_por').notNull().default('cliente'),
    expected: boolean('expected').notNull().default(false),
    parsedData: jsonb('parsed_data'),
  },
  (t) => [
    index('documentos_declaracao_idx').on(t.declaracaoId),
    index('documentos_categoria_idx').on(t.declaracaoId, t.categoria),
  ],
);

export const analiseResultados = pgTable('analise_resultados', {
  id: uuid('id').defaultRandom().primaryKey(),
  declaracaoId: uuid('declaracao_id')
    .notNull()
    .unique()
    .references(() => declaracoes.id, { onDelete: 'cascade' }),
  executadoEm: timestamp('executado_em', { withTimezone: true }).defaultNow().notNull(),
  executadoPor: uuid('executado_por'),
  riscoGeral: text('risco_geral').notNull(),
  totalRegrasExecutadas: integer('total_regras_executadas').notNull().default(0),
  totalAlertas: integer('total_alertas').notNull().default(0),
  tempoExecucaoMs: integer('tempo_execucao_ms').notNull().default(0),
  resumoJson: jsonb('resumo_json').notNull().default(sql`'[]'::jsonb`),
});

export const regrasAplicadas = pgTable(
  'regras_aplicadas',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    analiseId: uuid('analise_id')
      .notNull()
      .references(() => analiseResultados.id, { onDelete: 'cascade' }),
    regraCodigo: text('regra_codigo').notNull(),
    severidade: text('severidade').notNull(),
    mensagem: text('mensagem').notNull(),
    evidenciasJson: jsonb('evidencias_json').notNull().default(sql`'{}'::jsonb`),
    referenciaKb: text('referencia_kb'),
  },
  (t) => [index('regras_analise_idx').on(t.analiseId)],
);

export const auditLogs = pgTable(
  'audit_logs',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    actorId: uuid('actor_id'),
    actorRole: text('actor_role').notNull().default('anon'),
    action: text('action').notNull(),
    resourceType: text('resource_type').notNull(),
    resourceId: uuid('resource_id').notNull(),
    metadataJson: jsonb('metadata_json').notNull().default(sql`'{}'::jsonb`),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index('audit_resource_idx').on(t.resourceType, t.resourceId),
    index('audit_created_idx').on(t.createdAt),
    index('audit_actor_idx').on(t.actorId),
  ],
);

export const lgpdSolicitacoes = pgTable('lgpd_solicitacoes', {
  id: uuid('id').defaultRandom().primaryKey(),
  clienteId: uuid('cliente_id')
    .notNull()
    .references(() => clientes.id),
  tipo: text('tipo').notNull(),
  status: text('status').notNull().default('aberta'),
  descricao: text('descricao'),
  abertaEm: timestamp('aberta_em', { withTimezone: true }).defaultNow().notNull(),
  concluidaEm: timestamp('concluida_em', { withTimezone: true }),
  processadaPor: uuid('processada_por'),
});
