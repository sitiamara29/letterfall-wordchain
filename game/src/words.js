import { isValidWord } from './dictionary.js';
import { CONFIG } from './config.js';

export function getSharedLettersCount(word1, word2) {
  if (!word1 || !word2) return 0;
  const set1 = new Set(word1.toUpperCase().split(''));
  const set2 = new Set(word2.toUpperCase().split(''));
  let shared = 0;
  for (const ch of set1) {
    if (set2.has(ch)) shared++;
  }
  return shared;
}

export function trySubmitWord(typedWord, rafts, gameState, particleManager, sfx) {
  const cleanWord = typedWord.trim().toUpperCase();
  if (cleanWord.length < 2) {
    return { success: false, reason: 'Word too short (min 2 letters)' };
  }

  if (!isValidWord(cleanWord)) {
    return { success: false, reason: `'${cleanWord}' not in dictionary` };
  }

  // Check Chain Rule (every word after the first must share at least 1 letter with the last word)
  if (gameState.wordsFormedCount > 0 && gameState.lastWord) {
    const shared = getSharedLettersCount(cleanWord, gameState.lastWord);
    if (shared < 1) {
      return { 
        success: false, 
        reason: `Chain Broken! Must share a letter with '${gameState.lastWord}'` 
      };
    }
  }

  // Find matching rafts on screen for each letter of cleanWord
  const usedRafts = [];
  const unmatchedRafts = rafts.filter(r => !r.sinking);

  for (let i = 0; i < cleanWord.length; i++) {
    const char = cleanWord[i];
    const raftIdx = unmatchedRafts.findIndex(r => r.letter === char && !r.matchedInWord);
    
    if (raftIdx === -1) {
      // Release any temporarily marked rafts
      usedRafts.forEach(r => r.matchedInWord = false);
      return { success: false, reason: `Letter '${char}' not available on drifting rafts` };
    }
    
    const matchedRaft = unmatchedRafts[raftIdx];
    matchedRaft.matchedInWord = true;
    usedRafts.push(matchedRaft);
    unmatchedRafts.splice(raftIdx, 1);
  }

  // Word is fully valid and matched! Trigger sinking & score calculation
  const wordLength = cleanWord.length;
  let basePoints = wordLength * CONFIG.POINTS_PER_LETTER * wordLength;
  
  // Apply chain multiplier
  if (gameState.wordsFormedCount > 0) {
    gameState.multiplier *= 2; // Double multiplier on chain!
  } else {
    gameState.multiplier = 1;
  }

  const finalPoints = basePoints * gameState.multiplier;
  gameState.score += finalPoints;
  gameState.wordsFormedCount++;
  gameState.lastWord = cleanWord;
  gameState.lastWordRafts = [...usedRafts];

  if (wordLength > (gameState.bestWordLength || 0)) {
    gameState.bestWord = cleanWord;
    gameState.bestWordLength = wordLength;
  }

  // Sink matched rafts
  usedRafts.forEach(r => {
    r.sinking = true;
    r.sinkProgress = 0;
    if (particleManager) {
      particleManager.spawnWordPop(r.x + r.width / 2, r.y + r.height / 2, cleanWord);
    }
  });

  // Inkwell bonus for 6+ letter words
  let bonusTriggered = false;
  if (wordLength >= CONFIG.INKWELL_THRESHOLD) {
    bonusTriggered = true;
    gameState.score += 500;
    if (particleManager) {
      particleManager.spawnBonusPopup(CONFIG.CANVAS_WIDTH / 2, 200, 'INKWELL BONUS +500!');
    }
  }

  if (particleManager) {
    particleManager.spawnScorePopup(CONFIG.RIVER_X + CONFIG.RIVER_WIDTH / 2, 250, `+${finalPoints} (x${gameState.multiplier})`);
  }

  return { success: true, word: cleanWord, points: finalPoints, multiplier: gameState.multiplier, bonusTriggered };
}
