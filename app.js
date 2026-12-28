const STORAGE_KEY = 'easy-word-history-v1';
const MAX_HISTORY = 30;

const input = document.getElementById('word-input');
const lookupButton = document.getElementById('lookup-btn');
const result = document.getElementById('result');
const resultTerm = document.getElementById('result-term');
const resultMeaning = document.getElementById('result-meaning');
const resultExample = document.getElementById('result-example');
const historyList = document.getElementById('history-list');
const historyEmpty = document.getElementById('history-empty');
const clearButton = document.getElementById('clear-history');
const status = document.getElementById('status');

const dictionary = createDictionary();
let history = loadHistory();

result.hidden = true;

function createDictionary() {
  const words = window.WORDS || {};
  const entries = Object.keys(words).map(function (word) {
    return {
      word: word,
      meaning: words[word].meaning,
      example: words[word].example
    };
  });
  const index = Object.create(null);
  entries.forEach(function (entry) {
    index[entry.word.toLowerCase()] = entry;
  });
  return index;
}

function findWord(term) {
  const entry = dictionary[term.trim().toLowerCase()];
  if (!entry) {
    return null;
  }
  return {
    term: entry.word,
    meaning: entry.meaning,
    example: entry.example
  };
}

function normalizeTerm(term) {
  return term.trim().toLowerCase();
}

function loadHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const saved = JSON.parse(raw);
    if (!Array.isArray(saved)) {
      return [];
    }
    return saved
      .filter(function (item) {
        return item && typeof item.term === 'string';
      })
      .map(function (item) {
        return {
          term: item.term,
          meaning: typeof item.meaning === 'string' ? item.meaning : '',
          example: typeof item.example === 'string' ? item.example : '',
          at: typeof item.at === 'string' ? item.at : new Date().toISOString()
        };
      })
      .slice(0, MAX_HISTORY);
  } catch (error) {
    return [];
  }
}

function saveHistory() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  } catch (error) {
    return;
  }
}

function renderHistory() {
  historyList.replaceChildren();
  historyEmpty.hidden = history.length > 0;

  history.forEach(function (entry) {
    const item = document.createElement('li');
    item.className = 'history-item';

    const term = document.createElement('button');
    term.type = 'button';
    term.className = 'history-term';
    term.textContent = entry.term;

    item.appendChild(term);
    item.addEventListener('click', function () {
      showWord(entry.term, false);
    });
    historyList.appendChild(item);
  });
}

function addHistory(entry) {
  const key = normalizeTerm(entry.term);
  history = history.filter(function (item) {
    return normalizeTerm(item.term) !== key;
  });
  history.unshift(entry);
  history = history.slice(0, MAX_HISTORY);
  saveHistory();
}

function showWord(rawTerm, record) {
  const term = rawTerm.trim();
  const found = findWord(term);

  if (found) {
    resultTerm.textContent = found.term;
    resultMeaning.textContent = found.meaning;
    resultExample.textContent = found.example;
    status.textContent = '사전에서 찾았어요.';
  } else {
    resultTerm.textContent = term;
    resultMeaning.textContent = '아직 사전에 없는 단어예요. 다른 단어로 다시 찾아볼까요?';
    resultExample.textContent = '';
    status.textContent = '아직 사전에 없는 단어예요.';
  }

  result.hidden = false;

  if (record) {
    addHistory({
      term: found ? found.term : term,
      meaning: found ? found.meaning : '',
      example: found ? found.example : '',
      at: new Date().toISOString()
    });
  }

  renderHistory();
}

function handleLookup() {
  const term = input.value.trim();
  if (!term) {
    status.textContent = '단어를 입력해 주세요.';
    return;
  }
  showWord(term, true);
}

lookupButton.addEventListener('click', handleLookup);

input.addEventListener('keydown', function (event) {
  if (event.key === 'Enter') {
    event.preventDefault();
    handleLookup();
  }
});

clearButton.addEventListener('click', function () {
  history = [];
  saveHistory();
  renderHistory();
  status.textContent = '기록을 비웠어요.';
});

renderHistory();
status.textContent = "단어를 입력한 뒤 '찾아보기'를 누르거나 Enter를 눌러 보세요.";