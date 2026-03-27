const { google } = require('googleapis');
const fs = require('fs');

const CLIENT_ID = process.env.GOOGLE_CLIENT_ID || 'YOUR_GOOGLE_CLIENT_ID';
const CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET || 'YOUR_GOOGLE_CLIENT_SECRET';

const tokens = JSON.parse(fs.readFileSync('youtube_tokens.json'));
const oauth2 = new google.auth.OAuth2(CLIENT_ID, CLIENT_SECRET, 'http://localhost');
oauth2.setCredentials(tokens);

// Auto-refresh tokens
oauth2.on('tokens', (newTokens) => {
  const updated = { ...tokens, ...newTokens };
  fs.writeFileSync('youtube_tokens.json', JSON.stringify(updated, null, 2));
  console.log('🔄 Tokens rafraîchis');
});

const youtube = google.youtube({ version: 'v3', auth: oauth2 });

const videoPath = process.argv[2];
const title = process.argv[3];
const description = process.argv[4];

async function upload() {
  console.log(`📤 Upload: ${title}`);
  console.log(`📁 Fichier: ${videoPath}`);
  
  const res = await youtube.videos.insert({
    part: 'snippet,status',
    requestBody: {
      snippet: {
        title: title,
        description: description,
        tags: ['dictée', 'orthographe', 'assistante administrative', 'secrétaire', 'français professionnel', 'dicteepro'],
        categoryId: '27', // Education
        defaultLanguage: 'fr',
      },
      status: {
        privacyStatus: 'public',
        selfDeclaredMadeForKids: false,
      },
    },
    media: {
      body: fs.createReadStream(videoPath),
    },
  });

  console.log(`🎉 PUBLIÉ ! Video ID: ${res.data.id}`);
  console.log(`🔗 https://www.youtube.com/watch?v=${res.data.id}`);
}

upload().catch(e => console.error('❌', e.message));
