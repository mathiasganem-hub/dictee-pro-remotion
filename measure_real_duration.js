#!/usr/bin/env node
/**
 * measure_real_duration.js — Parse MP3 frames pour obtenir les VRAIES durées
 * 
 * Usage:
 *   node measure_real_duration.js public/assets/audio4-1.mp3 public/assets/audio4-2.mp3 ...
 *   node measure_real_duration.js public/assets/audio4-{1..3}.mp3
 *   node measure_real_duration.js   (sans args → scanne public/assets/audio*.mp3)
 * 
 * Sortie: tableau prêt à copier-coller dans YoutubeVideo2.tsx
 */

const fs = require('fs');
const path = require('path');

function getMp3Duration(filePath) {
  const buf = fs.readFileSync(filePath);
  const bitrates = [0,32,40,48,56,64,80,96,112,128,160,192,224,256,320,0];
  const sampleRates = [44100, 48000, 32000];

  let offset = 0;
  let totalDuration = 0;

  // Skip ID3v2 tag
  if (buf[0] === 0x49 && buf[1] === 0x44 && buf[2] === 0x33) {
    const size = (buf[6] << 21) | (buf[7] << 14) | (buf[8] << 7) | buf[9];
    offset = size + 10;
  }

  while (offset < buf.length - 4) {
    if (buf[offset] === 0xFF && (buf[offset + 1] & 0xE0) === 0xE0) {
      const header = buf.readUInt32BE(offset);
      const version = (header >> 19) & 3;
      const layer = (header >> 17) & 3;
      const brIndex = (header >> 12) & 0xF;
      const srIndex = (header >> 10) & 3;
      const padding = (header >> 9) & 1;

      if (brIndex === 0 || brIndex === 15 || srIndex === 3 || layer === 0 || version === 1) {
        offset++;
        continue;
      }

      let bitrate, sampleRate, samplesPerFrame;

      if (version === 3) {
        bitrate = bitrates[brIndex] * 1000;
        sampleRate = sampleRates[srIndex];
        samplesPerFrame = 1152;
      } else {
        const br2 = [0,8,16,24,32,40,48,56,64,80,96,112,128,144,160,0];
        bitrate = br2[brIndex] * 1000;
        sampleRate = version === 2 ? [22050,24000,16000][srIndex] : [11025,12000,8000][srIndex];
        samplesPerFrame = 576;
      }

      if (bitrate === 0 || sampleRate === 0) { offset++; continue; }

      const frameSize = Math.floor(samplesPerFrame * bitrate / (8 * sampleRate)) + padding;
      if (frameSize < 1 || offset + frameSize > buf.length) { offset++; continue; }

      totalDuration += samplesPerFrame / sampleRate;
      offset += frameSize;
    } else {
      offset++;
    }
  }

  return Math.round(totalDuration * 100) / 100;
}

// --- Main ---
let files = process.argv.slice(2);

if (files.length === 0) {
  // Auto-detect: scan public/assets for audio*.mp3
  const dir = path.join(__dirname, 'public', 'assets');
  files = fs.readdirSync(dir)
    .filter(f => f.startsWith('audio') && f.endsWith('.mp3'))
    .sort()
    .map(f => path.join(dir, f));
  
  if (files.length === 0) {
    console.error('Aucun fichier audio trouvé dans public/assets/');
    process.exit(1);
  }
}

console.log('📏 MESURE DES VRAIES DURÉES AUDIO (parser MP3)');
console.log('==============================================');

const durations = [];
for (const f of files) {
  const dur = getMp3Duration(f);
  console.log(`  ${path.basename(f)} = ${dur}s`);
  durations.push(dur);
}

console.log('');
console.log('📋 Copier-coller dans YoutubeVideo2.tsx :');
console.log(`const AUDIO_DURATIONS = [${durations.join(', ')}];`);

module.exports = { getMp3Duration };
