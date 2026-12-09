import Database from 'better-sqlite3';
 
// O arquivo escola.db será criado na raiz do projeto,
// caso ainda não exista.
const db = new Database('biblioteca.db');
 
db.exec(`
  CREATE TABLE IF NOT EXISTS livros (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    autor TEXT NOT NULL,
    ano_publicação INTEGER,
    quantidade INTEGER NOT NULL CHECK (quantidade >= 0)
  );
`);
 
console.log('Banco de dados conectado e tabela verificada!');
export default db;