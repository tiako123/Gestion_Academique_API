const express = require('express');
const jwt = require('jsonwebtoken');
const { Sequelize, DataTypes } = require('sequelize');

const app = express();
const PORT = 5000;
const SECRET_KEY = "KEYCE_2026_SYSTEM";

app.use(express.json());

const sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: ':memory:',
    logging: false
});

const Etudiant = sequelize.define('Etudiant', {
    nom: { type: DataTypes.STRING, allowNull: false },
    note: { type: DataTypes.FLOAT, allowNull: false },
    mention: { type: DataTypes.STRING }
});

sequelize.sync().then(() => console.log("[INFO] Base de donnees SQLITE (RAM) active."));

const verifierToken = (req, res, next) => {
    const auth = req.headers['authorization'];
    if (!auth) return res.status(401).json({ error: "Badge absent" });
    const token = auth.split(' ')[1];
    jwt.verify(token, SECRET_KEY, (err, decoded) => {
        if (err) return res.status(403).json({ error: "Badge invalide" });
        req.user = decoded;
        next();
    });
};

const obtenirMention = (n) => {
    if (n < 10) return "DANGER";
    if (n < 12) return "PASSABLE";
    if (n < 14) return "ASSEZ BIEN";
    if (n < 16) return "BIEN";
    return "TRES BIEN";
};

app.post('/api/v1/login', (req, res) => {
    if (req.body.identifiant === 'admin') {
        const token = jwt.sign({ user: 'admin' }, SECRET_KEY, { expiresIn: '1h' });
        return res.json({ token });
    }
    res.status(401).json({ error: "Identifiant inconnu" });
});

app.post('/api/v1/etudiants', verifierToken, async (req, res) => {
    try {
        const { nom, note } = req.body;
        const mention = obtenirMention(note);
        const etu = await Etudiant.create({ nom, note, mention });
        res.status(201).json(etu);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

app.get('/api/v1/etudiants', verifierToken, async (req, res) => {
    const liste = await Etudiant.findAll();
    res.json(liste);
});

app.post('/api/v1/billets/scan', verifierToken, (req, res) => {
    res.json({ status: "AUTHENTIQUE", date: new Date().toISOString() });
});

app.listen(PORT, '127.0.0.1', () => {
    console.log(`[SERVEUR] Operationnel : http://127.0.0.1:${PORT}`);
});