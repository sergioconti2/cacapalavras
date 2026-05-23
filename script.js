const languageSelect = document.getElementById("language-select");
const difficultySelect = document.getElementById("difficulty-select");
const newGameButton = document.getElementById("new-game-button");
const timerElement = document.getElementById("timer");
const progressElement = document.getElementById("progress");
const helperTextElement = document.getElementById("helper-text");
const resultMessageElement = document.getElementById("result-message");
const gridElement = document.getElementById("grid");
const wordListElement = document.getElementById("word-list");
const eyebrowTextElement = document.getElementById("eyebrow-text");
const pageTitleElement = document.getElementById("page-title");
const heroCopyElement = document.getElementById("hero-copy");
const languageLabelElement = document.getElementById("language-label");
const difficultyLabelElement = document.getElementById("difficulty-label");
const timerLabelElement = document.getElementById("timer-label");
const progressLabelElement = document.getElementById("progress-label");
const directionsLabelElement = document.getElementById("directions-label");
const wordsTitleElement = document.getElementById("words-title");
const messageTitleElement = document.getElementById("message-title");

const i18n = {
  ptBR: {
    pageLanguage: "pt-BR",
    pageTitle: "Caça-Palavras Global",
    eyebrow: "Vamos brincar ?",
    hero: "Escolha o idioma, ajuste o nível e encontre todas as palavras no tabuleiro antes do tempo voar.",
    languageLabel: "Idioma",
    difficultyLabel: "Nível",
    newGame: "Novo jogo",
    timerLabel: "Tempo",
    progressLabel: "Progresso",
    directionsLabel: "Direções",
    wordsTitle: "Palavras para encontrar",
    messageTitle: "Mensagem",
    languageOptions: {
      ptBR: "Português do Brasil",
      enUS: "Inglês",
      esES: "Espanhol"
    },
    difficultyOptions: {
      easy: "Fácil",
      medium: "Médio",
      expert: "Expert"
    },
    helper: "Arraste em linha reta na horizontal, vertical ou diagonal para marcar uma palavra.",
    waiting: "Complete o tabuleiro para descobrir seu desempenho.",
    resultFast: "Parabéns , Você é rápido para resolver a caça-palavras !!!",
    resultMedium: "Parabéns , Você conseguiu resolver em tempo considerável !!!",
    resultSlow: "Você demorou muito para resolver , tem que treinar mais !!!"
  },
  enUS: {
    pageLanguage: "en",
    pageTitle: "Global Word Search",
    eyebrow: "Shall we play?",
    hero: "Choose the language, set the level, and find every word on the board before time flies.",
    languageLabel: "Language",
    difficultyLabel: "Level",
    newGame: "New game",
    timerLabel: "Time",
    progressLabel: "Progress",
    directionsLabel: "Directions",
    wordsTitle: "Words to find",
    messageTitle: "Message",
    languageOptions: {
      ptBR: "Brazilian Portuguese",
      enUS: "English",
      esES: "Spanish"
    },
    difficultyOptions: {
      easy: "Easy",
      medium: "Medium",
      expert: "Expert"
    },
    helper: "Drag in a straight horizontal, vertical, or diagonal line to mark a word.",
    waiting: "Finish the board to reveal your performance message.",
    resultFast: "Congratulations, you're quick to solve the word search puzzle!",
    resultMedium: "Congratulations, you solved it in a reasonable amount of time!",
    resultSlow: "You took too long to solve it, you need more practice!"
  },
  esES: {
    pageLanguage: "es",
    pageTitle: "Sopa de Letras Global",
    eyebrow: "¿Vamos a jugar?",
    hero: "Elige el idioma, ajusta el nivel y encuentra todas las palabras del tablero antes de que el tiempo vuele.",
    languageLabel: "Idioma",
    difficultyLabel: "Nivel",
    newGame: "Nuevo juego",
    timerLabel: "Tiempo",
    progressLabel: "Progreso",
    directionsLabel: "Direcciones",
    wordsTitle: "Palabras para encontrar",
    messageTitle: "Mensaje",
    languageOptions: {
      ptBR: "Portugués de Brasil",
      enUS: "Inglés",
      esES: "Español"
    },
    difficultyOptions: {
      easy: "Fácil",
      medium: "Medio",
      expert: "Experto"
    },
    helper: "Arrastra en linea recta horizontal, vertical o diagonal para marcar una palabra.",
    waiting: "Completa el tablero para descubrir tu mensaje de desempeño.",
    resultFast: "Felicidades, eres rápido para resolver la sopa de letras!",
    resultMedium: "Felicidades, lograste resolverla en un tiempo considerable!",
    resultSlow: "Tardaste mucho en resolverla, necesitas practicar más!"
  }
};

