import db from './database';
 
const tabelas = db.prepare(`
  SELECT name FROM sqlite_master
  WHERE type = 'table'
`).all();
console.log('Tabelas encontradas:', tabelas);

const inserir = db.prepare(
  'INSERT INTO livros (titulo, autor, ano_publicacao, quantidade) VALUES (?, ?, ?, ?)'
);
inserir.run('Diario de um Banana', 'Jeff Kinney', 2007, 10);
