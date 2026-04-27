const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const app = express();
app.use(express.json());

// 1. Connexion SQLite : On crée un fichier 'academie.db' sur le disque.
// Les données ne disparaîtront plus quand tu éteins le PC.
const db = new sqlite3.Database('./academie.db');

// Création de la table si elle n'existe pas
db.run("CREATE TABLE IF NOT EXISTS etudiants (id INTEGER PRIMARY KEY, nom TEXT, note REAL)");

// 2. JWT SECRET : Une clé pour signer tes jetons. 
const SECRET_KEY = "cle_secrete_etudiante";

// 3. INSCRIPTION (POST)
app.post('/register', async (req, res) => {
    const { nom, note } = req.body;
    db.run("INSERT INTO etudiants (nom, note) VALUES (?, ?)", [nom, note], function(err) {
        if (err) return res.status(500).send("Erreur BDD");
        res.status(201).json({ id: this.lastID, nom, note });
    });
});

// 4. LOGIN (Génère le Token JWT)
app.post('/login', (req, res) => {
    // Ici, on donne un "badge" (token) à celui qui se connecte
    const token = jwt.sign({ user: "admin" }, SECRET_KEY, { expiresIn: '1h' });
    res.json({ token });
});

// 5. FONCTION GÉNÉRATEUR DE SDK (Le cœur du devoir)
app.get('/generate-sdk', (req, res) => {
    const jsCode = `// SDK Auto-généré\nfunction getEtudiants() { return fetch('http://localhost:3000/notes'); }`;
    const pyCode = `# SDK Auto-généré\ndef get_etudiants(): return requests.get('http://localhost:3000/notes')`;
    
    res.json({ 
        javascript: jsCode, 
        python: pyCode 
    });
});

app.listen(3000, () => console.log("Serveur démarré avec SQLite et JWT"));