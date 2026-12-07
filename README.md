# TestDesk — Product Testing Dashboard

A small browser-based dashboard for keeping track of bug reports and test cases. It is built with **HTML, CSS, and vanilla JavaScript**. No React, no database, no installation needed.

## Run the project

1. Download and unzip the project folder.
2. Double-click `index.html` to open it in your browser.
3. Try the sample bug reports and test cases, then add your own.

## What you can do

- Add a bug with its title, area, priority, status, steps to reproduce, expected result and actual result.
- View, edit, delete, search and filter bug reports.
- Create test cases and mark them Passed, Failed or Not tested.
- See counts and a testing progress chart on the overview screen.
- Download a CSV of bug reports for Excel.
- Keep data in the browser using `localStorage`, including after refresh.
- Use it on a phone or desktop screen.

**Important:** The initial issues and test cases are made-up examples to demonstrate the app. They are **not** bugs actually found in Founda or another company's software.

## Code files

- `index.html` — the page structure, forms and buttons
- `style.css` — the layout and colours
- `script.js` — the JavaScript logic

## JavaScript explained simply

- `issues` and `tests` are arrays that store reports and test cases.
- `renderIssues()` takes the array and displays the bug list on the page.
- `renderTests()` displays test cases and the Pass / Fail / Reset buttons.
- `saveIssue()` reads the form, adds or updates a bug, then updates the page.
- `updateTest()` changes a test result.
- `saveData()` stores both arrays in `localStorage` so they survive a refresh.
- `exportCsv()` turns all bug reports into a CSV file.

## Easy changes you can make yourself

- Rename **TestDesk** in `index.html`.
- Change the main colour `--violet` near the top of `style.css`.
- Add your own sample test scenarios in the `exampleTests` array in `script.js`.
- Adjust the form fields, filters, or default statuses.

## Limitations

This is a simple personal project, not a production tool. Data lives only in the same browser on the same device; it is not shared between users. There is no login, backend, or automatic testing. The initial data consists of demonstration examples. If you clear browser storage, you lose the reports you entered.

## Portfolio / interview note

Be prepared to demonstrate creating a report, editing it, filtering it, marking a test result, refreshing the page, and exporting a CSV. Be accurate about which parts you wrote, modified, and tested, including any AI assistance if asked.