const difficultySettings = {
  easy: { size: 10, words: 6, minLength: 4, maxLength: 7 },
  medium: { size: 13, words: 8, minLength: 5, maxLength: 9 },
  expert: { size: 16, words: 10, minLength: 6, maxLength: 11 }
};

const directionPool = [
  { rowStep: 0, colStep: 1 },
  { rowStep: 0, colStep: -1 },
  { rowStep: 1, colStep: 0 },
  { rowStep: -1, colStep: 0 },
  { rowStep: 1, colStep: 1 },
  { rowStep: 1, colStep: -1 },
  { rowStep: -1, colStep: 1 },
  { rowStep: -1, colStep: -1 }
];

const state = {
  language: "ptBR",
  difficulty: "easy",
  timerId: null,
  secondsElapsed: 0,
  grid: [],
  cellElements: [],
  placements: [],
  words: [],
  foundWords: new Set(),
  dragStart: null,
  dragCurrent: null,
  activePath: [],
  activePointerId: null
};

function applyTranslations() {
  const translation = i18n[state.language];

  document.documentElement.lang = translation.pageLanguage;
  document.title = translation.pageTitle;
  eyebrowTextElement.textContent = translation.eyebrow;
  pageTitleElement.textContent = translation.pageTitle;
  heroCopyElement.textContent = translation.hero;
  languageLabelElement.textContent = translation.languageLabel;
  difficultyLabelElement.textContent = translation.difficultyLabel;
  newGameButton.textContent = translation.newGame;
  timerLabelElement.textContent = translation.timerLabel;
  progressLabelElement.textContent = translation.progressLabel;
  directionsLabelElement.textContent = translation.directionsLabel;
  wordsTitleElement.textContent = translation.wordsTitle;
  messageTitleElement.textContent = translation.messageTitle;
  helperTextElement.textContent = translation.helper;
  wordListElement.setAttribute("aria-label", translation.wordsTitle);

  languageSelect.options[0].textContent = translation.languageOptions.ptBR;
  languageSelect.options[1].textContent = translation.languageOptions.enUS;
  languageSelect.options[2].textContent = translation.languageOptions.esES;

  difficultySelect.options[0].textContent = translation.difficultyOptions.easy;
  difficultySelect.options[1].textContent = translation.difficultyOptions.medium;
  difficultySelect.options[2].textContent = translation.difficultyOptions.expert;
}

function startNewGame() {
  state.language = languageSelect.value;
  state.difficulty = difficultySelect.value;
  applyTranslations();
  resetTimer();
  resultMessageElement.textContent = i18n[state.language].waiting;
  state.foundWords.clear();

  const config = difficultySettings[state.difficulty];
  const sourceWords = getCandidateWords(state.language, config.minLength, config.maxLength);
  const selectedWords = selectUniqueWords(sourceWords, config.words);
  const board = buildBoard(config.size, selectedWords);

  state.grid = board.grid;
  state.placements = board.placements;
  state.words = selectedWords;

  renderBoard(config.size);
  renderWordList();
  updateProgress();
  startTimer();
}

function getCandidateWords(language, minLength, maxLength) {
  const collection = WORD_DATABASE[language] || [];
  return collection.filter((word) => word.length >= minLength && word.length <= maxLength);
}

