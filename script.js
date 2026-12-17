// Magic Library — Chamber 1: The First Shelf
// The player swaps three enchanted books into Moon → Star → Sun order.

const screens = ['homeScreen', 'levelsScreen', 'gameScreen', 'riddleScreen', 'symbolScreen', 'curseScreen', 'finalScreen', 'winScreen'];
const levelInfo = [
  { name: 'The First Shelf', detail: 'Arrange the Moon, Star and Sun', unlocked: true },
  { name: 'Enchanted Books', detail: 'Follow clues to unlock the next door', unlocked: false },
  { name: 'The Lost Symbols', detail: 'Decode three ancient magical marks', unlocked: false },
  { name: 'Cursed Library', detail: 'Avoid magical traps and hazards', unlocked: false },
  { name: 'The Final Passage', detail: 'Face the ultimate library puzzle', unlocked: false }
];

const bookTypes = [
  { name: 'MOON', symbol: '☾', id: 'moon' },
  { name: 'STAR', symbol: '✦', id: 'star' },
  { name: 'SUN', symbol: '☼', id: 'sun' }
];

const $ = (id) => document.getElementById(id);
let unlockedLevel = 1;
let currentBooks = [];
let selectedIndex = null;
let moves = 0;
let seconds = 0;
let timerInterval = null;
let completedScore = 100;
let gameFinished = false;

