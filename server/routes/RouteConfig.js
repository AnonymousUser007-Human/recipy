import express from 'express';
import cors from 'cors';

const app = express();
/* Default 3001: port 5000 is often blocked on Windows (EACCES) — reserved by system services */
const PORT = Number(process.env.PORT) || 3001;
const FRONTEND_URL = process.env.FRONTEND_URL;

// Options CORS
const corsOptions = {
     origin: [
          'https://lamba-lia.vercel.app',
          FRONTEND_URL,
          'http://localhost:5173',
          'http://127.0.0.1:5173',
     ].filter(Boolean),
     optionsSuccessStatus: 200, // Pour les anciens navigateurs
};

// Middleware
app.use(cors(corsOptions)); // Utilise CORS avec les options spécifiées
app.use(express.json()); // Middleware pour analyser le JSON

// Exemple de route pour la connexion

// Démarrer le serveur
app.listen(PORT, () => {
     console.log(`Le serveur fonctionne sur http://localhost:${PORT}`);
});

// Exporter l'application pour l'utiliser dans d'autres modules
export default app;