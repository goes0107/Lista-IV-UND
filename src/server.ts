// Crie um banco biblioteca.db e uma tabela livros com: id, titulo, autor, ano_publicacao e quantidade. Desenvolva
// uma aplicação TypeScript que permita cadastrar três livros com dados digitados no terminal. Ao final, liste todos
// os livros ordenados pelo título. Requisitos: título e autor não podem ficar vazios; ano deve ser inteiro positivo;
// quantidade deve ser inteiro igual ou maior que zero. Desafio: impedir o cadastro de dois livros com mesmo título
// e autor.

import express, { Request, Response } from 'express';
import Database from 'better-sqlite3';

const app = express();
const PORTA = 3000;
const db = new Database('biblioteca.db');

db.exec(`
  CREATE TABLE IF NOT EXISTS livros (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    titulo TEXT NOT NULL,
    autor TEXT NOT NULL,
    ano_publicacao INTEGER NOT NULL CHECK (ano_publicacao >= 0),
    quantidade INTEGER NOT NULL CHECK (quantidade >= 0)
  );
`);

app.use(express.urlencoded({ extended: false }));
app.use(express.static('public'));

app.post('/livros', (req: Request, res: Response) => {
  const titulo = String(req.body.titulo ?? '').trim();
  const autor = String(req.body.autor ?? '').trim();
  const ano_publicacao = Number(req.body.ano_publicacao);
  const quantidade = Number(req.body.quantidade);


  if (!titulo || !autor || !Number.isInteger(ano_publicacao) || ano_publicacao < 0 ||
      !Number.isInteger(quantidade) || quantidade < 0) {
    return res.status(400).send('Dados inválidos. Volte e confira o formulário.');
  }

  const inserir = db.prepare(`
    INSERT INTO livros (titulo, autor, ano_publicacao, quantidade)
    VALUES (?, ?, ?, ?)
  `);
  inserir.run(titulo, autor, ano_publicacao, quantidade);
  return res.send('Livro cadastrado! <a href="/cadastro.html">Voltar</a>');
});

app.get('/livros', (_req: Request, res: Response) => {
  const livros = db.prepare(
    'SELECT * FROM livros ORDER BY titulo ASC LIMIT 3'
  ).all() as { id: number; titulo: string; autor: string; ano_publicacao: number; quantidade: number }[];

  
  const linhas = livros.map((p) => `
    <tr>
      <td>${p.id}</td>
      <td>${escapeHtml(p.titulo)}</td>
      <td>${escapeHtml(p.autor)}</td>
      <td>${p.ano_publicacao}</td>
      <td>${p.quantidade}</td>
    </tr>
  `).join('');

  return res.send(`
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head><meta charset="UTF-8"><title>livros</title></head>
    <body>
      <h1>livros cadastrados</h1>
      <table border="1">
        <tr><th>ID</th><th>Titulo</th><th>Autor</th><th>Ano de Publicação</th><th>Quantidade</th></tr>
        ${linhas}
      </table>
      <p><a href="/cadastro.html">Voltar ao cadastro</a></p>
    </body>
    </html>
  `);
});

app.post('/livros/excluir', (req: Request, res: Response) => {
  const id = Number(req.body.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).send('Código inválido.');
  }

  const resultado = db.prepare(
    'DELETE FROM livros WHERE id = ?'
  ).run(id);

  if (resultado.changes === 0) {
    return res.status(404).send('Livro não encontrado.');
  }
  return res.send('Livro excluído! <a href="/cadastro.html">Voltar</a>');
});

function escapeHtml(valor: string): string {
  return valor.replace(/[&<>"']/g, (caractere) => {
    const mapa: Record<string, string> = {
      '&': '&amp;', '<': '&lt;', '>': '&gt;',
      '"': '&quot;', "'": '&#39;'
    };
    return mapa[caractere];
  });
}

app.listen(PORTA, () => {
  console.log(`Acesse http://localhost:${PORTA}/cadastro.html`);
});