function selectUniqueWords(words, amount) {
  const pool = [...words];
  shuffle(pool);
  return pool.slice(0, amount);
}

function buildBoard(size, words) {
  for (let attempt = 0; attempt < 300; attempt += 1) {
    const grid = Array.from({ length: size }, () => Array(size).fill(""));
    const placements = [];
    let success = true;

    for (const word of words) {
      const placement = placeWord(grid, word);
      if (!placement) {
        success = false;
        break;
      }
      placements.push(placement);
    }

    if (success) {
      fillEmptyCells(grid);
      return { grid, placements };
    }
  }

  throw new Error("Nao foi possivel montar o tabuleiro.");
}

function placeWord(grid, word) {
  const size = grid.length;
  const attempts = [];

  for (const direction of directionPool) {
    for (let row = 0; row < size; row += 1) {
      for (let col = 0; col < size; col += 1) {
        attempts.push({ row, col, ...direction });
      }
    }
  }

  shuffle(attempts);

  for (const attempt of attempts) {
    const path = [];
    let fits = true;

    for (let index = 0; index < word.length; index += 1) {
      const row = attempt.row + attempt.rowStep * index;
      const col = attempt.col + attempt.colStep * index;

      if (row < 0 || col < 0 || row >= size || col >= size) {
        fits = false;
        break;
      }

      const existing = grid[row][col];
      if (existing && existing !== word[index]) {
        fits = false;
        break;
      }

      path.push({ row, col });
    }

    if (!fits) {
      continue;
    }

    path.forEach((position, index) => {
      grid[position.row][position.col] = word[index];
    });

    return { word, path };
  }

  return null;
}

function fillEmptyCells(grid) {
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  for (let row = 0; row < grid.length; row += 1) {
    for (let col = 0; col < grid.length; col += 1) {
      if (!grid[row][col]) {
        grid[row][col] = letters[Math.floor(Math.random() * letters.length)];
      }
    }
  }
}

function renderBoard(size) {
  gridElement.innerHTML = "";
  gridElement.style.gridTemplateColumns = `repeat(${size}, minmax(0, 1fr))`;
  state.cellElements = [];

  for (let row = 0; row < size; row += 1) {
    const rowCells = [];

    for (let col = 0; col < size; col += 1) {
      const cell = document.createElement("button");
      cell.type = "button";
      cell.className = "cell";
      cell.textContent = state.grid[row][col];
      cell.dataset.row = String(row);
      cell.dataset.col = String(col);
      cell.addEventListener("pointerdown", handlePointerDown);
      gridElement.appendChild(cell);
      rowCells.push(cell);
    }

    state.cellElements.push(rowCells);
  }
}

function renderWordList() {
  wordListElement.innerHTML = "";

  state.words.forEach((word, index) => {
    const item = document.createElement("span");
    item.className = "word-chip";
    item.textContent = word;
    item.dataset.word = word;
    wordListElement.appendChild(item);

    if (index < state.words.length - 1) {
      const separator = document.createElement("span");
      separator.className = "word-separator";
      separator.textContent = " • ";
      wordListElement.appendChild(separator);
    }
  });
}

function handlePointerDown(event) {
  const cell = event.currentTarget;
  state.activePointerId = event.pointerId;
  state.dragStart = getCellPosition(cell);
  state.dragCurrent = state.dragStart;
  updateActivePath();
}

function handlePointerMove(event) {
  if (!state.dragStart || event.pointerId !== state.activePointerId) {
    return;
  }

  const hoveredCell = document.elementFromPoint(event.clientX, event.clientY)?.closest(".cell");
  if (!hoveredCell) {
    return;
  }

  state.dragCurrent = getCellPosition(hoveredCell);
  updateActivePath();
}

function handlePointerUp(event) {
  if (!state.dragStart || event.pointerId !== state.activePointerId) {
    return;
  }

  completeSelection();
}

