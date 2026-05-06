import { z } from 'zod';

export const ALLOWED_MIMES = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'] as const;
export const ALLOWED_MIMES_EQUIPE = [...ALLOWED_MIMES, 'application/octet-stream'] as const;
export const MAX_SIZE_BYTES = 10 * 1024 * 1024;

export const ALLOWED_MIME_TYPES = ALLOWED_MIMES;
export const ALLOWED_MIME_TYPES_EQUIPE = ALLOWED_MIMES_EQUIPE;
export const MAX_UPLOAD_BYTES = MAX_SIZE_BYTES;

export const CategoriaDocumentoEnum = z.enum([
  'informe_rendimentos',
  'recibo_medico',
  'plano_saude',
  'comprovante_pensao',
  'carne_leao',
  'dec',
  'comprovante_bem',
  'outros',
]);

export const CategoriaDocumentoSchema = CategoriaDocumentoEnum;
export type CategoriaDocumento = z.infer<typeof CategoriaDocumentoEnum>;

export const UploadMetaSchema = z.object({
  declaracaoId: z.string().uuid(),
  categoria: z.string().min(2).max(50),
});

export const UploadClienteMetaSchema = z.object({
  declaracaoId: z.string().uuid(),
  categoria: CategoriaDocumentoEnum,
});

export const UploadEquipeMetaSchema = z.object({
  declaracaoId: z.string().uuid(),
  categoria: CategoriaDocumentoEnum,
});

export type UploadClienteMeta = z.infer<typeof UploadClienteMetaSchema>;
export type UploadEquipeMeta = z.infer<typeof UploadEquipeMetaSchema>;
