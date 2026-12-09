# 📚 Estante de Leituras

CRUD de livros com **HTML + CSS + JS** no frontend, **API em Node.js** (funções serverless da Vercel) e banco **Neon (PostgreSQL)**.

## Estrutura

```
estante-de-leituras/
├── api/
│   ├── _db.js            # conexão com o Neon + criação automática da tabela
│   └── livros/
│       ├── index.js      # GET /api/livros, POST /api/livros
│       └── [id].js       # GET, PUT, DELETE /api/livros/:id
├── public/
│   ├── index.html
│   ├── style.css         # responsivo (mobile first)
│   └── app.js            # consome a API via fetch
├── package.json
└── .gitignore
```

## Requisitos atendidos

| Requisito | Como |
|---|---|
| URL pública com HTTPS | Deploy na Vercel (HTTPS automático) |
| Banco Neon (PostgreSQL) | `@neondatabase/serverless` |
| API própria em Node.js | Funções em `api/` |
| Frontend comunicando com a API | `public/app.js` usa `fetch` |
| Interface responsiva | CSS com `clamp()`, flex e media queries |

## Como publicar

### 1. Criar o banco no Neon
1. Acesse [neon.tech](https://neon.tech) e crie um projeto gratuito.
2. Copie a **connection string** (algo como `postgresql://usuario:senha@host/neondb?sslmode=require`).

> A tabela `livros` é criada automaticamente na primeira requisição.

### 2. Subir o código para o GitHub
```bash
cd estante-de-leituras
git init
git add .
git commit -m "Estante de Leituras"
# crie um repositório no GitHub e:
git remote add origin https://github.com/SEU_USUARIO/estante-de-leituras.git
git push -u origin main
```

### 3. Deploy na Vercel
1. Em [vercel.com](https://vercel.com), clique em **Add New → Project** e importe o repositório.
2. Em **Settings → Environment Variables**, adicione:
   - `DATABASE_URL` = a connection string do Neon
3. Clique em **Deploy**.

Ao terminar, a Vercel gera uma URL pública com HTTPS (`https://estante-de-leituras.vercel.app`).

> Dica: na Vercel, a integração **Storage → Neon** também cria a variável automaticamente (pode vir como `DATABASE_URL`).

## Testar localmente
```bash
npm install
npm i -g vercel
vercel dev
```
Crie um arquivo `.env.local` com `DATABASE_URL=...` antes de rodar.

## Endpoints

| Método | Rota | Descrição |
|---|---|---|
| GET | `/api/livros` | Lista os livros |
| POST | `/api/livros` | Cria um livro |
| GET | `/api/livros/:id` | Busca um livro |
| PUT | `/api/livros/:id` | Atualiza um livro |
| DELETE | `/api/livros/:id` | Remove um livro |

Corpo (JSON) de POST/PUT:
```json
{ "titulo": "Dom Casmurro", "autor": "Machado de Assis", "status": "lido", "nota": 5 }
```
`status`: `quero_ler` | `lendo` | `lido` — `nota`: 0 a 5.
