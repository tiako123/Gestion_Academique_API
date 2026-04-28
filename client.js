const axios = require('axios');
const readline = require('readline-sync');

const URL = "http://127.0.0.1:5000/api/v1";

async function session() {
    console.log("\n--- ACCES SYSTEME ---");
    const identifiant = readline.question("Identifiant : ");

    try {
        const auth = await axios.post(`${URL}/login`, { identifiant });
        const token = auth.data.token;
        
        const API = axios.create({
            baseURL: URL,
            headers: { 'Authorization': `Bearer ${token}` }
        });

        console.log("[OK] Session administrateur active.");

        while (true) {
            console.log("\n1. Inscrire | 2. Liste | 3. Scan Billet | 4. Quitter");
            const choix = readline.question("Action > ");

            try {
                if (choix === "1") {
                    const nom = readline.question("Nom : ");
                    const note = parseFloat(readline.question("Note : ").replace(',', '.'));
                    const res = await API.post('/etudiants', { nom, note });
                    console.log(`[SUCCES] ${res.data.nom} - Mention : ${res.data.mention}`);
                } 
                else if (choix === "2") {
                    const res = await API.get('/etudiants');
                    console.table(res.data.map(e => ({ Nom: e.nom, Note: e.note, Mention: e.mention })));
                } 
                else if (choix === "3") {
                    const res = await API.post('/billets/scan', {});
                    console.log(`[SCAN] Statut : ${res.data.status} | Date : ${res.data.date}`);
                } 
                else if (choix === "4") {
                    process.exit();
                }
            } catch (err) {
                console.log("[ECHEC] Requete refusee.");
                if (err.response) console.log(`Cause : ${err.response.data.error}`);
            }
        }
    } catch (e) {
        console.log("[ERREUR] Connexion impossible.");
    }
}

session();