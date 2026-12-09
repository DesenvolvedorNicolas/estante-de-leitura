import { neon } from '@neondatabase/serverless';

// A string de conexão vem da variável de ambiente DATABASE_URL (configurada na Vercel).
export const sql = neon(process.env.DATABASE_URL);

let pronta;

// Cria a tabela automaticamente na primeira requisição.
export function garantirTabela() {
  if (!pronta) {
    pronta = sql`
      CREATE TABLE IF NOT EXISTS livros (
        id        SERIAL PRIMARY KEY,
        titulo    TEXT NOT NULL,
        autor     TEXT NOT NULL,
        status    TEXT NOT NULL DEFAULT 'quero_ler'
                  CHECK (status IN ('quero_ler', 'lendo', 'lido')),
        nota      INTEGER NOT NULL DEFAULT 0 CHECK (nota BETWEEN 0 AND 5),
        criado_em TIMESTAMPTZ NOT NULL DEFAULT now()
      )
    `;
  }
  return pronta;
}

export const STATUS_VALIDOS = ['quero_ler', 'lendo', 'lido'];
