/*
 * Hierarchical Clustering plugin: English descriptions.
 * Block text, menus and defaults come from plugins/hierarchicalClustering.js (synced from the plugin source).
 */
(function () {
const URL_ = 'https://docs.google.com/spreadsheets/d/1t_czYE_u7IZu-5WkesVVlK19jIXtJXCxjQ5gm7AboDk/edit?usp=sharing';
const ANS = {t: 'answer', cat: 'sensing', type: 'reporter'};
const FLAG = {t: 'when 🏁 clicked', cat: 'events', type: 'hat'};
const say = (m, s) => ({t: 'say [M] for [S] seconds', cat: 'looks', args: {M: m, S: {num: String(s)}}});
const ask = q => ({t: 'ask [Q] and wait', cat: 'sensing', args: {Q: q}});
const join = (a, b) => ({t: 'join [A] [B]', cat: 'operators', type: 'reporter', args: {A: a, B: b}});
const joins = (...xs) => xs.reduceRight((b, a) => join(a, b));
const m = v => ({v, menu: true});
const n = v => ({num: String(v)});
const LOAD = {use: 'useSample', args: {SAMPLE: m('animals')}};
const CUT3 = {use: 'cutTree', args: {K: n(3)}};
const COL = 'Column name. The menu lists the columns of the current data; a variable also works.';
const GRP = 'Which cluster, starting from 1, numbered from left to right in the dendrogram.';
const NAME = 'The label of an item. Pick it from the menu, or put in a variable or "answer".';
const sayGroup = i => say(joins(`Cluster ${i}: `, {use: 'clusterMembers', args: {N: n(i)}}), 3);

OSEP.addText('hierarchicalClustering', 'en', {
  tagline: 'Merge similar items step by step, draw the result as a dendrogram (tree diagram), then cut it into clusters. No answers needed: the computer finds out what is similar to what.',
  tags: ['Clustering', 'Machine learning', 'Data', 'Dendrogram', 'Elementary school'],
  needs: [],

  overview: `This is **unsupervised learning**: the data needs no answers (labels). The computer only looks at the numbers and puts similar items together. Unlike a decision tree or naive Bayes there is no "training" or "prediction"; it shows which clusters the data falls into.

### Steps
1. **Load data**: look at the sample with [[openSample]], load it with [[useSample]], or read your own Google Sheet with [[setData]]
2. **Settings**: which column holds the names ([[setLabel]]), which columns to leave out ([[ignoreColumn]]), the scaling ([[setScaling]]) and the linkage ([[setLinkage]])
3. **Cluster**: [[cluster]] starts with every item in its own cluster and keeps merging the two closest clusters until only one is left
4. **Look at the dendrogram**: [[showTree]] draws the merges; the earlier (lower) two items merge, the more similar they are
5. **Cut into clusters**: [[cutTree]] cuts the dendrogram, then [[clusterMembers]] tells you who is in each cluster

### How the distance is calculated
A smaller distance means more similar. This plugin uses the **Manhattan distance**: add up the differences of all columns.

First every column is scaled to 0–1: (value − minimum) ÷ (maximum − minimum), so that no column can count for more than the others. Dog and cat, dog and whale in the sample:

| Column | dog | cat | difference | whale | difference from dog |
|---|---|---|---|---|---|
| Legs | 1 | 1 | 0 | 0 | 1 |
| Size | 0.5 | 0.25 | 0.25 | 1 | 0.5 |
| Fur | 1 | 1 | 0 | 0 | 1 |
| Feathers | 0 | 0 | 0 | 0 | 0 |
| Scales | 0 | 0 | 0 | 0 | 0 |
| Flies | 0 | 0 | 0 | 0 | 0 |
| Lives in water | 0 | 0 | 0 | 1 | 1 |
| **Distance** | | | **0.25** | | **3.5** |

### Sample data: animals
16 animals with 7 number columns (legs, size 1–5, and fur, feathers, scales, flies, lives in water with 1 for yes and 0 for no) plus the text column "Textbook class". With the default settings, cutting into 3 clusters gives:

| Cluster | Animals |
|---|---|
| 1 | dog, cat, lion, elephant, bat |
| 2 | sparrow, eagle, penguin, ostrich |
| 3 | whale, dolphin, goldfish, shark, snake, turtle, frog |

In textbooks whales and dolphins are mammals, yet here they end up with the fish, because all the computer sees is "no legs, no fur, lives in water". A good topic for discussion: the features you choose change the clusters.

> The data is simplified for teaching and is not precise biology.

> This plugin is only in the **new** OSEP. The old version does not have it yet.

Plugin author: Andrew Yang.`,

  groups: [
    {name: 'Load data', intro: 'First bring in the data: load the sample or read a Google Sheet. Each row is one item; the first row holds the column names.'},
    {name: 'Settings', intro: 'Choose which columns count and how distances are calculated. You can skip this: the defaults are the first column as label, 0–1 scaling and average distance.'},
    {name: 'Run the clustering', intro: 'Start clustering when the settings are ready. Run it again after changing the data or the settings.'},
    {name: 'Dendrogram', intro: 'Draw the merges as a tree diagram.'},
    {name: 'Use the clusters', intro: 'Cut the dendrogram into clusters and look up what is in each one.'},
    {name: 'What is similar to what', intro: 'Look up the distance between two items. This does not depend on the clusters and works as soon as data is loaded.'}
  ],

  blocks: {
    openSample: {
      summary: 'Open the sample data as a Google Sheet in a new tab.',
      detail: 'See what is in the sample. In Google Sheets, use File → Make a copy to turn it into your own data and read it with [[setData]]. The sheet is in Chinese, with the same numbers as [[useSample]].\n\nIt only opens the sheet: no data is loaded and the settings do not change.',
      tips: 'If the browser blocks the new tab, a link you can click appears on the page.',
      args: {SAMPLE: 'Which sample to open.'}
    },
    useSample: {
      summary: 'Load the built-in sample data.',
      detail: 'The "animals" sample has 16 animals and 9 columns; in the English interface it is in English. It replaces the current data and clears earlier clustering results.\n\nThe example below says "16".',
      args: {SAMPLE: 'Which sample to load. For now there is only "animals".'},
      example: [FLAG, LOAD, say({use: 'rowCount'}, 2)]
    },
    setData: {
      summary: 'Read your own data.',
      detail: `Three kinds of content work:

- the **share link** of a Google Sheet (shared so anyone with the link can view)
- the "Google data" block of the Google Sheets plugin
- CSV text

The first row holds the column names and every row below is one item:

| Fruit | Sweetness | Sourness | Weight |
|---|---|---|---|
| apple | 7 | 3 | 200 |
| lemon | 2 | 9 | 100 |
| watermelon | 9 | 1 | 5000 |

Number columns are used for the distance; text columns are ignored automatically. Item names must not repeat, and number columns must not contain empty cells or text.`,
      tips: '12 to 20 items make a dendrogram that is easy to read; more than 30 gets crowded.',
      args: {DATA: 'The share link of a sheet, the "Google data" block, or CSV text.'},
      example: [FLAG, {use: 'setData', args: {DATA: URL_}}, say({use: 'rowCount'}, 2)]
    },
    rowCount: {summary: 'How many rows of data there are.', returns: 'A number; 0 before any data is loaded.', detail: 'Use it to check that the data was read. The row with the column names does not count.'},
    cellValue: {
      summary: 'Read one column of one row.', returns: 'A number or text.',
      detail: 'Use it to check that the data was read correctly. Row 1 is the first row below the column names. The example below says "4".',
      args: {N: 'Which row, starting from 1.', COL},
      example: [FLAG, LOAD, say({use: 'cellValue', args: {N: n(1), COL: m('Legs')}}, 2)]
    },
    setLabel: {
      summary: 'Choose the column that holds the name of each item.',
      detail: 'The labels appear under the dendrogram, and [[clusterMembers]], [[clusterOf]] and [[distance]] use them to refer to items. The label column is **not used for the distance**, even if it contains numbers (such as seat numbers).\n\nWithout this block, the first column is used.',
      tips: 'Names in this column must not repeat, or the computer cannot tell the items apart.',
      args: {COL}
    },
    ignoreColumn: {
      summary: 'Leave a column out of the distance.',
      detail: `Usually for one of two reasons:

- the column should not be used for clustering in the first place, such as "Textbook class" (that is the answer), an ID or a seat number
- you want to see whether the clusters change without that feature

To ignore several columns, use the block several times. Text columns are ignored even without it.`,
      args: {COL}
    },
    useAllColumns: {summary: 'Undo all ignored columns.', detail: 'All number columns count again. The label column and text columns still do not.'},
    setScaling: {
      summary: 'Whether to scale the columns to 0–1 before calculating distances.',
      detail: `| Scaling | Meaning |
|---|---|
| 0–1 (default) | Every column is scaled to 0–1, so none can count for more than the others |
| none | The original numbers are used, so columns with big numbers count more |

In the sample, legs goes from 0 to 4 while fur is 0 or 1. Without scaling, the difference in legs can be as big as 4 and outweighs the other features: cut into 3 clusters, turtle and frog join dog and cat because they have 4 legs, and the bat, with 2 legs, joins the birds.`,
      args: {SCALE: '0–1 or none.'}
    },
    setLinkage: {
      summary: 'How the distance between two clusters is calculated.',
      detail: `A cluster can hold more than one item, so you have to choose which distance stands for the two clusters:

| Linkage | Distance between two clusters | Effect |
|---|---|---|
| average distance (default) | the average of all pairs | in between the other two |
| shortest distance | the closest pair | items easily chain into one big cluster |
| longest distance | the farthest pair | more compact clusters |

Cutting the sample into 3 clusters, average and shortest give the same members. Longest puts penguin and ostrich with dog and cat, and the bat with sparrow and eagle.`,
      tips: 'Run [[cluster]] again after changing it, otherwise the dendrogram does not change.',
      args: {LINK: 'Average, shortest or longest distance.'}
    },
    settings: {
      summary: 'The current settings.', returns: 'Text, e.g. "label: Animal / ignored: Textbook class / scaling: 0–1 / linkage: average distance".',
      detail: 'Text columns that were ignored automatically are listed too. If an earlier block failed, the text starts with "⚠" and a hint, e.g. "⚠ The number of clusters must be between 1 and 16". When a block seems to do nothing, look here first.'
    },
    cluster: {
      summary: 'Start clustering.',
      detail: 'Calculates the distance between every two items, then keeps merging the two closest clusters and remembers the order and distance of each merge.\n\nThe sample has 16 items, so there are 15 merges; the first is dog and cat (distance 0.25). When distances are equal, the items that come first in the data merge first. So dog merging with cat first does not mean that a cat is more like a dog than a lion is.\n\nAfter changing the label, the ignored columns, the scaling or the linkage, run it again; otherwise the cluster blocks return "The settings have changed, please start hierarchical clustering again". If you had already cut the dendrogram, it is cut into the same number of clusters again.'
    },
    showTree: {
      summary: 'Open the dendrogram window.',
      detail: `- The names of the items are at the bottom
- A horizontal line joins two clusters; its **height is the distance at which they merged**: lower means more similar
- Point at a horizontal line to see what was merged and the distance
- After [[cutTree]], each cluster has its own line colour and a red dashed line shows the cut
- Below the picture are the clusters and the order of all merges

While the window is open it updates when you cluster, cut or colour again.`,
      tips: 'If the browser blocks pop-ups, a floating window opens on the OSEP page instead.',
      example: [FLAG, LOAD, {use: 'cluster'}, CUT3, {use: 'showTree'}]
    },
    colorBy: {
      summary: 'Colour the names in the dendrogram by a column.',
      detail: 'For example, colour by "Textbook class" to compare the clusters with the textbook at a glance: the colour of a name is its textbook class, the colour of a line is its cluster. This only changes the display, not the clusters.',
      args: {COL: 'The column to colour by; choose "no color" to turn it off.'}
    },
    closeTree: {summary: 'Close the dendrogram window.', detail: 'Closes both the pop-up window and the floating window.'},
    cutTree: {
      summary: 'Cut the dendrogram into a number of clusters.',
      detail: 'Undoes the merges from the last one backwards until there are exactly this many clusters. You can keep changing the number without clustering again, and the cut line in an open dendrogram moves along.\n\nThe sample cut into 5 clusters: dog, cat, lion, elephant | bat | sparrow, eagle, penguin, ostrich | whale, dolphin, goldfish, shark, snake | turtle, frog.',
      tips: 'Cut where the vertical lines of the dendrogram are long: the clusters are clearly different there.',
      args: {K: 'How many clusters: a whole number from 1 to the number of rows.'}
    },
    clusterMembers: {
      summary: 'Which items are in a cluster.', returns: 'Labels joined with commas, e.g. "dog, cat, lion, elephant, bat".',
      detail: 'Cut the dendrogram with [[cutTree]] first.', args: {N: GRP},
      example: [FLAG, LOAD, {use: 'cluster'}, CUT3, say({use: 'clusterMembers', args: {N: n(1)}}, 3)]
    },
    clusterSize: {summary: 'How many items are in a cluster.', returns: 'A number.', detail: 'Cut the dendrogram with [[cutTree]] first. With the sample cut into 3 clusters, cluster 1 has 5 items.', args: {N: GRP}},
    clusterOf: {summary: 'Which cluster an item is in.', returns: 'A number, starting from 1.', detail: 'Cut the dendrogram with [[cutTree]] first. The number is only the order from left to right, not a ranking; it may change with other settings or another number of clusters.', args: {NAME}},
    distance: {
      summary: 'The distance between two items.', returns: 'A number with up to 2 decimals. Smaller means more similar; 0 means all columns that count are the same.',
      detail: 'The differences of all columns added up (Manhattan distance), using the **current** label, ignored columns and scaling. It works as soon as data is loaded, without clustering, so you can look up a few distances and guess what will merge first.\n\nThe example below says "0.25".',
      args: {A: NAME, B: 'The label of the other item.'},
      example: [FLAG, LOAD, say({use: 'distance', args: {A: m('dog'), B: m('cat')}}, 2)]
    },
    nearest: {
      summary: 'The item closest to another item.', returns: 'A label; if several are equally close, all of them joined with commas.',
      detail: 'Works as soon as data is loaded, without clustering. The example below says "cat, lion", because both are 0.25 away from dog.', args: {NAME},
      example: [FLAG, LOAD, say({use: 'nearest', args: {NAME: m('dog')}}, 2)]
    }
  },

  examples: [
    {
      title: 'How many kinds of animals?',
      intro: 'Load the animals, cut them into 3 clusters and compare them with the textbook classes.',
      script: [FLAG, LOAD, {use: 'setLabel', args: {COL: m('Animal')}}, {use: 'ignoreColumn', args: {COL: m('Textbook class')}}, {use: 'setLinkage', args: {LINK: m('average distance')}}, {use: 'cluster'}, CUT3,
        {use: 'colorBy', args: {COL: m('Textbook class')}}, {use: 'showTree'}, sayGroup(1), sayGroup(2), sayGroup(3)],
      explain: 'The sprite says the animals of the three clusters. In the dendrogram, line colours are the clusters and name colours are the textbook classes. Which animals are not where the textbook puts them? (Whale and dolphin.)'
    },
    {
      title: 'Guess first, then cluster',
      intro: 'Look up distances before clustering, guess what will merge first, then check with the dendrogram.',
      script: [FLAG, LOAD, {use: 'setLabel', args: {COL: m('Animal')}}, ask('Which animal?'),
        say(joins('Most similar: ', {use: 'nearest', args: {NAME: ANS}}), 3),
        say(joins('Distance to cat: ', {use: 'distance', args: {A: ANS, B: m('cat')}}), 3),
        say(joins('Distance to whale: ', {use: 'distance', args: {A: ANS, B: m('whale')}}), 3),
        {use: 'cluster'}, {use: 'showTree'}],
      explain: 'Type "dog": most similar are "cat, lion", the distance to cat is 0.25 and to whale 3.5. In the dendrogram dog and cat merge at the very bottom, dog and whale only at the top. For an animal that is not in the data the sprite says it was not found.'
    },
    {
      title: 'Compare the three linkages',
      intro: 'Use different linkages on the same data and see which cluster the bat ends up in.',
      script: [FLAG, LOAD, {use: 'setLabel', args: {COL: m('Animal')}}, ...['average distance', 'shortest distance', 'longest distance'].flatMap(k => [
        {use: 'setLinkage', args: {LINK: m(k)}}, {use: 'cluster'}, CUT3, {use: 'showTree'},
        say(joins(`${k}, cluster 1: `, {use: 'clusterMembers', args: {N: n(1)}}), 4)])],
      explain: 'Cluster 1 is "dog, cat, lion, elephant, bat" for average and shortest distance, and "dog, cat, lion, elephant, penguin, ostrich" for longest distance, where the bat joins sparrow and eagle.'
    },
    {
      title: 'Cluster data from a Google Sheet',
      intro: 'Read the share link of a sheet, cluster it, and show the settings and the dendrogram.',
      script: [FLAG, {use: 'setData', args: {DATA: URL_}}, say(joins('Rows: ', {use: 'rowCount'}), 2), {use: 'setLabel', args: {COL: m('動物名稱')}}, {use: 'setLinkage', args: {LINK: m('average distance')}}, {use: 'cluster'}, say({use: 'settings'}, 3), CUT3, {use: 'showTree'}],
      explain: 'The link in the example is the animals sheet (in Chinese), so it runs as it is and the sprite says "Rows: 16". Replace it with the link of your own sheet (shared so anyone with the link can view) and change the label column to your own column name to cluster fruit, cities, or how much classmates like different hobbies.'
    }
  ],

  faq: [
    {q: 'Why are whales in the same cluster as fish?', a: 'The computer only looks at the features you give it: legs, size, fur, feathers, scales, flies, lives in water. There a whale is more like a fish. With columns such as "breathes with lungs" or "feeds milk" the result might differ. Make a copy of the sheet from [[openSample]], add columns and try.'},
    {q: 'A block says "The settings have changed, please start hierarchical clustering again".', a: 'The label, ignored columns, scaling or linkage changed after clustering. Run [[cluster]] again, or change the setting back. [[distance]] and [[nearest]] are not affected; they always use the current settings.'},
    {q: 'It says a value in a row is not a number.', a: 'Most of that column is numbers, but one cell is empty or contains text. Fill in a number in the sheet, or leave the column out with [[ignoreColumn]].'},
    {q: 'It cannot read the sheet.', a: 'In Google Sheets press "Share", change general access to "Anyone with the link", and copy the link again.'},
    {q: 'How many clusters are right?', a: 'There is no single right answer. Cut where the vertical lines of the dendrogram are long, or try several numbers and see which makes the most sense.'},
    {q: 'Can I type into the name menus?', a: 'Not into the menu itself, but you can drop in a variable or "answer". Upper and lower case do not matter.'},
    {q: 'I opened another project and the result is different from this page.', a: 'The label, ignored columns, scaling and linkage stay until the page is reloaded, so settings of the previous project carry over. Reload the page, or set everything you need at the start of your script. [[settings]] shows what is in use.'},
    {q: 'I cannot find this plugin in the old version.', a: 'It is only in the new OSEP for now.'}
  ],

  changelog: [
    {date: '2026-12-15', text: 'Plugin created (animal sample, Google data, scaling, three linkages, dendrogram, cutting into clusters)'},
    {date: '2026-12-17', text: 'Open sample data added; block text unified with the other plugins; distance and most similar work without clustering; documentation page added'}
  ]
});
})();
