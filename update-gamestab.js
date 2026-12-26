#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src', 'components', 'GameTab.tsx');

console.log('Reading file:', filePath);
let content = fs.readFileSync(filePath, 'utf-8');

console.log('File length before:', content.length);

// Change 1: Allow dissolving balls to continue falling beyond y=700
console.log('\nChange 1: Update position calculation for dissolving balls');
const change1From = 'y: Math.min(700, ball.y + ballSpeed * 16),';
const change1To = 'y: ball.dissolving ? ball.y + ballSpeed * 16 : Math.min(700, ball.y + ballSpeed * 16),';

if (content.includes(change1From)) {
  content = content.replace(change1From, change1To);
  console.log('✅ Change 1 applied');
} else {
  console.error('❌ Change 1 NOT found');
  console.error('Looking for:', change1From);
  process.exit(1);
}

// Change 2: Allow dissolving balls to stay on screen until they fully fade out
console.log('\nChange 2: Update off-screen filter for dissolving balls');
const change2From = 'newBalls = newBalls.filter(ball => ball.y <= 700);';
const change2To = 'newBalls = newBalls.filter(ball => !ball.dissolving || ball.y <= 800);';

if (content.includes(change2From)) {
  content = content.replace(change2From, change2To);
  console.log('✅ Change 2 applied');
} else {
  console.error('❌ Change 2 NOT found');
  console.error('Looking for:', change2From);
  process.exit(1);
}

console.log('\nFile length after:', content.length);
console.log('Writing file:', filePath);

fs.writeFileSync(filePath, content, 'utf-8');

console.log('\n✅ All changes applied successfully!');
console.log('Changes made:');
console.log('1. Dissolving balls now continue falling beyond y=700');
console.log('2. Dissolving balls can extend to y=800 for fade-out animation');