function showScreen(screenId) {
  screens.forEach((id) => $(id).classList.toggle('hidden', id !== screenId));
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function stopTimer() {
  if (timerInterval !== null) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

function getScore() {
  // Start at 100. Extra swaps and elapsed time gently reduce the score.
  return Math.max(10, 100 - Math.max(0, moves - 2) * 5 - Math.floor(seconds / 15) * 2);
}

function updateStats() {
  $('moves').textContent = moves;
  $('timer').textContent = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
  $('score').textContent = getScore();
}

function renderLevels() {
  $('levelList').innerHTML = '';
  levelInfo.forEach((level, index) => {
    const isUnlocked = index < unlockedLevel;
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `level-card ${isUnlocked ? 'available' : 'locked'}`;
    card.disabled = !isUnlocked;

    const number = document.createElement('div');
    number.className = 'level-number';
    number.textContent = `CHAMBER 0${index + 1}`;
    const name = document.createElement('div');
    name.className = 'level-name';
    name.textContent = level.name;
    const detail = document.createElement('div');
    detail.className = 'level-status';
    detail.textContent = isUnlocked ? '✧ Unlocked — Play now' : '🔒 Locked — Complete the previous level';

    card.append(number, name, detail);
    if (isUnlocked) {
      card.addEventListener('click', () => startLevel(index + 1));
    }
    $('levelList').appendChild(card);
  });
}

function startLevel(level) {
  if (level === 2) { startRiddleLevel(); return; }
  if (level === 3) { startSymbolLevel(); return; }
  if (level === 4) { startCurseLevel(); return; }
  if (level === 5) { startFinalLevel(); return; }
  if (level !== 1) { alert('This chamber is coming soon!'); return; }

  stopTimer();
  moves = 0;
  seconds = 0;
  selectedIndex = null;
  gameFinished = false;
  // Deliberately shuffled starting order; solve it with two swaps.
  currentBooks = [bookTypes[2], bookTypes[0], bookTypes[1]];

  $('levelLabel').textContent = 'CHAMBER 01';
  $('feedback').textContent = 'Choose two books to swap their places.';
  $('feedback').className = 'feedback';
  $('checkButton').disabled = false;
  updateStats();
  renderBooks();
  showScreen('gameScreen');

  timerInterval = setInterval(() => {
    if (!gameFinished) {
      seconds += 1;
      updateStats();
    }
  }, 1000);
}

function renderBooks() {
  const shelf = $('bookSlots');
  shelf.innerHTML = '';

  currentBooks.forEach((book, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `book${selectedIndex === index ? ' selected' : ''}`;
    button.setAttribute('aria-label', `${book.name} book, position ${index + 1}`);
    button.setAttribute('aria-pressed', String(selectedIndex === index));
    button.innerHTML = `<span class="symbol" aria-hidden="true">${book.symbol}</span><span class="book-name">${book.name}</span><span class="book-position">${index + 1}</span>`;
    button.addEventListener('click', () => selectBook(index));
    shelf.appendChild(button);
  });
}

function selectBook(index) {
  if (gameFinished) return;

  if (selectedIndex === null) {
    selectedIndex = index;
    $('feedback').textContent = `${currentBooks[index].name} selected. Now choose another book.`;
  } else if (selectedIndex === index) {
    selectedIndex = null;
    $('feedback').textContent = 'Selection cleared. Choose a book to swap.';
  } else {
    const firstName = currentBooks[selectedIndex].name;
    const secondName = currentBooks[index].name;
    [currentBooks[selectedIndex], currentBooks[index]] = [currentBooks[index], currentBooks[selectedIndex]];
    selectedIndex = null;
    moves += 1;
    $('feedback').textContent = `${firstName} and ${secondName} swapped! Check your arrangement when ready.`;
  }

  $('feedback').className = 'feedback';
  updateStats();
  renderBooks();
}

function checkArrangement() {
  if (gameFinished) return;

  if (selectedIndex !== null) {
    $('feedback').textContent = 'Choose a second book or tap the selected book again to cancel.';
    $('feedback').className = 'feedback bad';
    return;
  }

  const correct = currentBooks.every((book, index) => book.id === bookTypes[index].id);
  if (correct) {
    gameFinished = true;
    stopTimer();
    completedScore = getScore();
    $('finalScore').textContent = completedScore;
    $('feedback').textContent = 'Perfect! The Moon, Star and Sun are in the correct order.';
    $('feedback').className = 'feedback good';
    $('checkButton').disabled = true;
    unlockedLevel = Math.max(unlockedLevel, 2);
    showScreen('winScreen');
  } else {
    $('feedback').textContent = 'Not quite! Read the clue again: Moon → Star → Sun.';
    $('feedback').className = 'feedback bad';
  }
}

function goToLevels() {
  stopTimer();
  renderLevels();
  showScreen('levelsScreen');
}

$('startButton').addEventListener('click', () => startLevel(1));
$('levelsButton').addEventListener('click', () => {
  renderLevels();
  showScreen('levelsScreen');
});
$('checkButton').addEventListener('click', checkArrangement);
$('restartButton').addEventListener('click', () => startLevel(1));
$('nextButton').addEventListener('click', goToLevels);
$('winLevelsButton').addEventListener('click', goToLevels);

document.querySelectorAll('[data-back]').forEach((button) => {
  button.addEventListener('click', () => {
    if (!$('gameScreen').classList.contains('hidden')) {
      goToLevels();
    } else {
      showScreen('homeScreen');
    }
  });
});

renderLevels();


// Chamber 2 — The Enchanted Riddles
const riddles = [
  { title: 'The Silent Witness', question: 'I have a face and two hands, but no arms or legs. What am I?', answers: ['A clock', 'A mirror', 'A book'], correct: 'A clock', hint: 'You look at me to know the time.' },
  { title: 'The More I Dry', question: 'The more I dry, the wetter I become. What am I?', answers: ['A candle', 'A towel', 'The sun'], correct: 'A towel', hint: 'You often use me after a bath.' },
  { title: 'The Magical Echo', question: 'I speak without a mouth and hear without ears. I have no body, but I come alive with a sound. What am I?', answers: ['An echo', 'A shadow', 'The wind'], correct: 'An echo', hint: 'You may hear me call back in a canyon.' }
];
let riddleIndex = 0;
let riddleChoice = null;
let riddleMoves = 0;
let riddleSeconds = 0;
let riddleHintUsed = false;
let riddleTimerInterval = null;
let riddleScoreValue = 150;

function stopRiddleTimer() {
  if (riddleTimerInterval !== null) { clearInterval(riddleTimerInterval); riddleTimerInterval = null; }
}
function updateRiddleStats() {
  $('riddleProgress').textContent = `${riddleIndex + 1} / ${riddles.length}`;
  $('riddleTimer').textContent = `${String(Math.floor(riddleSeconds / 60)).padStart(2, '0')}:${String(riddleSeconds % 60).padStart(2, '0')}`;
  $('riddleScore').textContent = riddleScoreValue;
}
function startRiddleLevel() {
  stopTimer(); stopRiddleTimer();
  riddleIndex = 0; riddleChoice = null; riddleMoves = 0; riddleSeconds = 0; riddleHintUsed = false; riddleScoreValue = 150;
  renderRiddle(); showScreen('riddleScreen');
  riddleTimerInterval = setInterval(() => { riddleSeconds++; updateRiddleStats(); }, 1000);
}
function renderRiddle() {
  const r = riddles[riddleIndex];
  $('riddleTitle').textContent = r.title;
  $('riddleQuestion').textContent = r.question;
  $('riddleAnswers').innerHTML = '';
  riddleChoice = null;
  riddleHintUsed = false;
  $('hintText').textContent = '';
  $('hintButton').disabled = false;
  $('riddleFeedback').textContent = 'Choose the answer you think is correct.';
  $('riddleFeedback').className = 'feedback';
  $('submitRiddleButton').disabled = false;
  r.answers.forEach(answer => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'riddle-option'; b.textContent = answer;
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => {
      riddleChoice = answer;
      document.querySelectorAll('.riddle-option').forEach(el => { el.classList.toggle('chosen', el === b); el.setAttribute('aria-pressed', String(el === b)); });
    });
    $('riddleAnswers').appendChild(b);
  });
  updateRiddleStats();
}
function revealRiddleHint() {
  if (riddleHintUsed) return;
  riddleHintUsed = true; riddleScoreValue = Math.max(30, riddleScoreValue - 10);
  $('hintText').textContent = `Hint: ${riddles[riddleIndex].hint}`;
  $('hintButton').disabled = true; updateRiddleStats();
}
function submitRiddleAnswer() {
  if (!riddleChoice) {
    $('riddleFeedback').textContent = 'Choose an answer first.';
    $('riddleFeedback').className = 'feedback bad'; return;
  }
  riddleMoves++;
  if (riddleChoice !== riddles[riddleIndex].correct) {
    riddleScoreValue = Math.max(30, riddleScoreValue - 15);
    $('riddleFeedback').textContent = 'Not quite. Try another answer!';
    $('riddleFeedback').className = 'feedback bad';
    updateRiddleStats(); return;
  }
  $('riddleFeedback').textContent = 'Correct! The enchanted page glows. ✨';
  $('riddleFeedback').className = 'feedback good';
  $('submitRiddleButton').disabled = true;
  if (riddleIndex < riddles.length - 1) {
    setTimeout(() => { riddleIndex++; renderRiddle(); }, 700);
  } else {
    stopRiddleTimer();
    riddleScoreValue = Math.max(30, riddleScoreValue - Math.floor(riddleSeconds / 20) * 2);
    $('finalScore').textContent = riddleScoreValue;
    $('winScreen').querySelector('.eyebrow').textContent = 'CHAMBER 02 COMPLETE';
    $('winScreen').querySelector('h2').innerHTML = 'Riddle <em>Master!</em>';
    $('winScreen').querySelector('.intro').textContent = 'All three enchanted riddles are solved. The next chamber is now unlocked!';
    $('nextButton').textContent = 'Return to Chambers →';
    unlockedLevel = Math.max(unlockedLevel, 3);
    showScreen('winScreen');
  }
  updateRiddleStats();
}
$('hintButton').addEventListener('click', revealRiddleHint);
$('submitRiddleButton').addEventListener('click', submitRiddleAnswer);
$('restartRiddleButton').addEventListener('click', startRiddleLevel);