function getCellPosition(cell) {
  return {
    row: Number(cell.dataset.row),
    col: Number(cell.dataset.col)
  };
}

function updateActivePath() {
  clearActivePath();
  const path = computePath(state.dragStart, state.dragCurrent);
  state.activePath = path;

  path.forEach(({ row, col }) => {
    state.cellElements[row][col].classList.add("active");
  });
}

function clearActivePath() {
  state.activePath.forEach(({ row, col }) => {
    state.cellElements[row][col].classList.remove("active");
  });
  state.activePath = [];
}

function computePath(start, end) {
  if (!start || !end) {
    return [];
  }

  const rowDelta = end.row - start.row;
  const colDelta = end.col - start.col;
  const isHorizontal = rowDelta === 0;
  const isVertical = colDelta === 0;
  const isDiagonal = Math.abs(rowDelta) === Math.abs(colDelta);

  if (!isHorizontal && !isVertical && !isDiagonal) {
    return [];
  }

  const steps = Math.max(Math.abs(rowDelta), Math.abs(colDelta));
  const rowStep = steps === 0 ? 0 : Math.sign(rowDelta);
  const colStep = steps === 0 ? 0 : Math.sign(colDelta);
  const path = [];

  for (let index = 0; index <= steps; index += 1) {
    path.push({
      row: start.row + rowStep * index,
      col: start.col + colStep * index
    });
  }

  return path;
}

function completeSelection() {
  const selection = state.activePath.map(({ row, col }) => state.grid[row][col]).join("");
  const reversed = [...selection].reverse().join("");
  const match = state.placements.find((placement) =>
    placement.word === selection || placement.word === reversed
  );

  if (match && !state.foundWords.has(match.word)) {
    markWordAsFound(match);
  }

  clearActivePath();
  state.dragStart = null;
  state.dragCurrent = null;
  state.activePointerId = null;
}

function markWordAsFound(match) {
  state.foundWords.add(match.word);

  match.path.forEach(({ row, col }) => {
    state.cellElements[row][col].classList.add("found");
  });

  const item = wordListElement.querySelector(`[data-word="${match.word}"]`);
  if (item) {
    item.classList.add("found");
  }

  updateProgress();

  if (state.foundWords.size === state.words.length) {
    finishGame();
  }
}

function updateProgress() {
  progressElement.textContent = `${state.foundWords.size} / ${state.words.length}`;
}

function startTimer() {
  stopTimer();
  state.secondsElapsed = 0;
  updateTimer();
  state.timerId = window.setInterval(() => {
    state.secondsElapsed += 1;
    updateTimer();
  }, 1000);
}

function stopTimer() {
  if (state.timerId) {
    window.clearInterval(state.timerId);
    state.timerId = null;
  }
}

function resetTimer() {
  stopTimer();
  state.secondsElapsed = 0;
  updateTimer();
}

function updateTimer() {
  const minutes = String(Math.floor(state.secondsElapsed / 60)).padStart(2, "0");
  const seconds = String(state.secondsElapsed % 60).padStart(2, "0");
  timerElement.textContent = `${minutes}:${seconds}`;
}

function finishGame() {
  stopTimer();
  const translation = i18n[state.language];

  if (state.secondsElapsed <= 300) {
    resultMessageElement.textContent = translation.resultFast;
    return;
  }

  if (state.secondsElapsed > 300 && state.secondsElapsed < 480) {
    resultMessageElement.textContent = translation.resultMedium;
    return;
  }

  resultMessageElement.textContent = translation.resultSlow;
}

function shuffle(items) {
  for (let index = items.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [items[index], items[randomIndex]] = [items[randomIndex], items[index]];
  }
}

document.addEventListener("pointermove", handlePointerMove);
document.addEventListener("pointerup", handlePointerUp);

newGameButton.addEventListener("click", startNewGame);
languageSelect.addEventListener("change", startNewGame);
difficultySelect.addEventListener("change", startNewGame);

startNewGame();
