const API = '/api/livros';

const ROTULOS = { quero_ler: 'Quero ler', lendo: 'Lendo', lido: 'Lido' };

const form = document.getElementById('form-livro');
const campoId = document.getElementById('livro-id');
const campoTitulo = document.getElementById('titulo');
const campoAutor = document.getElementById('autor');
const campoStatus = document.getElementById('status');
const campoNota = document.getElementById('nota');
const btnSalvar = document.getElementById('btn-salvar');
const btnCancelar = document.getElementById('btn-cancelar');
const erroForm = document.getElementById('erro-form');
const tituloForm = document.getElementById('titulo-form');
const lista = document.getElementById('lista');
const mensagem = document.getElementById('mensagem');
const contador = document.getElementById('contador');

let livros = [];
let filtroAtual = 'todos';

// ---------- Comunicação com a API ----------
async function requisicao(url, opcoes = {}) {
  const resposta = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...opcoes,
  });
  if (resposta.status === 204) return null;
  const dados = await resposta.json().catch(() => ({}));
  if (!resposta.ok) throw new Error(dados.erro || 'Erro ao comunicar com o servidor.');
  return dados;
}

async function carregarLivros() {
  mensagem.textContent = 'Carregando…';
  try {
    livros = await requisicao(API);
    renderizar();
  } catch (e) {
    lista.innerHTML = '';
    mensagem.textContent = e.message;
  }
}

// ---------- Renderização ----------
function estrelas(nota) {
  return nota > 0 ? '★'.repeat(nota) + '☆'.repeat(5 - nota) : '';
}

function renderizar() {
  const visiveis = livros.filter((l) => filtroAtual === 'todos' || l.status === filtroAtual);
  contador.textContent = visiveis.length;
  lista.innerHTML = '';

  if (visiveis.length === 0) {
    mensagem.textContent = livros.length === 0
      ? 'Nenhum livro ainda. Adicione o primeiro!'
      : 'Nenhum livro neste filtro.';
    return;
  }
  mensagem.textContent = '';

  for (const livro of visiveis) {
    const item = document.createElement('li');
    item.className = `livro ${livro.status}`;

    const info = document.createElement('div');

    const h3 = document.createElement('h3');
    h3.textContent = livro.titulo; // textContent evita XSS

    const autor = document.createElement('p');
    autor.className = 'autor';
    autor.textContent = livro.autor;

    const meta = document.createElement('div');
    meta.className = 'meta';

    const selo = document.createElement('span');
    selo.className = `selo ${livro.status}`;
    selo.textContent = ROTULOS[livro.status];
    meta.append(selo);

    if (livro.nota > 0) {
      const est = document.createElement('span');
      est.className = 'estrelas';
      est.textContent = estrelas(livro.nota);
      est.setAttribute('aria-label', `Nota ${livro.nota} de 5`);
      meta.append(est);
    }

    info.append(h3, autor, meta);

    const acoes = document.createElement('div');
    acoes.className = 'livro-acoes';

    const editar = document.createElement('button');
    editar.className = 'btn';
    editar.textContent = 'Editar';
    editar.addEventListener('click', () => iniciarEdicao(livro));

    const excluir = document.createElement('button');
    excluir.className = 'btn perigo';
    excluir.textContent = 'Excluir';
    excluir.addEventListener('click', () => excluirLivro(livro));

    acoes.append(editar, excluir);
    item.append(info, acoes);
    lista.append(item);
  }
}

// ---------- Formulário (criar / editar) ----------
function mostrarErro(texto) {
  erroForm.textContent = texto;
  erroForm.hidden = !texto;
}

function limparFormulario() {
  form.reset();
  campoId.value = '';
  btnSalvar.textContent = 'Adicionar';
  tituloForm.textContent = 'Adicionar livro';
  btnCancelar.hidden = true;
  mostrarErro('');
}

function iniciarEdicao(livro) {
  campoId.value = livro.id;
  campoTitulo.value = livro.titulo;
  campoAutor.value = livro.autor;
  campoStatus.value = livro.status;
  campoNota.value = livro.nota;
  btnSalvar.textContent = 'Salvar alterações';
  tituloForm.textContent = 'Editar livro';
  btnCancelar.hidden = false;
  mostrarErro('');
  form.scrollIntoView({ behavior: 'smooth', block: 'center' });
  campoTitulo.focus();
}

form.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  mostrarErro('');

  const corpo = {
    titulo: campoTitulo.value.trim(),
    autor: campoAutor.value.trim(),
    status: campoStatus.value,
    nota: Number(campoNota.value),
  };

  if (!corpo.titulo || !corpo.autor) {
    mostrarErro('Preencha título e autor.');
    return;
  }

  const id = campoId.value;
  btnSalvar.disabled = true;
  try {
    if (id) {
      const atualizado = await requisicao(`${API}/${id}`, { method: 'PUT', body: JSON.stringify(corpo) });
      livros = livros.map((l) => (l.id === atualizado.id ? atualizado : l));
    } else {
      const criado = await requisicao(API, { method: 'POST', body: JSON.stringify(corpo) });
      livros = [criado, ...livros];
    }
    limparFormulario();
    renderizar();
  } catch (e) {
    mostrarErro(e.message);
  } finally {
    btnSalvar.disabled = false;
  }
});

btnCancelar.addEventListener('click', limparFormulario);

// ---------- Exclusão ----------
async function excluirLivro(livro) {
  if (!confirm(`Excluir "${livro.titulo}"?`)) return;
  try {
    await requisicao(`${API}/${livro.id}`, { method: 'DELETE' });
    livros = livros.filter((l) => l.id !== livro.id);
    if (campoId.value === String(livro.id)) limparFormulario();
    renderizar();
  } catch (e) {
    alert(e.message);
  }
}

// ---------- Filtros ----------
document.querySelectorAll('.filtro').forEach((botao) => {
  botao.addEventListener('click', () => {
    document.querySelector('.filtro.ativo').classList.remove('ativo');
    botao.classList.add('ativo');
    filtroAtual = botao.dataset.filtro;
    renderizar();
  });
});

carregarLivros();
