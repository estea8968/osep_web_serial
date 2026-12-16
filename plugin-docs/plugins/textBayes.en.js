/*
 * Text Classifier (Naive Bayes) plugin: English descriptions.
 * Block text, menus and defaults come from plugins/textBayes.js (synced from the plugin source).
 */
(function () {
const ANS = {t: 'answer', cat: 'sensing', type: 'reporter'};
const say = (m, s) => ({t: 'say [M] for [S] seconds', cat: 'looks', args: {M: m, S: {num: String(s)}}});
const join = (a, b) => ({t: 'join [A] [B]', cat: 'operators', type: 'reporter', args: {A: a, B: b}});
const joins = (...xs) => xs.reduceRight((b, a) => join(a, b));
const FLAG = {t: 'when 🏁 clicked', cat: 'events', type: 'hat'};
const MOOD = {v: 'mood (happy / sad / angry)', menu: true};

OSEP.addText('textBayes', 'en', {
  tagline: 'Train on sentences that already have labels, then let the computer sort new sentences into the most likely label. Uses naive Bayes and runs in the browser, offline.',
  tags: ['Text', 'Classification', 'Machine learning', 'Data', 'Offline'],
  needs: [],

  overview: `This is **supervised learning** for text: give the computer many sentences with known answers (labels), it learns which words show up in each label, and then uses those words to judge new sentences. Any number of labels works, for example happy / sad / angry, scam / normal, or sports / food / tech / weather.

### Steps
1. **Training data**: load a sample with [[loadSample]], or read the "sentence" and "label" columns of a Google Sheet with [[loadFromSheet]]
2. **Splitting into words**: each sentence is split into words automatically. English words are split at spaces and punctuation; Chinese text can be split into single characters, pairs of characters or both ([[setSplit]], both by default)
3. **Training**: [[train]] counts how many times each word appears in each label
4. **Classifying**: [[classify]] works out the probability of each label for a new sentence and returns the most likely one; [[reasons]] tells you which words led to that answer
5. **Checking**: [[accuracy]] measures accuracy with cross-validation, and [[showTable]] opens a model table with the whole calculation

### How naive Bayes works
- P(label) = sentences with this label ÷ all sentences
- P(word | label) = (times the word appears in the label + 1) ÷ (words in the label + vocabulary size). The + 1 keeps a word that never appeared in a label from making the probability 0
- Score = P(label) × P(word | label) for every word in the sentence; the scores are then turned into probabilities that add up to 1
- Words that are not in the training data are skipped

"Naive" means every word is treated as independent and word order is ignored. It does not understand meaning: "I am not happy" contains "happy" and may still be labelled happy.

### Samples
| Sample | Labels | Sentences | Cross-validation accuracy |
|---|---|---|---|
| mood | happy, sad, angry | 24 (8 each) | 0.7083 (English), 0.75 (Chinese) |
| scam messages | 詐騙 (scam), 正常 (normal) | 30 | 0.8 |

The mood sample was written for this plugin; in the English interface it is in English. The scam sample is in Chinese in every language: its first 10 messages come from the "Smart Scam Message Detector" task of the 2027 (ROC year 116) New Taipei City Cat Cup (貓咪盃), the other 20 were written for the plugin.

> This plugin is only in the **new** OSEP. The old version does not have it yet.

> ! With little training data the results are unstable. Treat them as a hint only.

Plugin author: Andrew Yang. It replaces the earlier "Keyword Risk Detector", which could only sort into two labels and needed hand-made keyword features.`,

  groups: [
    {name: 'Training data', intro: 'First get sentences that already have labels: load a sample or read them from a Google Sheet. Then train the model.'},
    {name: 'Splitting into words', intro: 'Choose how Chinese sentences are split into words. The choice changes the accuracy, so try each one.'},
    {name: 'Classify', intro: 'Use the model on new sentences and open the model table to see the calculation. Run [[train]] first, and again whenever the training data or settings change.'},
    {name: 'Check the model', intro: 'Read the current status, or measure accuracy with cross-validation.'}
  ],

  blocks: {
    openSample: {
      summary: 'Open the sample data as a Google Sheet in a new tab.',
      detail: 'See which sentences are in the sample. In Google Sheets, use File → Make a copy to turn it into your own data and read it with [[loadFromSheet]]. The sheet has the same sentences as [[loadSample]].\n\nIt only opens the sheet: no data is loaded and the current training data does not change.',
      tips: 'If the browser blocks the new tab, a link you can click appears on the page.',
      args: {SAMPLE: 'Which sample to open.'}
    },
    loadSample: {
      summary: 'Load built-in sample training data.',
      detail: `Replaces all current training data.

| Sample | Labels | Sentences |
|---|---|---|
| mood | happy, sad, angry | 24, 8 per label, e.g. "I got full marks today, I am so happy" |
| scam messages | 詐騙, 正常 | 30 Chinese text messages |

After loading, [[getStatus]] is "sample loaded: 24 sentences, 3 labels".

The example below says "happy、sad、angry".`,
      tips: 'No need to press [[train]] afterwards; the classifying blocks train by themselves.',
      args: {SAMPLE: 'Which sample to load.'},
      example: [FLAG, {use: 'loadSample', args: {SAMPLE: MOOD}}, say({use: 'labelList'}, 2)]
    },
    clearData: {summary: 'Delete all training sentences.', detail: 'The split setting stays. Afterwards the classifying blocks return empty and the status is "no training data yet".'},
    loadFromSheet: {
      summary: 'Use the data of a Google Sheet as training data.',
      detail: `Replaces all current training data. Rows with an empty sentence or label are skipped. Column names are matched ignoring case, full-width / half-width forms and spaces around them.

Sheet layout:

| sentence | label |
|---|---|
| We played basketball in PE today | sports |
| The fried chicken at the night market is so crispy | food |
| It is raining hard, take an umbrella | weather |

First read the sheet with "get data from Google Sheet URL [ ]" (share the sheet so anyone with the link can view), then use this block. If a column name is wrong, [[getStatus]] lists the columns the sheet has.`,
      tips: 'Add the Google Sheets plugin as well.',
      args: {DATA: 'Put the "Google data" block of the Google Sheets plugin here.', TEXTCOL: 'Name of the sentence column, "sentence" by default.', LABELCOL: 'Name of the label column, "label" by default.'}
    },
    dataCount: {summary: 'How many training sentences there are.', returns: 'A number.'},
    dataProp: {
      detail: 'The example below says the label and text of the first sample sentence.',
      summary: 'The sentence or label of training sentence N.', returns: 'Text; empty if there is no sentence N.',
      args: {N: 'Which sentence, starting from 1.', PROP: 'Sentence or label.'},
      example: [FLAG, {use: 'loadSample', args: {SAMPLE: MOOD}}, say(joins({use: 'dataProp', args: {N: {num: '1'}, PROP: {v: 'label', menu: true}}}, ': ', {use: 'dataProp', args: {N: {num: '1'}, PROP: {v: 'sentence', menu: true}}}), 2)]
    },
    labelList: {summary: 'All labels in the training data.', returns: 'Text joined with 「、」, e.g. "happy、sad、angry".', detail: 'In the order each label first appears.'},
    labelCount: {summary: 'How many training sentences have a label.', returns: 'A number; 0 if the label does not exist.', args: {LABEL: 'The label. The menu lists the labels in the training data; a variable or typed text also works.'}},
    addExample: {summary: 'Add one training sentence and its label.', detail: 'Nothing is added if the sentence or the label is empty.', args: {TEXT: 'The training sentence.', LABEL: 'The label of this sentence.'}},
    setAuto: {summary: 'Turn automatic word splitting on or off.', detail: 'Normally keep it on. When it is off, sentences are not split into words and only keyword features are used; without keyword features there are no words to judge by.', args: {ONOFF: 'On or off.'}},
    addKeyword: {summary: 'Add a keyword feature.', detail: 'A sentence that contains any of the keywords gets one extra feature word, "#name".', args: {NAME: 'The name of the feature.', KEYWORDS: 'Keywords separated by 「、」, commas or semicolons.'}},
    clearKeywords: {summary: 'Remove all keyword features.'},
    setSplit: {
      summary: 'Set how Chinese sentences are split into words.',
      detail: `For 「今天好開心」 ("so happy today"):

| Split | Words |
|---|---|
| single characters | 今、天、好、開、心 |
| pairs of characters | 今天、天好、好開、開心 |
| single characters and pairs (default) | both of the above |

English words and numbers are always whole words and are not affected. Chinese has no spaces between words, so this setting decides what counts as a "word".

Which one is better depends on the data: the Chinese mood sample is most accurate with pairs (0.875; single characters 0.6667), because words like 開心 (happy) and 難過 (sad) repeat. Topic data (sports, food…) seldom shares pairs, so single characters often do better there.`,
      tips: 'Compare with [[accuracy]] after changing it.',
      args: {SPLIT: 'How to split.'}
    },
    wordsOf: {
      summary: 'Which words a sentence is split into.', returns: 'Text joined with 「、」.',
      detail: 'Uses the current split. Shows what the model actually "sees". The example below says "i、am、so、happy、today".', args: {TEXT: 'The sentence.'},
      example: [FLAG, say({use: 'wordsOf', args: {TEXT: 'I am so happy today'}}, 2)]
    },
    train: {
      summary: 'Train the model on the current training data.',
      detail: 'Counts how many times each word appears in each label. Afterwards [[getStatus]] is "trained on 24 sentences: 3 labels, 107 words" (English mood sample). With only one label nothing can be classified, and the status asks for sentences of another label.',
      tips: 'Loading data does not train the model: run this block after loading. Run it again after changing the training data, the split or the keyword features; otherwise the classifying blocks say "The training data or settings have changed, please train the model again".'
    },
    classify: {
      summary: 'The most likely label of a sentence.', returns: 'A label; "Please train the model first" if the model has not been trained.',
      detail: 'Returns the label with the highest probability. If none of the words are in the training data, only the share of each label can be used, and the status says "no known words". The example below says "happy".',
      args: {TEXT: 'The sentence to judge.'},
      example: [FLAG, {use: 'loadSample', args: {SAMPLE: MOOD}}, {use: 'train'}, say({use: 'classify', args: {TEXT: 'I am so happy today'}}, 2)]
    },
    probability: {
      detail: 'The example below says 0.847.',
      summary: 'The probability that a sentence has a label.', returns: 'A number from 0 to 1, up to 4 decimals; the probabilities of all labels add up to 1.',
      args: {TEXT: 'The sentence to judge.', LABEL: 'The label.'},
      example: [FLAG, {use: 'loadSample', args: {SAMPLE: MOOD}}, {use: 'train'}, say({use: 'probability', args: {TEXT: 'Stop it, I am so angry', LABEL: {v: 'angry', menu: true}}}, 2)]
    },
    confidence: {summary: 'The probability of the label the sentence was classified as.', returns: 'A number from 0 to 1.', detail: 'The same as [[probability]] with the label from [[classify]]. With two labels it is at least 0.5, with three at least about 0.33. Closer to 1 means more certain.', args: {TEXT: 'The sentence to judge.'}},
    isLabel: {summary: 'Whether a sentence is classified as a label.', returns: 'True or false.', detail: 'Can go straight into an "if" block.', args: {TEXT: 'The sentence to judge.', LABEL: 'The label.'}},
    reasons: {
      summary: 'Which words in the sentence led to the answer.', returns: 'Up to 3 words joined with 「、」; empty if no word stands out.',
      detail: 'Ranks the words of the sentence by how much more often they appear in the chosen label than in the others, and takes the top 3. Example: "My dog is lost and I feel sad" is classified sad because of "sad、lost、feel".', args: {TEXT: 'The sentence to judge.'}
    },
    topWords: {
      summary: 'The most typical words of a label.', returns: 'Words joined with 「、」, at most 50.',
      detail: 'Words that appear much more often in this label than in the others come first. Top 3 of the English mood sample: happy "happy、love、great", sad "sad、feel、cancelled", angry "angry、up、unfair".\n\nWords like "up" are not emotion words; they just happen to appear in angry sentences ("I always have to clean up, I am angry"). This is what the model learned from the data, and it is not always what a person would expect.',
      args: {LABEL: 'The label.', N: 'How many words.'}
    },
    accuracy: {
      summary: 'Model accuracy measured with cross-validation.', returns: 'A number from 0 to 1; empty with fewer than two labels.',
      detail: `Uses "leave one out": each training sentence is taken out in turn, the model is trained on the others and guesses it, and the correct guesses are counted. This measures how the model does on sentences it has **not** seen.

| Sample | Single characters | Pairs | Both |
|---|---|---|---|
| mood (English) | 0.7083 | 0.7083 | 0.7083 |
| mood (Chinese) | 0.6667 | 0.875 | 0.75 |
| scam messages | 0.7333 | 0.8667 | 0.8 |

The status says "cross-validation: 17 of 24 correct" (English mood sample), and the model table shows what each label was guessed as.`,
      tips: 'With many sentences this takes longer, because the model is retrained once per sentence.'
    },
    showTable: {
      summary: 'Open the model table window.',
      detail: `The model table shows:

- the settings (split, vocabulary size) and the formula
- each label's sentences, P(label), word count and most typical words
- the last classified sentence: how often each word appears in each label, the probability of each label, and skipped words
- the cross-validation result table (what each label was guessed as)
- all training sentences with the cross-validation guess, wrong guesses in red
- all words the model learned, with how often each appears in each label (up to 2000); keyword features that never appear in the training sentences, and so have no effect, are listed too

While the window is open it updates when the data changes or a new sentence is classified. If the browser blocks pop-ups, a floating window opens on the OSEP page instead. With more than 300 training sentences, run [[accuracy]] first to see cross-validation in the table.`
    },
    closeTable: {summary: 'Close the model table window.', detail: 'Closes both the pop-up window and the floating window.'},
    getStatus: {
      summary: 'The current status.', returns: 'Text.',
      detail: `| Status | When |
|---|---|
| ready: add training sentences | At the start |
| sample loaded: 24 sentences, 3 labels, not trained yet | [[loadSample]] |
| loaded 48 training sentences from Google data, not trained yet | [[loadFromSheet]] succeeded |
| Google data is not readable: put the "Google data" block of the Google Sheets extension here | [[loadFromSheet]] got something else |
| Google data has no column "sentence" (columns: …) | Wrong column name |
| trained on 24 sentences: 3 labels, 107 words | [[train]] |
| no training data yet | [[clearData]] |
| Please load or add training data first | Training or classifying without sentences |
| Please train the model first | Classifying before [[train]] |
| The training data or settings have changed, please train the model again | Data or settings changed after training |
| only one label "happy": add sentences of another label | Only one label |
| happy (probability 0.7069) | After classifying |
| happy (probability 0.3333; no known words, only the share of each label was used) | None of the words were seen before |
| cross-validation: 17 of 24 correct | [[accuracy]] |
| sample spreadsheet opened in a new tab | [[openSample]] |
| new tab blocked: click the link on the page, or allow pop-ups for this site | [[openSample]] could not open a tab |
| pop-up blocked: showing the table on this page | [[showTable]] could not open a window |`
    }
  },

  examples: [
    {
      title: 'Guess the mood',
      intro: 'Load the mood sample, type a sentence, and the sprite says the label, the confidence and the key words.',
      script: [FLAG, {use: 'loadSample', args: {SAMPLE: MOOD}}, {use: 'train'},
        {t: 'forever', cat: 'control', type: 'c', body: [
          {t: 'ask [Q] and wait', cat: 'sensing', args: {Q: 'How do you feel today?'}},
          say(joins('I guess "', {use: 'classify', args: {TEXT: ANS}}, '", confidence ', {use: 'confidence', args: {TEXT: ANS}}), 2),
          say(joins('Because of: ', {use: 'reasons', args: {TEXT: ANS}}), 2),
          {t: 'if [C] then', cat: 'control', type: 'c', args: {C: {use: 'isLabel', args: {TEXT: ANS, LABEL: {v: 'angry', menu: true}}}}, body: [say('Take a deep breath first.', 2)]}
        ]}
      ],
      explain: 'Type "My dog is lost and I feel sad": the sprite says I guess "sad", confidence 0.9759, then "Because of: sad、lost、feel".'
    },
    {
      title: 'Probability of each label',
      intro: 'For one sentence, say its words and the probability of each of the three labels, then open the model table to see how it was calculated.',
      script: [FLAG, {use: 'loadSample', args: {SAMPLE: MOOD}}, {use: 'train'},
        {t: 'ask [Q] and wait', cat: 'sensing', args: {Q: 'Type a sentence'}},
        say(joins('Words: ', {use: 'wordsOf', args: {TEXT: ANS}}), 3),
        say(joins('happy ', {use: 'probability', args: {TEXT: ANS, LABEL: {v: 'happy', menu: true}}}), 2),
        say(joins('sad ', {use: 'probability', args: {TEXT: ANS, LABEL: {v: 'sad', menu: true}}}), 2),
        say(joins('angry ', {use: 'probability', args: {TEXT: ANS, LABEL: {v: 'angry', menu: true}}}), 2),
        {use: 'showTable'}
      ],
      explain: 'Type "I am so happy today": the words are "i、am、so、happy、today" and the probabilities are happy 0.7069, sad 0.1298, angry 0.1632. The "Last classified sentence" part of the model table lists how often each word appears in each label.'
    },
    {
      title: 'Compare the ways of splitting',
      intro: 'Use three ways of splitting on the same data and see which one gets the best cross-validation accuracy.',
      script: [FLAG, {use: 'loadSample', args: {SAMPLE: MOOD}},
        {use: 'setSplit', args: {SPLIT: {v: 'single characters', menu: true}}}, {use: 'train'}, say(joins('single: ', {use: 'accuracy'}), 2),
        {use: 'setSplit', args: {SPLIT: {v: 'pairs of characters', menu: true}}}, {use: 'train'}, say(joins('pairs: ', {use: 'accuracy'}), 2),
        {use: 'setSplit', args: {SPLIT: {v: 'single characters and pairs', menu: true}}}, {use: 'train'}, say(joins('both: ', {use: 'accuracy'}), 2),
        say(joins('Typical angry words: ', {use: 'topWords', args: {LABEL: {v: 'angry', menu: true}, N: {num: '5'}}}), 3)
      ],
      explain: 'The English mood sample gives 0.7083 three times, because the split only affects Chinese. Switch to the Chinese interface (or the scam sample) to see a difference: Chinese mood 0.6667, 0.875, 0.75; scam messages 0.7333, 0.8667, 0.8.'
    },
    {
      title: 'Training data from a Google Sheet',
      intro: 'Write "sentence" and "label" columns in a sheet, read them in, train, and list the labels and sentence count.',
      script: [FLAG,
        {t: 'get data from Google Sheet URL [U]', color: '#08086E', args: {U: 'https://docs.google.com/spreadsheets/d/…'}},
        {use: 'loadFromSheet', args: {DATA: {t: 'Google data', color: '#08086E', type: 'reporter'}, TEXTCOL: 'sentence', LABELCOL: 'label'}},
        {use: 'train'}, say({use: 'getStatus'}, 2),
        say(joins('Labels: ', {use: 'labelList'}, ', ', {use: 'dataCount'}, ' sentences'), 3),
        say(joins('Accuracy: ', {use: 'accuracy'}), 2), {use: 'showTable'}
      ],
      explain: 'Add the Google Sheets plugin as well and replace the URL with your own sheet (shared so anyone with the link can view). With 12 school messages for each of sports / food / tech / weather, the sprite says "trained on 48 sentences: 4 labels, … words" after training. Any label names work; the label menu lists the labels from the sheet.'
    }
  ],

  faq: [
    {q: '"I am not happy" is labelled happy?', a: 'Naive Bayes only looks at which words appear and does not understand "not". "happy" is very common in the happy label. Add a few "not happy" sentences labelled sad to the training data so that "not" becomes a sad word.'},
    {q: 'What happens when none of the words were seen before?', a: 'Unknown words are skipped. If all of them are unknown, only the share of each label is left; the sample labels have the same number of sentences, so every label gets the same probability and the first label is returned. The status says "no known words".'},
    {q: 'The accuracy is low. What can I do?', a: '- Try another split with [[setSplit]] (Chinese only)\n- Add more sentences to each label, and make sentences of the same label share words\n- Keep the labels about the same size, or the model leans towards the bigger label'},
    {q: 'How is cross-validation different from testing on the training sentences?', a: 'The model has already seen the answers of the training sentences, so testing on them gives a high score. Cross-validation leaves out the sentence it guesses every time, so it measures how the model does on new sentences.'},
    {q: 'How is this different from the Keyword Risk Detector?', a: 'The Keyword Risk Detector only sorts into risky / normal and needs hand-made keyword features. This plugin sorts into any number of labels and finds the words by itself. The Keyword Risk Detector has been removed from the extension library; its blocks in old projects still run.'},
    {q: 'The English examples say 0 for every label?', a: 'The mood sample follows the interface language. In the Chinese interface its labels are 開心, 難過 and 生氣, so the label "happy" does not exist. Switch OSEP to English before loading the sample.'},
    {q: 'I cannot find this plugin in the old version.', a: 'It is only in the new OSEP for now.'},
    {q: 'The model table does not pop up.', a: 'If the browser blocks pop-ups, a floating window opens on the OSEP page instead; close it with the "Close" button at the top right or with [[closeTable]]. Allow pop-ups for the site to open it in a new window.'}
  ],

  changelog: [
    {date: '2026-12-10', text: 'Plugin created (samples, Google data, splitting, keyword features, classifying, cross-validation, model table)'},
    {date: '2026-12-13', text: 'Hid add training sentence, find words automatically, add keyword feature and clear keyword features; documentation page added'},
    {date: '2026-12-17', text: 'Block text and order unified with Text Classifier (KNN); open sample data added; the default split is now single characters and pairs; add training sentence, find words automatically, add keyword feature and clear keyword features are shown again; the model table lists all words the model learned; the model is no longer trained automatically: run the train model block first'},
    {date: '2026-12-17', text: 'Opening another project now resets the data and settings'}
  ]
});
})();
