/*
 * Text Classifier (KNN) plugin: English descriptions.
 * Block text, menus and defaults come from plugins/textKNN.js (synced from the plugin source).
 */
(function () {
const ANS = {t: 'answer', cat: 'sensing', type: 'reporter'};
const say = (m, s) => ({t: 'say [M] for [S] seconds', cat: 'looks', args: {M: m, S: {num: String(s)}}});
const join = (a, b) => ({t: 'join [A] [B]', cat: 'operators', type: 'reporter', args: {A: a, B: b}});
const joins = (...xs) => xs.reduceRight((b, a) => join(a, b));
const ask = q => ({t: 'ask [Q] and wait', cat: 'sensing', args: {Q: q}});
const FLAG = {t: 'when 🏁 clicked', cat: 'events', type: 'hat'};
const menu = v => ({v, menu: true});
const LOAD = {use: 'loadSample', args: {SAMPLE: menu('mood (happy / sad / angry)')}};
const TRAIN = {use: 'train'};
const setK = k => ({use: 'setK', args: {K: menu(k)}});
const SHEET = 'https://docs.google.com/spreadsheets/d/1nHT-HempOku8KgLnGTjqJYnLnLRgY2YTdHtcDJ-hyfU/edit?usp=sharing';
const SENT = 'The sentence to judge.';
const ERR = 'If it cannot decide, it returns a message such as "Please train the model first" or "No similar sentences found, please add more training data".';

OSEP.addText('textKNN', 'en', {
  tagline: 'Finds the K training sentences most similar to a new sentence and guesses the label most of them have. A gentle first step into machine learning; everything is calculated in the browser.',
  tags: ['Text', 'Classification', 'Machine learning', 'Data', 'Offline'],
  needs: [],

  overview: `KNN (K nearest neighbors) is based on a simple idea: things that are alike usually belong together. Give the computer many sentences that already have labels. For a new sentence it finds the **K most similar** ones and lets them vote.

### Steps
1. **Training data**: look at a sample with [[openSample]], load it with [[loadSample]], read your own Google Sheet with [[loadFromSheet]], or add sentences one by one with [[addExample]]
2. **Training**: [[train]] splits every sentence into words and remembers them. Run it after loading data; nothing can be classified before that
3. **Setting K**: [[setK]] decides how many sentences vote (3 by default)
4. **Classifying**: [[classify]] gives the label of a new sentence, and [[reasons]] lists the sentences that voted
5. **Checking**: [[showTable]] shows how similar each neighbor is, and [[accuracy]] measures accuracy with cross-validation

### How similarity works
Similarity = words found in **both** sentences ÷ **different** words in the two sentences together. It goes from 0 (nothing in common) to 1 (exactly the same words). This is called Jaccard similarity.

Example: "I am so happy today" and the training sentence "I got full marks today, I am so happy" share 5 words, and have 8 different words together, so the similarity is 5 ÷ 8 = 0.625.

### Voting
- The label with the most votes wins, and **confidence = votes ÷ K**
- In a tie, the most similar sentence decides
- Sentences with no word in common cannot vote

Example: "Stop it, I am so angry" with K = 3 (English mood sample)

| The 3 most similar sentences | Similarity | Vote |
|---|---|---|
| My brother got my homework wet again, I am so angry | 0.333 | angry |
| I got full marks today, I am so happy | 0.273 | happy |
| He stood me up and I am angry | 0.273 | angry |

Two votes for angry and one for happy: the guess is "angry" with confidence 2 ÷ 3 = 0.6667.

### Samples
| Sample | Labels | Sentences | Cross-validation accuracy (K = 3) |
|---|---|---|---|
| mood | happy, sad, angry | 24 (8 each) | 0.5417 (English), 0.7083 (Chinese) |
| scam messages | 詐騙 (scam), 正常 (normal) | 30 | 0.9 |

The samples are the same as in Text Classifier (Naive Bayes), so you can compare the two methods on the same data. The mood sample was written for the plugin; in the English interface it is in English. The scam sample is in Chinese in every language: its first 10 messages come from the "Smart Scam Message Detector" task of the 2027 (ROC year 116) New Taipei City Cat Cup (貓咪盃), the other 20 were written for the plugin.

> This plugin is only in the **new** OSEP. The old version does not have it yet.

> ! KNN only checks for words in common; it does not understand meaning. Treat the results as a hint only.

Plugin author: Andrew Yang.`,

  groups: [
    {name: 'Training data', intro: 'First get sentences that already have labels (load a sample or read a Google Sheet), then train the model.'},
    {name: 'Splitting into words', intro: 'Choose how Chinese sentences are split into words. Similarity depends on shared words, so this changes the result.'},
    {name: 'Classify', intro: 'Set K, judge new sentences, and see which sentences voted.'},
    {name: 'Check the model', intro: 'Read the current status, or measure accuracy with cross-validation.'}
  ],

  blocks: {
    openSample: {
      summary: 'Open the sample data as a Google Sheet in a new tab.',
      detail: 'See which sentences are in the sample. In Google Sheets, use File → Make a copy to turn it into your own data and read it with [[loadFromSheet]].\n\nIt only opens the sheet: no data is loaded and the current training data does not change. The sheets are in Traditional Chinese for now.',
      tips: 'If the browser blocks the new tab, a link you can click appears on the page.',
      args: {SAMPLE: 'Which sample to open.'}
    },
    loadSample: {
      summary: 'Load built-in sample training data.',
      detail: `Replaces all current training data. Afterwards the status is "Loaded 24 sentences, not trained yet" (mood sample); run [[train]] next.

| Sample | Labels | Sentences |
|---|---|---|
| mood | happy, sad, angry | 24 |
| scam messages | 詐騙 (scam), 正常 (normal) | 30 |`,
      tips: 'The mood sample follows the interface language. The scam sample is always in Chinese.',
      args: {SAMPLE: 'Which sample to load.'},
      example: [FLAG, LOAD, TRAIN, say({use: 'getStatus'}, 2)]
    },
    train: {
      summary: 'Train the model on the current training data.',
      detail: 'Training is simple in KNN: every sentence is split into words and remembered. The comparing happens later, when a new sentence is judged.\n\nAfterwards [[getStatus]] is "Trained: 24 sentences, 3 classes, K = 3" (mood sample).',
      tips: 'Loading data does not train the model. Train again after changing the training data or the split; changing only K does not need it.'
    },
    clearData: {summary: 'Remove all training data and the trained model.', detail: 'Load data and train again afterwards. The split and K stay the same.'},
    addExample: {
      summary: 'Add one training sentence and its label.',
      detail: 'Use it to extend loaded data, or to build the data one sentence at a time. Nothing is added if the sentence or the label is empty.',
      tips: 'Run [[train]] afterwards so that the new sentence counts; otherwise the classifying blocks say "The training data has changed, please train the model again".',
      args: {TEXT: 'The training sentence.', LABEL: 'The label of this sentence. For a label that is not in the menu, drop in a variable.'}
    },
    loadFromSheet: {
      summary: 'Read training data from a Google Sheet.',
      detail: `The first row holds the column names, and each row is one sentence and its label:

| sentence | label |
|---|---|
| I got full marks today, I am so happy | happy |
| My puppy is sick and I am sad | sad |

"Google data" can be one of three things:

- **the share link of the sheet**: just paste it
- the "Google data" block of the Google Sheets plugin
- CSV text

Replaces all current training data. Rows with a blank sentence or label are skipped, and the status says how many. Run [[train]] afterwards.`,
      tips: 'Share the sheet so that anyone with the link can view it. At least 10 sentences per label, and about the same number for each, works best.',
      args: {DATA: 'A share link, the "Google data" block, or CSV text.', TEXTCOL: 'The name of the column with the sentences, as in the first row.', LABELCOL: 'The name of the column with the labels, as in the first row.'},
      example: [FLAG, {use: 'loadFromSheet', args: {DATA: SHEET, TEXTCOL: '句子', LABELCOL: '類別'}}, TRAIN, say({use: 'getStatus'}, 2)]
    },
    setData: {summary: 'The old block for reading data, replaced by [[loadFromSheet]]. (hidden)', detail: 'Not in the palette, but it still runs in old projects. Always uses the first column as the sentence and the second as the label.', args: {DATA: 'A share link, the "Google data" block, or CSV text.'}},
    dataCount: {summary: 'How many training sentences there are.', returns: 'A number; 0 if there is no data.'},
    labelList: {summary: 'All labels in the training data.', returns: 'Text joined with 「、」, e.g. "happy、sad、angry".', detail: 'In the order each label first appears.'},
    labelCount: {summary: 'How many training sentences have a label.', returns: 'A number; 0 if the label does not exist.', detail: 'Use it to check that the labels have about the same number of sentences.', args: {LABEL: 'The label. The menu lists the labels in the training data; a variable or typed text also works.'}},
    setSplit: {
      summary: 'Set how Chinese sentences are split into words.',
      detail: `For 「今天好開心」 ("so happy today"):

| Split | Words |
|---|---|
| single characters | 今、天、好、開、心 |
| pairs of characters | 今天、天好、好開、開心 |
| single characters and pairs (default) | both of the above |

English words and numbers are always whole words and are not affected. Punctuation, spaces and emoji separate words.`,
      tips: 'Run [[train]] again after changing it; otherwise the classifying blocks say "The word split has changed, please train the model again".',
      args: {SPLIT: 'How to split.'}
    },
    wordsOf: {
      summary: 'Which words a sentence is split into.', returns: 'Text separated by " / ".',
      detail: 'Uses the current split; a repeated word counts once. Shows what the computer actually "sees". The example below says "i / am / so / happy / today".',
      args: {TEXT: 'The sentence.'},
      example: [FLAG, say({use: 'wordsOf', args: {TEXT: 'I am so happy today'}}, 3)]
    },
    setK: {
      summary: 'Set how many of the most similar sentences vote.',
      detail: `K changes the label and the confidence. "My dog is lost and I feel sad" and "I am so happy today" with the English mood sample:

| K | My dog is lost and I feel sad | I am so happy today |
|---|---|---|
| 1 | sad, 1 | happy, 1 |
| 3 | sad, 1 | happy, 0.3333 (a tie) |
| 5 | sad, 1 | happy, 0.4 |
| 7 | sad, 0.8571 | happy, 0.4286 |

- **K too small**: only one or two sentences decide, so one odd sentence can spoil the result
- **K too large**: sentences that are not very similar vote too, so confidence drops and the guess may be wrong`,
      tips: 'Changing K does not need training again. The menu has 1, 3, 5 and 7 (odd numbers tie less often); a variable also works. K must be a whole number from 1 to the number of training sentences.',
      args: {K: 'How many sentences. 3 by default.'}
    },
    classify: {
      summary: 'The label of a sentence.', returns: `A label. ${ERR}`,
      detail: 'Finds the K most similar sentences and returns the label with the most votes; in a tie the most similar sentence decides. The example below says "happy".',
      args: {TEXT: SENT},
      example: [FLAG, LOAD, TRAIN, say({use: 'classify', args: {TEXT: 'I am so happy today'}}, 2)]
    },
    isLabel: {summary: 'Whether a sentence is classified as a label.', returns: 'True or false; false if the model is not trained or cannot decide.', detail: 'Can go straight into an "if" block.', args: {TEXT: SENT, LABEL: 'The label.'}},
    confidence: {
      summary: 'The share of the K votes that went to the answer.', returns: `A number from 0 to 1, up to 4 decimals. ${ERR}`,
      detail: 'Confidence = votes ÷ K. With K = 3, three votes give 1, two give 0.6667 and one gives 0.3333.\n\nIf fewer than K sentences share a word with the new one, the votes are still divided by K, so the confidence is lower.',
      tips: 'High confidence does not mean the sentences are really similar. "We are going camping tomorrow" with K = 1 has confidence 1, but the similarity is only 0.09. Use [[showTable]] to see how similar they are.',
      args: {TEXT: SENT}
    },
    reasons: {
      summary: 'Which training sentences voted.', returns: `Sentences joined with commas. ${ERR}`,
      detail: 'Lists the K most similar sentences with their labels, the most similar first. For "My dog is lost and I feel sad" with K = 3: "My puppy is sick and I am sad (sad), I am home alone and feel sad (sad), I did badly on the test and feel sad (sad)".',
      args: {TEXT: SENT}
    },
    showTable: {
      summary: 'Open the neighbor table window for the last classified sentence.',
      detail: `The neighbor table shows:

- the settings (split, K, number of training sentences)
- the new sentence and its words
- the result, how the confidence was calculated, and the votes of each label
- the K most similar sentences: label, similarity (shared ÷ total) and words, with the shared words highlighted

While the window is open it updates when a new sentence is classified.`,
      tips: 'Classify a sentence first, for example with [[classify]]; otherwise the status says "Please make a prediction first". If the browser blocks the new window, the table is shown on the OSEP page.'
    },
    closeTable: {summary: 'Close the neighbor table window.', detail: 'Closes both the new window and the one on the page.'},
    getStatus: {
      summary: 'The current status.', returns: 'Text.',
      detail: `| Status | When |
|---|---|
| No data loaded yet | At the start, or after [[clearData]] |
| Loading the spreadsheet… | [[loadFromSheet]] is reading a link |
| Loaded 24 sentences, not trained yet | After loading data |
| Please load or add training data first | Training without data |
| Trained: 24 sentences, 3 classes, K = 3 | After [[train]] |
| … ("happy" has only 4 sentences; at least 10 per class is recommended) | A label has fewer sentences than K |
| The training data has changed, please train the model again | [[addExample]] was used after training |
| The word split has changed, please train the model again | [[setSplit]] was changed after training |
| K must be between 1 and 24 | Wrong number in [[setK]] |
| Please make a prediction first | [[showTable]] before classifying anything |
| The data has no column "sentence" (columns: …) | Wrong column name |
| Cannot read the spreadsheet: set sharing to "Anyone with the link can view" | The sheet is not shared, or the link is wrong |
| new tab blocked: click the link on the page, or allow pop-ups for this site | [[openSample]] could not open a tab |
| The browser blocked the new window, so the table is shown on this page | [[showTable]] could not open a window |`
    },
    accuracy: {
      summary: 'Model accuracy measured with cross-validation.',
      returns: 'A number from 0 to 1, up to 4 decimals. "Please train the model first" if not trained; a message if a label has fewer than 5 sentences.',
      detail: `The training sentences are divided into 5 parts. Each part in turn is the test, with the other 4 parts as neighbors, and the correct guesses are counted. This measures how the model does on sentences it has **not** seen.

| K | mood (English) | mood (Chinese, default split) | scam messages (default split) |
|---|---|---|---|
| 1 | 0.7083 | 0.7917 | 0.8333 |
| 3 | 0.5417 | 0.7083 | 0.9 |
| 5 | 0.7083 | 0.4583 | 0.7333 |
| 7 | 0.7083 | 0.4167 | 0.7667 |

The same data and settings always give the same number.`,
      tips: 'The Naive Bayes plugin leaves out one sentence at a time instead, so compare the two numbers only roughly.'
    }
  },

  examples: [
    {
      title: 'Guess the mood',
      intro: 'Load the mood sample, type a sentence, and the sprite says the label, the confidence and the most similar sentences, then opens the neighbor table.',
      script: [FLAG, LOAD, TRAIN, setK('3'),
        {t: 'forever', cat: 'control', type: 'c', body: [
          ask('How do you feel today?'),
          say(joins('I guess "', {use: 'classify', args: {TEXT: ANS}}, '", confidence ', {use: 'confidence', args: {TEXT: ANS}}), 2),
          say(joins('Most similar: ', {use: 'reasons', args: {TEXT: ANS}}), 4),
          {use: 'showTable'}
        ]}
      ],
      explain: 'Type "Stop it, I am so angry": the sprite says I guess "angry", confidence 0.6667. Two of the most similar sentences are angry and one is happy. The neighbor table highlights the words each one shares with yours.'
    },
    {
      title: 'What K changes',
      intro: 'Judge the same sentence with different values of K and watch the label and confidence.',
      script: [FLAG, LOAD, TRAIN, ask('Type a sentence')].concat(...['1', '3', '5', '7'].map(k => [setK(k),
        say(joins(`K = ${k}: `, {use: 'classify', args: {TEXT: ANS}}, ', confidence ', {use: 'confidence', args: {TEXT: ANS}}), 2)])),
      explain: 'Type "I am so happy today": always happy, with confidence 1, 0.3333, 0.4 and 0.4286. With K = 3 every label gets one vote, so the most similar sentence decides. Type "I am not happy": K = 1 says happy, the others say sad. Changing K does not need training again.'
    },
    {
      title: 'Compare the ways of splitting',
      intro: 'Use three ways of splitting on the same data and see which one gets the best cross-validation accuracy.',
      script: [FLAG, LOAD, setK('3')].concat(...[['single characters', 'single: '], ['pairs of characters', 'pairs: '], ['single characters and pairs', 'both: ']].map(x => [
        {use: 'setSplit', args: {SPLIT: menu(x[0])}}, TRAIN, say(joins(x[1], {use: 'accuracy'}), 2)])),
      explain: 'The English mood sample gives 0.5417 three times, because the split only affects Chinese. With the scam sample it is 0.8667, 0.8 and 0.9; with the Chinese mood sample 0.5833, 0.8333 and 0.7083. Train again after every change of split.'
    },
    {
      title: 'Scam message helper',
      intro: 'Paste a message (in Chinese). If it looks like a scam the sprite warns you and says the most similar training sentences.',
      script: [FLAG, {use: 'loadSample', args: {SAMPLE: menu('scam messages (scam / normal)')}}, TRAIN,
        {t: 'forever', cat: 'control', type: 'c', body: [
          ask('Paste a message'),
          {t: 'if [C] then', cat: 'control', type: 'c', args: {C: {use: 'isLabel', args: {TEXT: ANS, LABEL: menu('詐騙')}}}, body: [say('Careful! This looks like a scam.', 2)]},
          say(joins('Most similar: ', {use: 'reasons', args: {TEXT: ANS}}), 4)
        ]}
      ],
      explain: 'Type 「您的帳戶異常，請點擊連結」 ("your account has a problem, click the link"): the 3 most similar sentences are all scams, so it warns you. Type 「明天記得帶作業」 ("remember your homework tomorrow"): all 3 are normal. Treat the result as a hint only.'
    },
    {
      title: 'Use your own Google Sheet',
      intro: 'Paste the share link of a sheet to read training data.',
      script: [FLAG, {use: 'loadFromSheet', args: {DATA: SHEET, TEXTCOL: '句子', LABELCOL: '類別'}}, TRAIN,
        say({use: 'getStatus'}, 2),
        say(joins('Labels: ', {use: 'labelList'}, ', ', {use: 'dataCount'}, ' sentences'), 3),
        say(joins('Accuracy: ', {use: 'accuracy'}), 2)
      ],
      explain: 'The link in the example is the Chinese mood sample, whose columns are called 「句子」 (sentence) and 「類別」 (label); the sprite says "Trained: 24 sentences, 3 classes, K = 3". For your own sheet, use the column names in its first row and share it so anyone with the link can view. Any label names work.'
    }
  ],

  faq: [
    {q: 'The blocks say "Please train the model first"?', a: 'Loading data does not train the model. Put [[train]] before the classifying blocks, and train again after changing the data or the split.'},
    {q: 'How is this different from Text Classifier (Naive Bayes)?', a: '| | KNN | Naive Bayes |\n|---|---|---|\n| How it decides | the K most similar sentences vote | which label each word usually appears in, as probabilities |\n| Reasons | the most similar sentences | the words that mattered most |\n| Confidence | votes ÷ K | a calculated probability |\n\nBoth plugins have the same sample data, so you can try the same sentence in each.'},
    {q: '"I am not happy" is labelled happy with K = 1?', a: 'KNN only checks for words in common and does not understand "not". The most similar sentence is "I got full marks today, I am so happy". Add a few "not happy" sentences labelled sad to the training data.'},
    {q: 'It says "No similar sentences found"?', a: 'None of the words are in the training data. Add more training sentences or say it another way.'},
    {q: 'The accuracy is low. What can I do?', a: '- Try another K ([[setK]]) or split ([[setSplit]], Chinese only)\n- Add more sentences to each label, and make sentences of the same label share words\n- Keep the labels about the same size, or the bigger label supplies more neighbors'},
    {q: 'The English examples cannot find the label "happy"?', a: 'The mood sample follows the interface language. In the Chinese interface its labels are 開心, 難過 and 生氣. Switch OSEP to English before loading the sample.'},
    {q: 'I cannot find this plugin in the old version.', a: 'It is only in the new OSEP for now.'}
  ],

  changelog: [
    {date: '2026-12-15', text: 'Plugin created (splitting, similarity, K, neighbor table, cross-validation, Google data)'},
    {date: '2026-12-17', text: 'Block text and order unified with Text Classifier (Naive Bayes); open sample data, load sample, clear training data and all labels added; column names can be chosen for Google data; documentation page added'},
    {date: '2026-12-17', text: 'Opening another project now resets the data and settings'}
  ]
});
})();
