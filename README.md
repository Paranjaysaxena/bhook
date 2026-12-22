# Bhook

A food and calorie tracker that is roughly right on purpose. Tap a food to log one normal portion, type `2 roti, dal, curd`, or use a photo.

Bhook runs as a Claude artifact (a private web app inside Claude). There is no build step.

| File | What it holds |
| --- | --- |
| `index.html` | Page structure and styles |
| `app.js` | Logging, search, trends, AI lookup, photos, saving |
| `foods.js` | 536 foods as recipes, plus average nutrition per ingredient |
| `config.js` | Countries, nutrient guidelines, default foods by cuisine |

## How the numbers work

- Each food is a recipe for one normal portion. The app adds up its ingredients for 18 nutrients, with a rough allowance for vitamin C and folate lost in cooking.
- Values are typical averages, not lab results.
- Country sets the nutrient guideline, healthy BMI range, units, fast-food serving size and which foods come first.
- Logged entries keep their own copy of the numbers, so later changes don't rewrite history.

## Add a food to the catalogue

Add a line to `FOOD_TEXT` in `foods.js`:

```
Name|1 bowl|ld|toor 30,oil 5,salt 1|other names
```

## Run it locally

```
python3 -m http.server
```

Outside Claude, the log is saved in the browser and the AI and picture features are off.