// Chamber 3 — The Lost Symbols
const symbolPuzzles = [
  { title: 'The Keeper’s Mark', question: 'Which ancient mark stands for wisdom and learning?', choices: [{label:'Owl',icon:'🦉'},{label:'Flame',icon:'🔥'},{label:'Wave',icon:'🌊'}], answer:'Owl', hint:'A quiet night bird is often linked with wisdom.' },
  { title: 'The Passage Seal', question: 'Which symbol represents a journey and direction?', choices: [{label:'Key',icon:'🗝️'},{label:'Compass',icon:'🧭'},{label:'Crown',icon:'👑'}], answer:'Compass', hint:'It helps travellers find their way.' },
  { title: 'The Final Tablet', question: 'Which mark represents the cycle of day and night?', choices: [{label:'Mountain',icon:'⛰️'},{label:'Moon and Sun',icon:'☀️🌙'},{label:'Leaf',icon:'🍃'}], answer:'Moon and Sun', hint:'Look to the sky for these two lights.' }
];
let symbolIndex=0, symbolChoice=null, symbolSeconds=0, symbolScoreValue=180, symbolHintUsed=false, symbolTimerInterval=null;
function stopSymbolTimer(){ if(symbolTimerInterval!==null){clearInterval(symbolTimerInterval);symbolTimerInterval=null;} }
function updateSymbolStats(){ $('symbolProgress').textContent=`${symbolIndex+1} / ${symbolPuzzles.length}`; $('symbolTimer').textContent=`${String(Math.floor(symbolSeconds/60)).padStart(2,'0')}:${String(symbolSeconds%60).padStart(2,'0')}`; $('symbolScore').textContent=symbolScoreValue; }
function startSymbolLevel(){ stopTimer(); stopRiddleTimer(); stopSymbolTimer(); symbolIndex=0;symbolChoice=null;symbolSeconds=0;symbolScoreValue=180;symbolHintUsed=false;renderSymbolPuzzle();showScreen('symbolScreen');symbolTimerInterval=setInterval(()=>{symbolSeconds++;updateSymbolStats();},1000); }
function renderSymbolPuzzle(){ const q=symbolPuzzles[symbolIndex];symbolChoice=null;symbolHintUsed=false;$('symbolTitle').textContent=q.title;$('symbolQuestion').textContent=q.question;$('symbolChoices').innerHTML='';$('symbolHint').textContent='';$('symbolHintButton').disabled=false;$('symbolFeedback').textContent='Study the clue and choose a symbol.';$('symbolFeedback').className='feedback';$('submitSymbolButton').disabled=false;q.choices.forEach(c=>{const b=document.createElement('button');b.type='button';b.className='symbol-choice';b.innerHTML=`<span class="symbol-picture" aria-hidden="true">${c.icon}</span><span>${c.label}</span>`;b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>{symbolChoice=c.label;document.querySelectorAll('.symbol-choice').forEach(el=>{const active=el===b;el.classList.toggle('chosen',active);el.setAttribute('aria-pressed',String(active));});});$('symbolChoices').appendChild(b);});updateSymbolStats(); }
function revealSymbolHint(){if(symbolHintUsed)return;symbolHintUsed=true;symbolScoreValue=Math.max(30,symbolScoreValue-10);$('symbolHint').textContent=`Hint: ${symbolPuzzles[symbolIndex].hint}`;$('symbolHintButton').disabled=true;updateSymbolStats();}
function submitSymbolAnswer(){if(!symbolChoice){$('symbolFeedback').textContent='Choose a symbol first.';$('symbolFeedback').className='feedback bad';return;}if(symbolChoice!==symbolPuzzles[symbolIndex].answer){symbolScoreValue=Math.max(30,symbolScoreValue-15);$('symbolFeedback').textContent='That mark does not fit the tablet. Try again!';$('symbolFeedback').className='feedback bad';updateSymbolStats();return;}$('symbolFeedback').textContent='Correct! The ancient mark begins to glow. ✨';$('symbolFeedback').className='feedback good';$('submitSymbolButton').disabled=true;if(symbolIndex<symbolPuzzles.length-1){setTimeout(()=>{symbolIndex++;renderSymbolPuzzle();},650);}else{stopSymbolTimer();symbolScoreValue=Math.max(30,symbolScoreValue-Math.floor(symbolSeconds/20)*2);$('finalScore').textContent=symbolScoreValue;$('winScreen').querySelector('.eyebrow').textContent='CHAMBER 03 COMPLETE';$('winScreen').querySelector('h2').innerHTML='Symbol <em>Seeker!</em>';$('winScreen').querySelector('.intro').textContent='All three lost symbols are decoded. The next chamber is unlocked!';$('nextButton').textContent='Return to Chambers →';unlockedLevel=Math.max(unlockedLevel,4);showScreen('winScreen');}}
$('symbolHintButton').addEventListener('click',revealSymbolHint);$('submitSymbolButton').addEventListener('click',submitSymbolAnswer);$('restartSymbolButton').addEventListener('click',startSymbolLevel);


