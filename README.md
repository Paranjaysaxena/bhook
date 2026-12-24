# Bhook

A food and calorie tracker that is roughly right on purpose. Type `2 roti, dal, curd`, add a photo if you like, and AI splits it into foods.

Your food log lives in **your own Google Sheet**. Every person gets their own copy, built from `sheet-template.json`. No sheet id is in the code.

It runs in two places from the same files, with no build step:

- **Inside Claude**, as an artifact, using your Google Sheets and Google Drive connectors. AI food lookup and photos work here.
- **On a normal website**, where anyone signs in with Google. AI and pictures are off here.

| File | What it holds |
| --- | --- |
| `index.html` | Page structure and styles |
| `app.js` | Logging, search, trends, AI lookup, photos, loading and error screens |
| `store.js` | Reads and writes the Google Sheet |
| `sheet-template.json` | The template each sheet is made from. Rebuild it with `node tools/make-template.js` |
| `site-config.json` | Google sign-in id for the public website |
| `figure.js` | The cartoon person on the home screen |
| `options.js` | What each food assumes, and choices such as sugar, milk, oil or crust |
| `foods.js` | 536 foods as recipes, plus average nutrition per ingredient |
| `config.js` | Countries and nutrient guidelines |

## How the numbers work

- Each food is a recipe for one normal portion. The app adds up its ingredients for 18 nutrients, with a rough allowance for vitamin C and folate lost in cooking.
- Values are typical averages, not lab results.
- Country sets the nutrient guideline, healthy BMI range, units, fast-food serving size and which foods come first.
- Logged entries keep their own copy of the numbers, so later changes don't rewrite history.

## Supplements

Each one is set up once from its label, then ticked off daily. A ticked supplement is a food log row with the type "Supplements", so its nutrients count in the totals. Omega 3 and creatine are kept in the app data, not as nutrient columns. Bhook tracks what you take and flags US adult upper limits. It doesn't suggest doses.

## Add a food to the catalogue

Add a line to `FOOD_TEXT` in `foods.js`:

```
Name|1 bowl|ld|toor 30,oil 5,salt 1|other names
```

You can also add foods in the sheet itself, on the Food catalogue tab.

## The sheet

| Tab | What it holds |
| --- | --- |
| Summary | 7 and 30-day averages against your targets, with charts |
| Daily | Totals per day, worked out from the food log |
| Food log | One row per food eaten. Type is Food or Supplements; older rows may still name a meal |
| Food catalogue | Every food with 18 nutrients, including your own |
| Supplements | What you take, how often, and what one serving holds. Older sheets get this tab when you add your first one |
| Saved meals, Weight, Settings | The rest of your data |

You can add a food log row by hand with just a date, food and quantity. Bhook fills in the rest if the food is in the catalogue. Leave the grey id and app data columns alone.

## Put it on a public website

1. In Google Cloud, create a project and turn on the **Google Sheets API** and **Google Drive API**.
2. Set up the OAuth consent screen with the scope `drive.file`. It only lets Bhook open files it made.
3. Create an **OAuth client id** of type Web application, and add your site's address as an authorised JavaScript origin.
4. Put that id in `site-config.json`. A client id is public by design. Never add a client secret.
5. Host the files, for example with GitHub Pages.

## Run it locally

```
python3 -m http.server
```

Add `http://localhost:8000` as an authorised origin to sign in locally.
