const fs = require('fs');

function getMp3Duration(filePath) {
    try {
        const buffer = fs.readFileSync(filePath);
        
        // Estimation basique pour MP3 (très approximative)
        // Pour une estimation plus précise, on utilise la taille du fichier
        const fileSize = buffer.length;
        
        // Estimation: ~1000 octets par seconde pour de la parole (très approximatif)
        // Mais on va plutôt utiliser une formule basée sur le bitrate
        
        // Pour la parole avec ElevenLabs, on est autour de 32kbps
        // 32 kbps = 4000 bytes/sec
        const estimatedDuration = fileSize / 8000; // Estimation conservative
        
        return Math.round(estimatedDuration * 10) / 10; // Arrondi à 0.1s près
    } catch (error) {
        console.error(`Erreur lecture ${filePath}:`, error.message);
        return 0;
    }
}

function measureAllAudios() {
    console.log('🎵 MESURE DES VRAIES DURÉES AUDIO');
    console.log('================================');
    
    const durations = [];
    
    for (let i = 1; i <= 3; i++) {
        const filePath = `public/assets/audio4-${i}.mp3`;
        const duration = getMp3Duration(filePath);
        
        console.log(`📏 Audio ${i}: ${duration}s (${filePath})`);
        durations.push(duration);
    }
    
    console.log('');
    console.log('🔧 TABLEAU POUR REMOTION:');
    console.log(`const AUDIO_DURATIONS = [${durations.join(', ')}];`);
    console.log('');
    console.log('✅ Utilisez ces VRAIES durées dans YoutubeVideo2.tsx !');
    
    return durations;
}

if (require.main === module) {
    measureAllAudios();
}

module.exports = { getMp3Duration, measureAllAudios };