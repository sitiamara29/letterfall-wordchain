import { CONFIG } from './config.js';
import { isValidWord } from './dictionary.js';

export function matchWordToRafts(word, rafts) {
  const lowerWord = word.toLowerCase();
  const availableRafts = rafts.filter(r => !r.sinking);
  const matchedRafts = [];
  
  for (let i = 0; i < lowerWord.length; i++) {
    const char = lowerWord[i].toUpperCase();
    let foundIndex = -1;
    
    for (let j = 0; j < availableRafts.length; j++) {
      if (availableRafts[j].letter === char && !matchedRafts.includes(availableRafts[j])) {
        foundIndex = j;
        break;
      }
    }
    
    if (foundIndex === -1) {
      return null;
    }
    matchedRafts.push(availableRafts[foundIndex]);
  }
  
  return matchedRafts;
}

export function validateChainRule(newWord, lastWord) {
  if (!lastWord) return true;
  
  const lowerNew = newWord.toLowerCase();
  const lowerLast = lastWord.toLowerCase();
  
  for (let i = 0; i < lowerNew.length; i++) {
    if (lowerLast.includes(lowerNew[i])) {
      return true;
    }
  }
  return false;
}

export function getSharedLetterIndices(newWord, lastWord) {
  if (!lastWord) return { newIndices: [], lastIndices: [] };
  const lowerNew = newWord.toLowerCase();
  const lowerLast = lastWord.toLowerCase();
  
  const newIndices = [];
  const lastIndices = [];
  
  for (let i = 0; i < lowerNew.length; i++) {
    if (lowerLast.includes(lowerNew[i])) {
      newIndices.push(i);
    }
  }
  for (let j = 0; j < lowerLast.length; j++) {
    if (lowerNew.includes(lowerLast[j])) {
      lastIndices.push(j);
    }
  }
  return { newIndices, lastIndices };
}

export function processSubmittedWord(word, rafts, gameState, addParticle, playSound) {
  const trimmed = word.trim().toLowerCase();
  if (trimmed.length < 2) {
    playSound('typo');
    return { success: false, reason: 'Word too short (min 2 letters)' };
  }
  
  if (!isValidWord(trimmed)) {
    playSound('typo');
    return { success: false, reason: 'Not in dictionary' };
  }
  
  const matchedRafts = matchWordToRafts(trimmed, rafts);
  if (!matchedRafts) {
    playSound('typo');
    return { success: false, reason: 'Letters not visible on screen' };
  }
  
  const chained = validateChainRule(trimmed, gameState.lastWord);
  if (!chained && gameState.lastWord) {
    playSound('typo');
    return { success: false, reason: `Chain broken! Must share a letter with "${gameState.lastWord.toUpperCase()}"` };
  }
  
  playSound('chime');
  
  for (const r of matchedRafts) {
    r.sinking = true;
    addParticle('splash', r.x + r.width / 2, r.y + r.height / 2, r.letter);
  }
  
  if (gameState.lastWord) {
    if (chained) {
      gameState.multiplier++;
      playSound('bonus');
    } else {
      gameState.multiplier = 1;
    }
  } else {
    gameState.multiplier = 1;
  }
  
  const baseScore = trimmed.length * CONFIG.POINTS_PER_LETTER;
  const wordScore = baseScore * gameState.multiplier;
  gameState.score += wordScore;
  
  gameState.wordsFormedCount++;
  if (trimmed.length > gameState.bestWordLength) {
    gameState.bestWordLength = trimmed.length;
    gameState.bestWord = trimmed;
  }
  
  let inkwellTriggered = false;
  if (trimmed.length >= CONFIG.INKWELL_THRESHOLD) {
    inkwellTriggered = true;
    playSound('bonus');
    const activeRafts = rafts.filter(r => !r.sinking);
    if (activeRafts.length > 0) {
      let lowest = activeRafts[0];
      for (const r of activeRafts) {
        if (r.y > lowest.y) lowest = r;
      }
      lowest.sinking = true;
      addParticle('sparkle', lowest.x + lowest.width / 2, lowest.y + lowest.height / 2, 'BONUS!');
    }
  }
  
  gameState.lastWord = trimmed;
  gameState.lastWordRafts = matchedRafts;
  
  const avgX = matchedRafts.reduce((sum, r) => sum + r.x + r.width/2, 0) / matchedRafts.length;
  const avgY = matchedRafts.reduce((sum, r) => sum + r.y + r.height/2, 0) / matchedRafts.length;
  addParticle('popup', avgX, avgY, `+${wordScore} (x${gameState.multiplier})`);
  
  return { success: true, inkwell: inkwellTriggered };
}
