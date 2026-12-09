import { sql, garantirTabela, STATUS_VALIDOS } from '../_db.js';

function validar(corpo) {
  const titulo = String(corpo?.titulo ?? '').trim();
  const autor = String(corpo?.autor ?? '').trim();
  const status = corpo?.status ?? 'quero_ler';
  const nota = Number(corpo?.nota ?? 0);

  if (!titulo || !autor) return { erro: 'Título e autor são obrigatórios.' };
  if (titulo.length > 200 || autor.length > 200) return { erro: 'Título e autor devem ter até 200 caracteres.' };
  if (!STATUS_VALIDOS.includes(status)) return { erro: 'Status inválido.' };
  if (!Number.isInteger(nota) || nota < 0 || nota > 5) return { erro: 'A nota deve ser um inteiro de 0 a 5.' };

  return { dados: { titulo, autor, status, nota } };
}

export default async function handler(req, res) {
  try {
    await garantirTabela();

    const id = Number(req.query.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ erro: 'ID inválido.' });
    }

    if (req.method === 'GET') {
      const [livro] = await sql`SELECT * FROM livros WHERE id = ${id}`;
      if (!livro) return res.status(404).json({ erro: 'Livro não encontrado.' });
      return res.status(200).json(livro);
    }

    if (req.method === 'PUT') {
      const { dados, erro } = validar(req.body);
      if (erro) return res.status(400).json({ erro });

      const [livro] = await sql`
        UPDATE livros
        SET titulo = ${dados.titulo}, autor = ${dados.autor},
            status = ${dados.status}, nota = ${dados.nota}
        WHERE id = ${id}
        RETURNING *
      `;
      if (!livro) return res.status(404).json({ erro: 'Livro não encontrado.' });
      return res.status(200).json(livro);
    }

    if (req.method === 'DELETE') {
      const [removido] = await sql`DELETE FROM livros WHERE id = ${id} RETURNING id`;
      if (!removido) return res.status(404).json({ erro: 'Livro não encontrado.' });
      return res.status(204).end();
    }

    res.setHeader('Allow', 'GET, PUT, DELETE');
    return res.status(405).json({ erro: 'Método não permitido.' });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ erro: 'Erro interno no servidor.' });
  }
}
