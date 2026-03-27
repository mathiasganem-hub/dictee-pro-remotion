const { google } = require('googleapis');
const http = require('http');
const fs = require('fs');

const CLIENT_ID = process.env.GOOGLE_CLIENT_ID || 'YOUR_GOOGLE_CLIENT_ID';
const CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET || 'YOUR_GOOGLE_CLIENT_SECRET';
const REDIRECT_URI = 'http://localhost:3000/callback';
const TOKEN_PATH = 'youtube_tokens.json';

const oauth2Client = new google.auth.OAuth2(CLIENT_ID, CLIENT_SECRET, REDIRECT_URI);

const SCOPES = ['https://www.googleapis.com/auth/youtube.upload', 'https://www.googleapis.com/auth/youtube'];

// Check if we already have tokens
if (fs.existsSync(TOKEN_PATH)) {
  const tokens = JSON.parse(fs.readFileSync(TOKEN_PATH));
  oauth2Client.setCredentials(tokens);
  console.log('✅ Tokens YouTube déjà configurés !');
  console.log('📅 Expiration:', new Date(tokens.expiry_date).toISOString());
  process.exit(0);
}

// Generate auth URL
const authUrl = oauth2Client.generateAuthUrl({
  access_type: 'offline',
  scope: SCOPES,
  prompt: 'consent'
});

console.log('🔗 OUVRE CE LIEN DANS TON NAVIGATEUR :');
console.log('');
console.log(authUrl);
console.log('');
console.log('⏳ En attente de l\'autorisation sur http://localhost:3000/callback ...');

// Start local server to catch the callback
const server = http.createServer(async (req, res) => {
  if (req.url.startsWith('/callback')) {
    const url = new URL(req.url, 'http://localhost:3000');
    const code = url.searchParams.get('code');
    
    if (code) {
      try {
        const { tokens } = await oauth2Client.getToken(code);
        oauth2Client.setCredentials(tokens);
        fs.writeFileSync(TOKEN_PATH, JSON.stringify(tokens, null, 2));
        
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end('<h1>✅ Authentification YouTube réussie !</h1><p>Tu peux fermer cette page.</p>');
        
        console.log('');
        console.log('🎉 AUTHENTIFICATION YOUTUBE RÉUSSIE !');
        console.log('📁 Tokens sauvegardés dans', TOKEN_PATH);
        
        server.close();
        process.exit(0);
      } catch (err) {
        res.writeHead(500);
        res.end('Erreur: ' + err.message);
        console.error('❌ Erreur:', err.message);
      }
    }
  }
});

server.listen(3000, () => {
  console.log('🌐 Serveur en écoute sur http://localhost:3000');
});
