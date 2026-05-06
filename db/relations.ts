import { relations } from 'drizzle-orm';
import {
  clientes,
  declaracoes,
  rendimentos,
  deducoes,
  dependentes,
  bensPatrimonio,
  documentos,
  analiseResultados,
  regrasAplicadas,
  auditLogs,
  lgpdSolicitacoes,
} from './schema';

export const clientesRelations = relations(clientes, ({ many }) => ({
  declaracoes: many(declaracoes),
  lgpdSolicitacoes: many(lgpdSolicitacoes),
}));

export const declaracoesRelations = relations(declaracoes, ({ one, many }) => ({
  cliente: one(clientes, {
    fields: [declaracoes.clienteId],
    references: [clientes.id],
  }),
  rendimentos: many(rendimentos),
  deducoes: many(deducoes),
  dependentes: many(dependentes),
  bens: many(bensPatrimonio),
  documentos: many(documentos),
  analise: one(analiseResultados, {
    fields: [declaracoes.id],
    references: [analiseResultados.declaracaoId],
  }),
}));

export const rendimentosRelations = relations(rendimentos, ({ one }) => ({
  declaracao: one(declaracoes, {
    fields: [rendimentos.declaracaoId],
    references: [declaracoes.id],
  }),
}));

export const deducoesRelations = relations(deducoes, ({ one }) => ({
  declaracao: one(declaracoes, {
    fields: [deducoes.declaracaoId],
    references: [declaracoes.id],
  }),
}));

export const dependentesRelations = relations(dependentes, ({ one }) => ({
  declaracao: one(declaracoes, {
    fields: [dependentes.declaracaoId],
    references: [declaracoes.id],
  }),
}));

export const bensPatrimonioRelations = relations(bensPatrimonio, ({ one }) => ({
  declaracao: one(declaracoes, {
    fields: [bensPatrimonio.declaracaoId],
    references: [declaracoes.id],
  }),
}));

export const documentosRelations = relations(documentos, ({ one }) => ({
  declaracao: one(declaracoes, {
    fields: [documentos.declaracaoId],
    references: [declaracoes.id],
  }),
}));

export const analiseResultadosRelations = relations(analiseResultados, ({ one, many }) => ({
  declaracao: one(declaracoes, {
    fields: [analiseResultados.declaracaoId],
    references: [declaracoes.id],
  }),
  regras: many(regrasAplicadas),
}));

export const regrasAplicadasRelations = relations(regrasAplicadas, ({ one }) => ({
  analise: one(analiseResultados, {
    fields: [regrasAplicadas.analiseId],
    references: [analiseResultados.id],
  }),
}));

export const lgpdSolicitacoesRelations = relations(lgpdSolicitacoes, ({ one }) => ({
  cliente: one(clientes, {
    fields: [lgpdSolicitacoes.clienteId],
    references: [clientes.id],
  }),
}));
