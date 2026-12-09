import { sql, garantirTabela, STATUS_VALIDOS } from './_db.js';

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

    if (req.method === 'GET') {
      const livros = await sql`SELECT * FROM livros ORDER BY criado_em DESC, id DESC`;
      return res.status(200).json(livros);
    }

    if (req.method === 'POST') {
      const { dados, erro } = validar(req.body);
      if (erro) return res.status(400).json({ erro });

      const [livro] = await sql`
        INSERT INTO livros (titulo, autor, status, nota)
        VALUES (${dados.titulo}, ${dados.autor}, ${dados.status}, ${dados.nota})
        RETURNING *
      `;
      return res.status(201).json(livro);
    }

    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ erro: 'Método não permitido.' });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ erro: 'Erro interno no servidor.' });
  }
}