// Chamber 4 — The Cursed Library: choose the safe door in each trial.
const curseTrials = [
 {title:'The Whispering Doors',question:'The left door whispers, the middle door is silent, and the right door rattles with chains. Which door is safe?',choices:[['Whispering door','🚪'],['Silent door','🗝️'],['Chained door','⛓️']],answer:'Silent door',hint:'The warning says danger makes a sound. Trust the quiet door.'},
 {title:'The Potion Passage',question:'One passage smells of roses, one smells of smoke, and one smells of rotten eggs. Which scent signals a safe garden path?',choices:[['Smoke','🔥'],['Rotten eggs','☠️'],['Roses','🌹']],answer:'Roses',hint:'Choose the pleasant flower scent.'},
 {title:'The Last Lantern',question:'Only one lantern burns with a steady golden flame. Which light should guide you?',choices:[['Flickering blue','🕯️'],['Steady gold','🏮'],['Dark lantern','⚫']],answer:'Steady gold',hint:'A steady light will guide you safely.'}
];
let curseIndex=0, curseChoice=null, curseSeconds=0, curseScoreValue=200, curseHintUsed=false, curseTimerInterval=null;
function stopCurseTimer(){if(curseTimerInterval!==null){clearInterval(curseTimerInterval);curseTimerInterval=null;}}
function updateCurseStats(){$('curseProgress').textContent=`${curseIndex+1} / ${curseTrials.length}`;$('curseTimer').textContent=`${String(Math.floor(curseSeconds/60)).padStart(2,'0')}:${String(curseSeconds%60).padStart(2,'0')}`;$('curseScore').textContent=curseScoreValue;}
function startCurseLevel(){stopTimer();stopRiddleTimer();stopSymbolTimer();stopCurseTimer();curseIndex=0;curseChoice=null;curseSeconds=0;curseScoreValue=200;curseHintUsed=false;renderCurseTrial();showScreen('curseScreen');curseTimerInterval=setInterval(()=>{curseSeconds++;updateCurseStats();},1000);}
function renderCurseTrial(){const q=curseTrials[curseIndex];curseChoice=null;curseHintUsed=false;$('curseTitle').textContent=q.title;$('curseQuestion').textContent=q.question;$('curseChoices').innerHTML='';$('curseHint').textContent='';$('curseHintButton').disabled=false;$('curseFeedback').textContent='Read the warning and choose carefully.';$('curseFeedback').className='feedback';$('submitCurseButton').disabled=false;q.choices.forEach(c=>{const b=document.createElement('button');b.type='button';b.className='curse-choice';b.innerHTML=`<span class="curse-picture" aria-hidden="true">${c[1]}</span><span>${c[0]}</span>`;b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>{curseChoice=c[0];document.querySelectorAll('.curse-choice').forEach(el=>{const active=el===b;el.classList.toggle('chosen',active);el.setAttribute('aria-pressed',String(active));});});$('curseChoices').appendChild(b);});updateCurseStats();}
function revealCurseHint(){if(curseHintUsed)return;curseHintUsed=true;curseScoreValue=Math.max(30,curseScoreValue-10);$('curseHint').textContent=`Hint: ${curseTrials[curseIndex].hint}`;$('curseHintButton').disabled=true;updateCurseStats();}
function submitCurseAnswer(){if(!curseChoice){$('curseFeedback').textContent='Choose a door first.';$('curseFeedback').className='feedback bad';return;}if(curseChoice!==curseTrials[curseIndex].answer){curseScoreValue=Math.max(30,curseScoreValue-15);$('curseFeedback').textContent='A curse blocks that way! Try another choice.';$('curseFeedback').className='feedback bad';updateCurseStats();return;}$('curseFeedback').textContent='Safe passage! The curse weakens. ✨';$('curseFeedback').className='feedback good';$('submitCurseButton').disabled=true;if(curseIndex<curseTrials.length-1){setTimeout(()=>{curseIndex++;renderCurseTrial();},650);}else{stopCurseTimer();curseScoreValue=Math.max(30,curseScoreValue-Math.floor(curseSeconds/20)*2);$('finalScore').textContent=curseScoreValue;$('winScreen').querySelector('.eyebrow').textContent='CHAMBER 04 COMPLETE';$('winScreen').querySelector('h2').innerHTML='Curse <em>Breaker!</em>';$('winScreen').querySelector('.intro').textContent='You passed all three trials and lifted the library curse. The final chamber is unlocked!';$('nextButton').textContent='Return to Chambers →';unlockedLevel=Math.max(unlockedLevel,5);showScreen('winScreen');}}
$('curseHintButton').addEventListener('click',revealCurseHint);$('submitCurseButton').addEventListener('click',submitCurseAnswer);$('restartCurseButton').addEventListener('click',startCurseLevel);


