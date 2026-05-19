const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const app = express();
const port = 3000;

// Conexão com o banco de dados
const db = new sqlite3.Database('./database.db', (err) => {
    if (err) console.error("Erro ao abrir o banco:", err.message);
    else console.log("Conectado ao banco SQLite.");
});

// Criação da tabela
db.run(`CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT, 
    task TEXT, 
    status TEXT
)`);




app.get('/', (req, res) => {
    db.all("SELECT * FROM tasks", [], (err, rows) => {
        if (err) return res.status(500).send(err.message);

        
        let html = `
            <h1>Gerenciador de Tarefas</h1>
            <a href="/insere-poucos"><button>Popular Poucos (5)</button></a>
            <a href="/popula-muitos"><button>Popular Muitos (100)</button></a>
            <hr>
            <h2>Itens no Banco:</h2>
        `;

        if (rows.length === 0) {
            html += "<p>O banco está vazio.</p>";
        } else {
            html += "<ul>";
            rows.forEach(row => {
                html += `<li>[ID ${row.id}] ${row.task} - <strong>${row.status}</strong></li>`;
            });
            html += "</ul>";
        }

        res.send(html);
    });
});


app.get('/insere-poucos', (req, res) => {
    const stmt = db.prepare("INSERT INTO tasks (task, status) VALUES (?, ?)");
    for (let i = 1; i <= 5; i++) {
        stmt.run(`Tarefa Simples ${i}`, 'pendente');
    }
    stmt.finalize();
    
    res.send(`
        <p>5 tarefas inseridas com sucesso!</p>
        <a href="/"><button>Voltar para Principal</button></a>
    `);
});


app.get('/popula-muitos', (req, res) => {
    db.serialize(() => {
        db.run("BEGIN TRANSACTION");
        const stmt = db.prepare("INSERT INTO tasks (task, status) VALUES (?, ?)");
        
        for (let i = 1; i <= 100; i++) {
            stmt.run(`Tarefa Automática #${i}`, 'em andamento');
        }
        
        stmt.finalize();
        db.run("COMMIT", (err) => {
            if (err) return res.status(500).send("Erro ao popular: " + err.message);
            res.send(`
                <p>100 tarefas inseridas com sucesso!</p>
                <a href="/"><button>Voltar para Principal</button></a>
            `);
        });
    });
});


app.listen(port, () => {
    console.log(`Servidor rodando em http://localhost:${port}`);
});