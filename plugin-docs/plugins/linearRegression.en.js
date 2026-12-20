/*
 * Linear Regression plugin: English descriptions.
 * Block text, menus and defaults come from plugins/linearRegression.js (synced from the plugin source).
 */
(function () {
const ANS = {t: 'answer', cat: 'sensing', type: 'reporter'};
const say = (m, s) => ({t: 'say [M] for [S] seconds', cat: 'looks', args: {M: m, S: {num: String(s)}}});
const join = (a, b) => ({t: 'join [A] [B]', cat: 'operators', type: 'reporter', args: {A: a, B: b}});
const joins = (...xs) => xs.reduceRight((b, a) => join(a, b));
const ask = q => ({t: 'ask [Q] and wait', cat: 'sensing', args: {Q: q}});
const FLAG = {t: 'when 🏁 clicked', cat: 'events', type: 'hat'};
const menu = v => ({v, menu: true});
const variable = n => ({t: n, cat: 'data', type: 'reporter'});
const setVar = (v, n) => ({t: 'set [V] to [N]', cat: 'data', args: {V: menu(v), N: n}});
const LOAD = {use: 'useSample', args: {SAMPLE: menu('height, weight, run time')}};
const TRAIN = {use: 'train'};
const PLOT = {use: 'showPlot'};
const setX = c => ({use: 'setX', args: {COL: menu(c)}});
const setY = c => ({use: 'setY', args: {COL: menu(c)}});
const HEIGHT = 'Height (cm)';
const WEIGHT = 'Weight (kg)';
const RUN = '1600 m run time (min)';
const SHEET = 'https://docs.google.com/spreadsheets/d/1TbgXWfonTP6TDh3sQW-RCwvXab9Vznnj6fkV_XNAOu0/edit?usp=sharing';
const ERR = 'If it cannot be calculated yet, it returns a message such as "Please train the model first".';
const ROW_ERR = 'A message if the row does not exist, was skipped, or the model is not trained.';

OSEP.addText('linearRegression', 'en', {
  tagline: 'Predicts one number from another, such as running time from height. Draws a scatter plot with the regression line, and uses correlation and error to show how good the prediction is.',
  tags: ['Data', 'Prediction', 'Machine learning', 'Math', 'Offline'],
  needs: [],

  overview: `Linear regression finds the **straight line that best fits** a set of data points, then uses the line to predict. For example, record the height and running time of 10 students, and you can estimate the running time of a new student from their height.

- **Independent variable (x)**: the number you predict from, such as height
- **Dependent variable (y)**: the number you want to predict, such as running time

### Steps
1. **Load data**: look at the sample with [[openSample]], load it with [[useSample]], or read your own Google Sheet with [[setData]]
2. **Choose columns**: [[setX]] and [[setY]] decide which column predicts which
3. **Look at the data**: [[showPlot]] draws a scatter plot. Do the points look like a line?
4. **Train**: [[train]] calculates the regression line. Run it after loading data or changing columns
5. **Predict**: [[predict]] calculates a value from the line
6. **Check**: [[correlationText]] tells how strong the relationship is, and [[meanError]] how far off the predictions are on average

### The regression line formula
**dependent variable = slope × independent variable + intercept**

For the sample data it is "1600 m run time = −0.0712 × Height + 19.81". For a height of 170 cm, −0.0712 × 170 + 19.81 = 7.706, so the predicted value is 7.71 minutes.

### Error
**Error = actual value − predicted value**. A point above the line has a positive error; a point below has a negative one.

The line is found with the least squares method: square the error of every row and add them up. The line with the smallest total is the regression line.

### Sample data
The name, height, weight and 1600 m running time of 10 students. The data was **made up** for the plugin; these are not real measurements.

| Independent → dependent | Regression line | Correlation | Strength | Mean error |
|---|---|---|---|---|
| Height → run time | −0.0712 × Height + 19.81 | −0.64 | moderate negative | 0.63 |
| Height → weight | 0.5289 × Height − 33.9 | 0.62 | moderate positive | 5.13 |
| Weight → run time | −0.0267 × Weight + 9.54 | −0.2 | weak negative | 0.78 |

> This plugin is only in the **new** OSEP. The old version does not have it yet.

> ! Correlation is not causation. Height and running time are related here, but that does not mean growing taller makes you run faster.

Plugin author: Andrew Yang.`,

  groups: [
    {name: 'Load and set up', intro: 'Get the data ready, then decide which column (independent variable) predicts which (dependent variable).'},
    {name: 'Look at the data', intro: 'Draw the data as a scatter plot and see whether the two numbers are related.'},
    {name: 'Train and predict', intro: 'Calculate the regression line and use it to predict new values.'},
    {name: 'Correlation', intro: 'How strong the relationship is, and whether the two numbers rise together or move in opposite directions.'},
    {name: 'Above or below the line?', intro: 'Check row by row: how far the actual value is from the prediction, and on which side of the line it lies.'},
    {name: 'Model status', intro: 'See which step you are at and what went wrong.'},
    {name: 'Challenge: my line', intro: 'Guess a line yourself and compare it with the calculated one.'}
  ],

  blocks: {
    openSample: {
      summary: 'Open the sample data as a Google Sheet in a new tab.',
      detail: 'See what is in the sample. In Google Sheets, use File → Make a copy to turn it into your own data and read it with [[setData]].\n\nIt only opens the sheet: no data is loaded and no settings change. The sheet is in Traditional Chinese for now.',
      tips: 'If the browser blocks the new tab, a link you can click appears at the top of the page.',
      args: {SAMPLE: 'Which sample to open.'}
    },
    useSample: {
      summary: 'Load the built-in sample data.',
      detail: 'Loads the height, weight and running time of 10 students, and sets the independent variable to "Height (cm)" and the dependent variable to "1600 m run time (min)". Replaces the current data.\n\nAfterwards [[getStatus]] is "Loaded 10 rows, not trained yet"; run [[train]] next.',
      tips: 'The column names follow the interface language. In the Chinese interface they are in Chinese.',
      args: {SAMPLE: 'Which sample to load.'},
      example: [FLAG, LOAD, TRAIN, say({use: 'formula'}, 3)]
    },
    setData: {
      summary: 'Read your own data.',
      detail: `The first row holds the column names, and each row below is one record:

| Name | Height (cm) | 1600 m run time (min) |
|---|---|---|
| Amy | 150 | 9.6 |
| Ben | 155 | 7.9 |

"Google data" can be one of three things:

- **the share link of the sheet**: just paste it
- the "Google data" block of the Google Sheets plugin
- CSV text

The data needs at least 2 number columns. Text columns such as names can stay; they are shown when you point at a dot in the scatter plot.`,
      tips: 'Share the sheet so that anyone with the link can view it. If you have not chosen columns, the first number column is the independent variable and the second is the dependent variable.',
      args: {DATA: 'A share link, the "Google data" block, or CSV text.'},
      example: [FLAG, {use: 'setData', args: {DATA: SHEET}}, TRAIN, say({use: 'getStatus'}, 3)]
    },
    setX: {
      summary: 'Choose the column to predict from (x).',
      detail: 'The menu lists only **number columns**; text columns such as names do not appear. Before any data is loaded it lists the columns of the sample.',
      tips: 'After changing a column, run [[train]] again; otherwise the other blocks say "The settings have changed, please train the model again".',
      args: {COL: 'The column name. A variable also works.'}
    },
    setY: {
      summary: 'Choose the column to predict (y).',
      detail: 'It must be a different column from the independent variable; otherwise [[getStatus]] is "The independent and dependent variables must be different columns".',
      tips: 'Swapping the two variables gives a different line but the same correlation coefficient.',
      args: {COL: 'The column name. A variable also works.'}
    },
    rowCount: {summary: 'How many rows of data there are.', returns: 'A number; 0 if there is no data.', detail: 'Includes rows that training skips because they are not numbers. Use it with "repeat" to check the rows one by one.'},
    showPlot: {
      summary: 'Show the scatter plot in a new window.',
      detail: `Each row is one dot. The horizontal axis is the independent variable and the vertical axis is the dependent variable.

- Before training: only the dots
- After training: the regression line, with the formula, correlation and mean error below
- With [[showErrorLines]] on: the distance from each dot to the line
- After [[setMyLine]]: your own line as a green dashed line

Point at a dot to see its row, name, values, prediction and error. The data table is at the bottom, with skipped rows in gray.`,
      tips: 'While the window is open it updates when you train again or change the settings. If the browser blocks the new window, the plot is shown on the OSEP page.',
      example: [FLAG, LOAD, TRAIN, PLOT]
    },
    closePlot: {summary: 'Close the scatter plot.', detail: 'Closes both the new window and the one on the page.'},
    train: {
      summary: 'Calculate the regression line from the current data.',
      detail: 'Uses least squares to find the line with the smallest total of squared errors. Afterwards [[getStatus]] is "Trained: 10 rows, independent variable = Height, dependent variable = 1600 m run time" (sample data).\n\nRows where either variable is not a number are skipped, and the status says which ones.',
      tips: 'Loading data does not train the model. Run this again after loading new data or changing columns. It needs at least 2 rows, and the independent variable cannot be the same in every row.'
    },
    predict: {
      summary: 'Calculate a predicted value from the regression line.', returns: `A number, up to 2 decimals. ${ERR}`,
      detail: 'Puts the number into the formula: slope × number + intercept. With the sample data (run time from height):\n\n| Height | Predicted value (minutes) |\n|---|---|\n| 150 | 9.13 |\n| 160 | 8.42 |\n| 170 | 7.71 |\n| 180 | 7 |',
      tips: 'Predictions far from the original data are unreliable. The sample heights are between 150 and 178 cm; asking for 300 cm gives −1.54 minutes, which makes no sense.',
      args: {X: 'A value of the independent variable, such as a height of 170.'},
      example: [FLAG, LOAD, TRAIN, say({use: 'predict', args: {X: {num: '170'}}}, 2)]
    },
    formula: {
      summary: 'The formula of the regression line.', returns: `Text, such as "1600 m run time = −0.0712 × Height + 19.81". ${ERR}`,
      detail: 'The slope has up to 4 decimals and the intercept up to 2. A unit at the end of a column name, such as "(cm)", is left out.',
      tips: 'Working out the formula by hand gives almost the same as [[predict]]. It may differ by about 0.01, because the block calculates with unrounded numbers.'
    },
    slope: {
      summary: 'The slope of the regression line.', returns: `A number, up to 4 decimals. ${ERR}`,
      detail: 'How much the prediction changes when the independent variable goes up by 1. The sample slope is −0.0712: each extra centimeter of height makes the predicted time 0.0712 minutes (about 4 seconds) shorter.\n\n- Positive: the prediction rises with the independent variable (the line goes up)\n- Negative: the prediction falls (the line goes down)'
    },
    intercept: {
      summary: 'The intercept of the regression line.', returns: `A number, up to 2 decimals. ${ERR}`,
      detail: 'The predicted value when the independent variable is 0; 19.81 for the sample.\n\nIt does not always mean something real (nobody is 0 cm tall). It sets how high the line is.'
    },
    correlation: {
      summary: 'The correlation coefficient (r) of the two variables.', returns: `A number from −1 to 1, up to 2 decimals. ${ERR}`,
      detail: '- Near 1: when one gets bigger, so does the other\n- Near −1: when one gets bigger, the other gets smaller\n- Near 0: no straight-line relationship can be seen\n\nThe further from 0, the closer the dots are to the line. For height and run time in the sample it is −0.64.',
      tips: 'It cannot be calculated if every value of the dependent variable is the same; the block then returns a message saying so.'
    },
    correlationText: {
      summary: 'The strength of the correlation in words.', returns: `Text, such as "moderate negative correlation". ${ERR}`,
      detail: `Based on the correlation coefficient:

| Coefficient (ignoring the sign) | Strength |
|---|---|
| 0.7 or more | strong |
| 0.3 up to 0.7 | moderate |
| 0.1 up to 0.3 | weak |
| below 0.1 | almost no correlation |

Above 0 is a positive correlation, below 0 a negative one.`,
      tips: 'A strong correlation does not mean that one thing causes the other.',
      example: [FLAG, LOAD, TRAIN, say({use: 'correlationText'}, 2)]
    },
    rowPredict: {
      summary: 'The predicted value of one row.', returns: `A number, up to 2 decimals. ${ROW_ERR}`,
      detail: 'Calculated from the independent variable of that row. Row 1 of the sample is Amy (150 cm): the prediction is 9.13 and the actual time is 9.6.',
      args: {N: 'The row number. The first row below the column names is row 1.'}
    },
    rowError: {
      summary: 'The error of one row.', returns: `A number, up to 2 decimals; it can be negative. ${ROW_ERR}`,
      detail: `Error = actual value − predicted value. The first 4 rows of the sample:

| Row | Actual | Predicted | Error |
|---|---|---|---|
| 1 Amy | 9.6 | 9.13 | 0.47 |
| 2 Ben | 7.9 | 8.78 | −0.88 |
| 3 Cindy | 8.4 | 8.56 | −0.16 |
| 4 David | 9.3 | 8.42 | 0.88 |`,
      args: {N: 'The row number.'}
    },
    rowAbove: {
      summary: 'Whether a row is above the regression line.', returns: 'True or false; false if the row does not exist, was skipped, or the model is not trained.',
      detail: 'A row is above the line if its actual value is bigger than the prediction. For running time, above means slower than predicted and below means faster.\n\nIn the sample, rows 1, 4, 6, 8 and 9 are above the line.',
      args: {N: 'The row number.'}
    },
    showErrorLines: {
      summary: 'Show or hide the error lines in the scatter plot.',
      detail: 'An error line runs straight up or down from a dot to the regression line: orange for dots above, blue for dots below. A longer line means a bigger error.',
      tips: 'You need to run [[train]] and open the plot with [[showPlot]] to see them.',
      args: {ONOFF: 'On or off.'},
      example: [FLAG, LOAD, TRAIN, {use: 'showErrorLines', args: {ONOFF: menu('on')}}, PLOT]
    },
    meanError: {
      summary: 'The mean error of the regression line.', returns: `A number, up to 2 decimals. ${ERR}`,
      detail: 'Drops the minus sign of every error and takes the average. It is 0.63 for the sample, so the predicted times are off by 0.63 minutes (about 38 seconds) on average.\n\nThe unit is the same as the dependent variable, so different dependent variables cannot be compared directly. For height → weight in the sample it is 5.13, in kilograms.'
    },
    getStatus: {
      summary: 'The current status.', returns: 'Text.',
      detail: `| Status | When |
|---|---|
| No data loaded yet | At the start |
| Loading the spreadsheet... | [[setData]] is reading a link |
| Loaded 10 rows, not trained yet | After loading data |
| Trained: 10 rows, independent variable = Height, dependent variable = 1600 m run time | After [[train]] |
| … (skipped 1 rows that are not numbers: row 2) | Blank or text cells were found while training |
| Please load the spreadsheet data first | Training or choosing a column without data |
| The settings have changed, please train the model again | A column was changed after training |
| The independent and dependent variables must be different columns | The same column was chosen twice |
| Number column "…" not found. Columns you can use: … | The column name is wrong, or the column is not numbers |
| The data needs at least 2 number columns | Not enough number columns |
| At least 2 rows are needed to draw a line | Too few usable rows |
| All values of the independent variable are the same, so no regression line can be drawn | For example, everyone has the same height |
| Cannot read the spreadsheet. Share it as "Anyone with the link can view" | The sheet is not shared, or the link is wrong |
| The browser blocked the new window, so the scatter plot is shown on this page | [[showPlot]] could not open a window |`,
      tips: 'If nothing seems to happen, say this block to see which step is missing.'
    },
    setMyLine: {
      summary: 'Set a line of your own.',
      detail: 'The line is "dependent variable = slope × independent variable + intercept". It appears in the scatter plot as a green dashed line.',
      tips: 'No training needed, only data. Guess first, then run [[train]] to check your answer.',
      args: {A: 'The slope.', B: 'The intercept.'}
    },
    myLineError: {
      summary: 'The mean error of your own line.', returns: 'A number, up to 2 decimals. "Please set my line first" if there is no line.',
      detail: `Calculated like [[meanError]]: the smaller, the closer the line is to the data. With the sample data (height → run time):

| Slope | Intercept | Mean error |
|---|---|---|
| 0 | 8.13 (the average time) | 0.83 |
| −0.1 | 25 | 0.72 |
| −0.08 | 21 | 0.66 |
| −0.096 | 24 | 0.62 |
| −0.0712 (regression line) | 19.81 | 0.63 |`,
      tips: 'You really can beat the regression line! It makes the total of the **squared** errors smallest, not the mean error. The difference is usually tiny.'
    }
  },

  examples: [
    {
      title: 'Predict running time from height',
      intro: 'Load the sample, train, open the scatter plot, then type a height. The sprite says the predicted 1600 m time.',
      script: [FLAG, LOAD, TRAIN, PLOT, say({use: 'formula'}, 3),
        {t: 'forever', cat: 'control', type: 'c', body: [
          ask('How tall, in cm?'),
          say(joins('Predicted time: ', {use: 'predict', args: {X: ANS}}, ' minutes'), 2)
        ]}
      ],
      explain: 'Type 170 and the sprite says "Predicted time: 7.71 minutes"; type 160 and it says 8.42. Try 300 and think about why the answer makes no sense.'
    },
    {
      title: 'Who was slower than predicted?',
      intro: 'Check every row and say which ones are above the line, meaning the actual time was longer than predicted.',
      script: [FLAG, LOAD, TRAIN, {use: 'showErrorLines', args: {ONOFF: menu('on')}}, PLOT, setVar('row', '1'),
        {t: 'repeat [N]', cat: 'control', type: 'c', args: {N: {use: 'rowCount'}}, body: [
          {t: 'if [C] then', cat: 'control', type: 'c', args: {C: {use: 'rowAbove', args: {N: variable('row')}}}, body: [
            say(joins('Row ', variable('row'), ' was slower by ', {use: 'rowError', args: {N: variable('row')}}, ' minutes'), 2)
          ]},
          {t: 'change [V] by [N]', cat: 'data', args: {V: menu('row'), N: {num: '1'}}}
        ]},
        say(joins('Mean error: ', {use: 'meanError'}, ' minutes'), 2)
      ],
      explain: 'The sprite names rows 1, 4, 6, 8 and 9, with errors of 0.47, 0.88, 0.83, 0.89 and 0.07, then says "Mean error: 0.63 minutes". In the plot, those 5 dots have orange error lines.'
    },
    {
      title: 'Which two numbers are most related?',
      intro: 'Try different variables and compare the correlation.',
      script: [FLAG, LOAD].concat(...[[HEIGHT, RUN, 'Height and run time: '], [HEIGHT, WEIGHT, 'Height and weight: '], [WEIGHT, RUN, 'Weight and run time: ']].map(x => [
        setX(x[0]), setY(x[1]), TRAIN, say(joins(x[2], {use: 'correlation'}, ', ', {use: 'correlationText'}), 3)])),
      explain: 'The results are −0.64 (moderate negative), 0.62 (moderate positive) and −0.2 (weak negative). Ignore the sign when comparing strength: height and run time are the most related. Train again after every change of column. Run this example in the English interface, because the column names are in English.'
    },
    {
      title: 'My line challenge',
      intro: 'Type a slope and an intercept, and see whether your mean error can match the calculated line.',
      script: [FLAG, LOAD, PLOT,
        {t: 'forever', cat: 'control', type: 'c', body: [
          ask('Slope? (such as -0.1)'),
          setVar('slope', ANS),
          ask('Intercept? (such as 25)'),
          {use: 'setMyLine', args: {A: variable('slope'), B: ANS}},
          say(joins('My mean error: ', {use: 'myLineError'}), 3),
          TRAIN,
          say(joins('The computer\'s mean error: ', {use: 'meanError'}), 3)
        ]}
      ],
      explain: 'Type -0.1 and 25: your mean error is 0.72 and the computer\'s is 0.63. After the first guess the regression line appears in the plot, so you can adjust yours. With -0.096 and 24 you get 0.62, slightly better than the computer, because the regression line minimizes the squared errors instead.'
    },
    {
      title: 'Use your own Google Sheet',
      intro: 'Paste the share link of a sheet, choose the columns and train.',
      script: [FLAG, {use: 'setData', args: {DATA: SHEET}}, setX('身高(公分)'), setY('1600公尺跑步時間(分)'), TRAIN,
        say({use: 'getStatus'}, 3), say({use: 'formula'}, 3), PLOT],
      explain: 'The link in the example is the sample data in Chinese, with columns for height (身高) and 1600 m run time (1600公尺跑步時間). For your own sheet, use the column names in its first row and share it so anyone with the link can view.'
    }
  ],

  faq: [
    {q: 'The blocks say "Please train the model first"?', a: 'Loading data does not train the model; add [[train]]. Train again after loading different data.'},
    {q: 'My column is not in the menu?', a: 'The menu lists only number columns. A column does not appear if more than half of its cells are not numbers, such as "150 cm". Put the unit in the column name, like "Height (cm)", and keep only numbers in the cells.'},
    {q: 'What happens to blank or text cells?', a: 'Training skips those rows, and [[getStatus]] says which ones. Asking about such a row returns "Row 2 is not a number and was skipped".'},
    {q: 'Why are some errors negative?', a: 'Error is actual − predicted. If the actual value is smaller, the error is negative and the dot is below the line. The mean error ignores the minus signs.'},
    {q: 'My own calculation is slightly different from the predicted value?', a: 'The slope and intercept in the formula are rounded; the block calculates with the full numbers.'},
    {q: 'What is a good mean error?', a: 'There is no fixed rule; it depends on the size of the dependent variable and what you need it for. Compare it with always guessing the average: in the sample, always guessing 8.13 minutes gives a mean error of 0.83, and the regression line gives 0.63, which is better.'},
    {q: 'How is this different from the decision tree and text classifiers?', a: 'Linear regression predicts a **number** (such as 7.71 minutes). Decision trees and text classifiers predict a **label** (such as happy or sad).'},
    {q: 'I cannot find this plugin in the old version.', a: 'It is only in the new OSEP for now.'}
  ],

  changelog: [
    {date: '2026-12-15', text: 'Plugin created (scatter plot, regression line, prediction, correlation, errors, my line)'},
    {date: '2026-12-17', text: 'Open sample data added; the text of the load blocks now matches the other plugins; the slope shows 4 decimals'},
    {date: '2026-12-17', text: 'Opening another project now resets the data and settings'},
    {date: '2026-12-20', text: 'Documentation page added'}
  ]
});
})();
