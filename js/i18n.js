// Every word on the screen, in English and Bangla. {name} parts are filled in by t().

const TEXT = {
  en: {
    title: 'LineUp Four',
    skip: 'Skip to the board',
    language: 'বাংলা',
    languageLabel: 'বাংলায় দেখুন',
    help: 'How to play',
    themeToDark: 'Use dark mode',
    themeToLight: 'Use light mode',
    soundOn: 'Turn sound on',
    soundOff: 'Turn sound off',
    close: 'Close',

    you: 'You',
    ai: 'AI',
    player1: 'Player 1',
    player2: 'Player 2',
    cardLabel: '{name}: {colour}',
    red: 'Red',
    yellow: 'Yellow',
    green: 'Green',
    purple: 'Purple',
    orange: 'Orange',
    pink: 'Pink',
    changeColour: 'Change colour. {name} is {colour}',
    toMove: 'To move',
    winnerTag: 'Winner',

    yourTurn: 'Your turn. Pick a column.',
    playerTurn: '{name}, it is your turn.',
    thinking: 'The AI is thinking…',
    hintThinking: 'Looking for a good move…',
    hintReady: 'Hint: try column {column}.',
    columnFull: 'Column {column} is full. Pick another one.',
    youWin: 'You win!',
    aiWins: 'The AI wins this time.',
    playerWins: '{name} wins!',
    draw: 'It is a draw.',

    board: 'Game board',
    column: 'Column {column}, {count} of 6 filled',
    lastMove: '{name} played column {column}.',
    undo: 'Undo',
    hint: 'Hint',
    restart: 'Restart',
    playAgain: 'Play again',
    newGame: 'New game',

    score: 'Scoreboard',
    scoreAI: 'You against the AI',
    scoreTwo: 'Two players',
    wins: 'Wins',
    losses: 'Losses',
    draws: 'Draws',
    winsOf: '{name}',
    resetScore: 'Reset score',
    keys: 'Keyboard: 1 to 7 or ← → and Enter to play, U undo, H hint, R restart, M sound.',
    against: '{heuristic}, {level}',

    mode: 'Who is playing?',
    modeAI: 'Me against the AI',
    modeTwo: 'Two players',
    level: 'Difficulty',
    easy: 'Easy',
    medium: 'Medium',
    hard: 'Hard',
    easyNote: 'Looks 1 move ahead',
    mediumNote: 'Looks 3 moves ahead',
    hardNote: 'Looks 5 moves ahead',
    heuristic: 'How the AI thinks',
    H1: 'H1 Position',
    H2: 'H2 Lines',
    H3: 'H3 Threats',
    H4: 'H4 Combined',
    H1note: 'Likes cells that are part of many winning lines.',
    H2note: 'Counts unfinished lines that can still become four.',
    H3note: 'Looks for empty cells that would complete four.',
    H4note: 'Uses all three ideas together.',
    first: 'Who goes first?',
    names: 'Names',
    colours: 'Colours',
    colourNote: 'Colour changes only how the discs look.',
    start: 'Start game',
    done: 'Done',

    help1: 'Take turns',
    help1text: 'Pick a column. Your disc falls to the lowest empty place in it.',
    help2: 'Make four in a row',
    help2text: 'Four of your discs in a line wins: across, up or diagonal.',
    help3: 'Block the other player',
    help3text: 'If they have three in a row, fill the fourth place before they do.',
    help4: 'Know the colours',
    help4text:
      'The two cards always show who has which colour. The bright card is the player whose turn it is.',
    helpFull: 'If the board is full and nobody has four, the game is a draw.',
    gotIt: 'Got it',
  },
  bn: {
    title: 'লাইনআপ ফোর',
    skip: 'সরাসরি বোর্ডে যান',
    language: 'English',
    languageLabel: 'View in English',
    help: 'কীভাবে খেলবেন',
    themeToDark: 'ডার্ক মোড চালু করুন',
    themeToLight: 'লাইট মোড চালু করুন',
    soundOn: 'শব্দ চালু করুন',
    soundOff: 'শব্দ বন্ধ করুন',
    close: 'বন্ধ করুন',

    you: 'আপনি',
    ai: 'এআই',
    player1: 'খেলোয়াড় ১',
    player2: 'খেলোয়াড় ২',
    cardLabel: '{name}: {colour}',
    red: 'লাল',
    yellow: 'হলুদ',
    green: 'সবুজ',
    purple: 'বেগুনি',
    orange: 'কমলা',
    pink: 'গোলাপি',
    changeColour: 'রং বদলান। {name}: {colour}',
    toMove: 'এখন চাল',
    winnerTag: 'বিজয়ী',

    yourTurn: 'আপনার পালা। একটি কলাম বেছে নিন।',
    playerTurn: '{name}, এবার আপনার পালা।',
    thinking: 'এআই ভাবছে…',
    hintThinking: 'ভালো চাল খোঁজা হচ্ছে…',
    hintReady: 'পরামর্শ: {column} নম্বর কলামে খেলুন।',
    columnFull: '{column} নম্বর কলাম ভরা। অন্য একটি বেছে নিন।',
    youWin: 'আপনি জিতেছেন!',
    aiWins: 'এবার এআই জিতেছে।',
    playerWins: '{name} জিতেছেন!',
    draw: 'খেলা ড্র হয়েছে।',

    board: 'খেলার বোর্ড',
    column: 'কলাম {column}, ৬টির মধ্যে {count}টি ঘর ভরা',
    lastMove: '{name} {column} নম্বর কলামে খেলেছেন।',
    undo: 'ফেরত',
    hint: 'পরামর্শ',
    restart: 'আবার শুরু',
    playAgain: 'আবার খেলুন',
    newGame: 'নতুন খেলা',

    score: 'স্কোরবোর্ড',
    scoreAI: 'আপনি বনাম এআই',
    scoreTwo: 'দুই খেলোয়াড়',
    wins: 'জয়',
    losses: 'হার',
    draws: 'ড্র',
    winsOf: '{name}',
    resetScore: 'স্কোর মুছুন',
    keys: 'কিবোর্ড: খেলতে 1 থেকে 7, অথবা ← → ও Enter। U ফেরত, H পরামর্শ, R আবার শুরু, M শব্দ।',
    against: '{heuristic}, {level}',

    mode: 'কে খেলবে?',
    modeAI: 'আমি বনাম এআই',
    modeTwo: 'দুই খেলোয়াড়',
    level: 'কতটা কঠিন',
    easy: 'সহজ',
    medium: 'মাঝারি',
    hard: 'কঠিন',
    easyNote: '১ চাল আগে পর্যন্ত ভাবে',
    mediumNote: '৩ চাল আগে পর্যন্ত ভাবে',
    hardNote: '৫ চাল আগে পর্যন্ত ভাবে',
    heuristic: 'এআই যেভাবে ভাবে',
    H1: 'H1 অবস্থান',
    H2: 'H2 লাইন',
    H3: 'H3 হুমকি',
    H4: 'H4 সমন্বিত',
    H1note: 'যে ঘরগুলো অনেক জয়ের লাইনে আছে, সেগুলো পছন্দ করে।',
    H2note: 'যে লাইনে এখনও চারটি মেলানো সম্ভব, সেগুলো গোনে।',
    H3note: 'যে খালি ঘরে খেললে চারটি মিলে যায়, সেগুলো খোঁজে।',
    H4note: 'তিনটি উপায় একসঙ্গে ব্যবহার করে।',
    first: 'কে আগে খেলবে?',
    names: 'নাম',
    colours: 'রং',
    colourNote: 'রং বদলালে শুধু ঘুঁটির চেহারা বদলায়।',
    start: 'খেলা শুরু',
    done: 'ঠিক আছে',

    help1: 'পালা করে খেলুন',
    help1text: 'একটি কলাম বেছে নিন। আপনার ঘুঁটি সেই কলামের সবচেয়ে নিচের খালি ঘরে পড়বে।',
    help2: 'পরপর চারটি মেলান',
    help2text: 'এক লাইনে নিজের চারটি ঘুঁটি হলেই জয়: পাশাপাশি, ওপর-নিচ বা কোনাকুনি।',
    help3: 'অন্যজনকে আটকান',
    help3text: 'তার পরপর তিনটি হয়ে গেলে চতুর্থ ঘরটি আগে আপনি ভরে দিন।',
    help4: 'রং চিনে নিন',
    help4text: 'কার কোন রং, তা দুটি কার্ডে সব সময় দেখা যায়। যার পালা, তার কার্ডটি জ্বলে ওঠে।',
    helpFull: 'বোর্ড ভরে গেলে আর কারও চারটি না মিললে খেলা ড্র।',
    gotIt: 'বুঝেছি',
  },
};

let language = 'en';

export const getLanguage = () => language;

export function setLanguage(value) {
  language = value in TEXT ? value : 'en';
  document.documentElement.lang = language;
}

export function t(key, values = {}) {
  return TEXT[language][key].replace(/\{(\w+)\}/g, (_, name) => values[name] ?? '');
}

/** 12 in English, ১২ in Bangla. */
export const number = (value) =>
  new Intl.NumberFormat(language === 'bn' ? 'bn-BD' : 'en', { useGrouping: false }).format(value);

/** Fill every element that has data-t (text) or data-t-label (accessible name). */
export function translatePage(root = document) {
  for (const el of root.querySelectorAll('[data-t]')) el.textContent = t(el.dataset.t);
  for (const el of root.querySelectorAll('[data-t-label]')) {
    const text = t(el.dataset.tLabel);
    el.setAttribute('aria-label', text);
    if (el.matches('button')) el.title = text;
  }
}