// Chamber 5 — The Final Passage: the Librarian's four-part final test.
const finalTrials = [
  {title:'The Librarian’s Name',question:'I guard every story, yet I am not a lock. I hold knowledge on every shelf. Who am I?',choices:[['The Librarian','📚'],['The Dragon','🐉'],['The Clockmaker','⏳']],answer:'The Librarian',hint:'The answer is the keeper of this magical library.'},
  {title:'The Last Key',question:'Which key opens a door that cannot be touched, but can be entered by the mind?',choices:[['A silver key','🗝️'],['Curiosity','✨'],['A rusty key','🔑']],answer:'Curiosity',hint:'It makes you ask questions and discover new things.'},
  {title:'The True Treasure',question:'What grows the more you share it, and makes every reader richer?',choices:[['Gold','💰'],['Knowledge','📖'],['Silence','🌙']],answer:'Knowledge',hint:'Books are full of it, and teaching spreads it.'},
  {title:'The Final Passage',question:'To finish the adventure, choose what brings all five chambers together.',choices:[['Courage, wisdom and kindness','💫'],['Fear and haste','⚡'],['A locked book','🔒']],answer:'Courage, wisdom and kindness',hint:'The greatest adventure is guided by brave, thoughtful and kind choices.'}
];
let finalIndex=0, finalChoice=null, finalSeconds=0, finalScoreValue=250, finalHintUsed=false, finalTimerInterval=null;
function stopFinalTimer(){if(finalTimerInterval!==null){clearInterval(finalTimerInterval);finalTimerInterval=null;}}
function updateFinalStats(){$('finalProgress').textContent=`${finalIndex+1} / ${finalTrials.length}`;$('finalTimer').textContent=`${String(Math.floor(finalSeconds/60)).padStart(2,'0')}:${String(finalSeconds%60).padStart(2,'0')}`;$('finalPuzzleScore').textContent=finalScoreValue;}
function startFinalLevel(){stopTimer();stopRiddleTimer();stopSymbolTimer();stopCurseTimer();stopFinalTimer();finalIndex=0;finalChoice=null;finalSeconds=0;finalScoreValue=250;finalHintUsed=false;renderFinalTrial();showScreen('finalScreen');finalTimerInterval=setInterval(()=>{finalSeconds++;updateFinalStats();},1000);}
function renderFinalTrial(){const q=finalTrials[finalIndex];finalChoice=null;finalHintUsed=false;$('finalPuzzleTitle').textContent=q.title;$('finalPuzzleQuestion').textContent=q.question;$('finalPuzzleChoices').innerHTML='';$('finalHint').textContent='';$('finalHintButton').disabled=false;$('finalFeedback').textContent='Choose wisely, explorer.';$('finalFeedback').className='feedback';$('submitFinalButton').disabled=false;q.choices.forEach(c=>{const b=document.createElement('button');b.type='button';b.className='curse-choice';b.innerHTML=`<span class="curse-picture" aria-hidden="true">${c[1]}</span><span>${c[0]}</span>`;b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>{finalChoice=c[0];document.querySelectorAll('#finalPuzzleChoices .curse-choice').forEach(el=>{const active=el===b;el.classList.toggle('chosen',active);el.setAttribute('aria-pressed',String(active));});});$('finalPuzzleChoices').appendChild(b);});updateFinalStats();}
function revealFinalHint(){if(finalHintUsed)return;finalHintUsed=true;finalScoreValue=Math.max(30,finalScoreValue-12);$('finalHint').textContent=`Hint: ${finalTrials[finalIndex].hint}`;$('finalHintButton').disabled=true;updateFinalStats();}
function submitFinalAnswer(){if(!finalChoice){$('finalFeedback').textContent='Choose an answer before submitting.';$('finalFeedback').className='feedback bad';return;}if(finalChoice!==finalTrials[finalIndex].answer){finalScoreValue=Math.max(30,finalScoreValue-18);$('finalFeedback').textContent='That is not the answer the library seeks. Try again!';$('finalFeedback').className='feedback bad';updateFinalStats();return;}$('finalFeedback').textContent='The final seal shines brighter! ✨';$('finalFeedback').className='feedback good';$('submitFinalButton').disabled=true;if(finalIndex<finalTrials.length-1){setTimeout(()=>{finalIndex++;renderFinalTrial();},700);}else{stopFinalTimer();finalScoreValue=Math.max(30,finalScoreValue-Math.floor(finalSeconds/20)*2);$('finalScore').textContent=finalScoreValue;$('winScreen').querySelector('.eyebrow').textContent='THE MAGIC LIBRARY RESTORED';$('winScreen').querySelector('h2').innerHTML='Legendary <em>Keeper!</em>';$('winScreen').querySelector('.intro').textContent='You conquered all five chambers. The ancient library is safe, and its stories will shine for generations!';$('nextButton').textContent='Celebrate Your Victory ✨';$('nextButton').onclick=goToLevels;unlockedLevel=6;renderLevels();showScreen('winScreen');}}
$('finalHintButton').addEventListener('click',revealFinalHint);$('submitFinalButton').addEventListener('click',submitFinalAnswer);$('restartFinalButton').addEventListener('click',startFinalLevel);
// Magic Library - Game Logic and Level Management
// Game controls and player interaction management
// Level progression and completion tracking
// Player score calculation and display management
// Game timer and countdown management
// Five-level game structure and navigation management
