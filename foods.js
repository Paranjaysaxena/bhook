/* Bhook food catalogue.
   Every food is a recipe for ONE normal portion, built from typical ingredients.
   The page adds the ingredients up, so calories, macros, vitamins and minerals always agree.
   Values are rounded averages (raw ingredient, per 100 g), not lab results.

   Food line:  Name | portion | tags | ingredient grams, ... | other names
   Tags: b l s d = breakfast, lunch, snack, dinner   c = counted item (use − and +, no S/M/L)
         r = eaten raw (no vitamin loss from cooking)  f = fast food/soft drink (serving varies by country)
   Ids come from the name, so renaming a food breaks its link to old history. */

const NUTRIENTS = [
  // key, name, unit, kind
  ['kcal','Calories','kcal','energy'],['p','Protein','g','macro'],['c','Carbs','g','macro'],['f','Fat','g','macro'],
  ['fi','Fibre','g','macro'],['su','Sugar','g','limit'],['sat','Saturated fat','g','limit'],['na','Sodium','mg','limit'],
  ['ca','Calcium','mg','mineral'],['fe','Iron','mg','mineral'],['mg','Magnesium','mg','mineral'],['k','Potassium','mg','mineral'],['zn','Zinc','mg','mineral'],
  ['va','Vitamin A','µg','vitamin'],['vc','Vitamin C','mg','vitamin'],['vd','Vitamin D','µg','vitamin'],['b12','Vitamin B12','µg','vitamin'],['b9','Folate (B9)','µg','vitamin']
];

// key: kcal P C F fibre sugar sat Na Ca Fe Mg K Zn A C D B12 B9
const ING_TEXT = `
atta 340 12 71 2 11 .5 .4 3 35 4 125 350 2.7 0 0 0 0 40
maida 360 10.5 76 1 2.7 .3 .2 2 18 1.8 25 110 .8 0 0 0 0 26
besan 380 22 58 6.5 11 10 .7 40 45 4.9 160 850 2.8 2 0 0 0 400
sooji 355 12 72 1 3.9 .3 .2 2 17 1.8 47 186 1 0 0 0 0 70
bajra 360 11 67 5 11 1 1 5 35 7 120 310 2.8 0 0 0 0 40
jowar 340 10 72 2.5 9 1 .5 5 25 4 130 350 1.7 0 0 0 0 30
ragi 330 7.2 71 1.9 11 .5 .5 8 350 4.5 140 420 2.5 0 0 0 0 35
makkiatta 360 8 76 3.6 7.5 .7 .5 5 7 2.5 95 290 1.8 11 0 0 0 25
rice 355 7.5 79 .6 1.5 .1 .2 4 10 .8 28 105 1.2 0 0 0 0 9
brownrice 360 7.5 76 2.7 3.5 .7 .6 5 15 1.5 120 250 2 0 0 0 0 20
poha 355 6.8 78 1.2 2.5 .3 .3 8 15 4 60 140 1.4 0 0 0 0 15
puffrice 385 7 86 .8 1.5 .3 .2 5 10 4 30 110 1.2 0 0 0 0 10
idlirice 350 7.5 78 .6 1.5 .1 .2 4 10 .8 28 105 1.2 0 0 0 0 9
oats 385 13.5 67 7 10 1 1.2 4 53 4.3 140 370 3.4 0 0 0 0 45
quinoa 368 14 64 6 7 2 .7 5 47 4.6 197 563 3.1 1 0 0 0 184
dalia 342 12 76 1.4 12 .4 .2 10 35 2.7 160 400 1.9 0 0 0 0 27
pasta 370 13 75 1.5 3.2 2.7 .3 6 20 1.5 53 220 1.4 0 0 0 0 18
noodles 365 11 74 2 3 1 .4 400 20 1.5 30 130 .8 0 0 0 0 20
instnoodle 460 9.5 62 18.5 3 2 8.5 1100 25 2.5 25 150 .7 0 0 0 0 30
vermicelli 352 11 74 .8 3 .5 .2 5 20 1.8 30 130 .9 0 0 0 0 20
bread 265 8.5 50 3 2.7 5 .7 480 130 2.8 25 115 .8 0 0 0 0 60
brownbread 250 11 44 3.5 6.5 5 .7 450 110 2.6 70 230 1.7 0 0 0 0 50
cornflakes 370 7 84 .6 3 9 .2 600 10 12 25 110 1 500 30 5 2 200
muesli 380 10 68 8 8 18 1.5 80 50 4 100 380 2 0 0 0 0 40
granola 460 10 60 20 7 22 4 90 55 3.5 105 420 2.4 0 0 0 0 40
sabudana 350 .3 87 .1 .9 0 0 5 20 1.6 2 12 .1 0 0 0 0 4
kuttu 343 13 71 3.4 10 0 .7 5 18 2.4 230 460 2.4 0 0 0 0 30
cornstarch 380 .3 91 0 1 0 0 9 2 .5 3 3 .1 0 0 0 0 0
moong 347 24 60 1.2 9 4 .3 15 70 5 150 1100 2.7 5 2 0 0 350
toor 340 22 60 1.6 9 3 .4 15 100 4 130 1200 2.8 2 0 0 0 200
masoor 350 24 60 1.2 10 2 .2 7 45 6.8 60 780 3.6 2 3 0 0 250
chana 365 21 60 5.5 13 6 .6 24 60 5 115 800 3 3 3 0 0 300
kala 360 20 60 5.5 18 6 .6 24 115 5.5 120 850 3.2 5 3 0 0 250
urad 341 25 59 1.6 15 2 .3 25 130 7 250 980 3.3 1 0 0 0 210
rajma 335 23 60 1 20 2 .2 15 110 7 140 1350 2.8 0 3 0 0 330
lobia 336 23.5 60 1.3 11 7 .3 16 90 6.5 180 1110 3.4 3 1.5 0 0 500
peasdry 345 23 60 1.5 20 8 .2 10 50 4.8 65 850 3.2 5 2 0 0 200
soychunk 345 52 33 .8 13 8 .1 15 340 20 290 2300 4.5 0 0 0 0 300
sprouts 45 4.5 8 .3 3 3 .1 6 15 1.3 25 200 .6 2 15 0 0 80
milk 62 3.2 4.8 3.3 0 4.8 1.9 45 118 .05 11 150 .4 35 1 .1 .4 6
tonedmilk 58 3.1 4.7 3 0 4.7 1.8 45 118 .05 11 150 .4 50 1 1 .4 6
skimmilk 35 3.4 5 .1 0 5 .1 45 122 .05 11 156 .4 50 1 1 .5 5
fullmilk 87 3.3 4.9 6 0 4.9 3.7 45 120 .05 11 150 .4 60 1 .1 .4 6
soymilk 45 3.2 3.2 2 .5 2.2 .3 45 100 .5 17 125 .3 0 0 .8 .8 15
almondmilk 18 .5 1 1.2 .3 .5 .1 60 120 .2 6 25 .1 0 0 .8 0 1
oatmilk 48 .9 7 1.6 .7 3.5 .2 42 120 .2 5 60 .1 0 0 .8 .4 4
curd 62 3.4 4.7 3.2 0 4.7 2 46 120 .1 12 155 .5 27 .5 .1 .4 8
greekyog 75 9 4 2.5 0 3.5 1.6 40 110 .1 11 141 .6 20 0 0 .75 7
paneer 290 18.5 3.5 22.5 0 2.5 14 25 480 .3 25 100 2.7 220 0 .2 .8 20
lowpaneer 200 24 5 9 0 4 5.5 40 550 .3 28 120 3 90 0 .1 .9 20
tofu 90 10 2.5 5 1 .6 .8 10 200 1.8 35 130 .9 0 0 0 0 20
cheese 330 20 4 26 0 2 16 1100 650 .4 25 100 2.8 250 0 .5 1.2 18
mozz 290 22 2.5 21.5 0 1 13 600 510 .4 20 80 2.9 180 0 .4 2 8
butter 720 .8 .1 81 0 .1 51 600 24 0 2 24 .1 680 0 1.5 .2 3
ghee 890 0 0 99.5 0 0 60 0 4 0 0 5 0 800 0 1.5 0 0
oil 885 0 0 100 0 0 13 0 0 0 0 0 0 0 0 0 0 0
cream 240 2.5 4 24 0 4 15 40 85 .1 8 115 .3 250 .6 .5 .2 4
khoya 415 18 23 28 0 22 17 170 650 .5 45 550 1.6 220 2 .6 1.5 15
condmilk 325 8 54 8.5 0 54 5.5 125 285 .2 26 370 .9 75 2 .2 .4 11
milkpowder 495 26 38 27 0 38 16.5 370 910 .5 85 1330 3.3 260 8 1 3.2 37
icecream 205 3.5 24 11 .5 21 6.8 80 128 .1 14 200 .7 118 .6 .2 .4 5
egg 143 12.6 .7 9.5 0 .4 3.1 142 56 1.8 12 138 1.3 160 0 2 .9 47
eggwhite 52 11 .7 .2 0 .7 0 166 7 .1 11 163 0 0 0 0 .1 4
chicken 120 22.5 0 2.6 0 0 .6 60 8 .6 27 330 .8 10 0 .1 .3 9
chickenleg 170 18.5 0 10.5 0 0 2.9 85 9 .8 21 220 1.6 25 0 .1 .4 7
mutton 165 20 0 9.5 0 0 4 75 13 2.2 20 320 3.8 0 0 .1 2 10
keema 175 20 0 10.5 0 0 4.3 75 13 2.2 20 320 3.8 0 0 .1 2 10
beef 200 20 0 13 0 0 5.3 66 12 2 20 300 4.5 4 0 .1 2.2 8
pork 200 19.5 0 13.5 0 0 4.7 60 10 .9 21 340 2 4 .5 .8 .7 3
bacon 420 13 1 40 0 1 14 750 6 .5 13 210 1.3 11 0 .4 .6 3
sausage 290 13 4 25 0 1 8.5 800 20 1.2 15 220 1.9 10 0 .5 .9 4
salami 330 21 2 26 0 .5 9.5 1600 10 1.4 20 340 3 0 0 .8 1.8 3
liver 120 17 .7 4.8 0 0 1.6 71 8 9 19 230 2.7 3300 18 0 16.5 588
fish 110 20 0 3 0 0 .8 60 50 .9 30 350 .6 20 0 3 2 12
salmon 200 20.5 0 13 0 0 3 58 10 .4 27 363 .4 58 3.5 11 3.2 26
tuna 116 26 0 .8 0 0 .2 250 10 1.5 27 237 .7 17 0 1.5 2.5 4
prawn 90 19.5 .5 1 0 0 .2 170 60 .6 35 220 1.3 50 0 0 1.2 19
crab 87 18 .1 1.1 0 0 .2 293 89 .7 34 330 3.5 2 3 0 9 44
sardine 140 19.5 0 6.5 0 0 2 90 80 1.8 32 350 1 30 0 5 8 10
onion 40 1.1 9.3 .1 1.7 4.2 0 4 23 .2 10 146 .2 0 7.4 0 0 19
tomato 18 .9 3.9 .2 1.2 2.6 0 5 10 .3 11 237 .2 42 14 0 0 15
puree 38 1.7 9 .2 1.9 4.8 0 28 18 1.8 23 440 .4 25 11 0 0 11
potato 77 2 17.5 .1 2.2 .8 0 6 12 .8 23 421 .3 0 19.7 0 0 15
sweetpot 86 1.6 20 .1 3 4.2 0 55 30 .6 25 337 .3 709 2.4 0 0 11
cauli 25 1.9 5 .3 2 1.9 .1 30 22 .4 15 299 .3 0 48 0 0 57
cabbage 25 1.3 5.8 .1 2.5 3.2 0 18 40 .5 12 170 .2 5 37 0 0 43
spinach 23 2.9 3.6 .4 2.2 .4 .1 79 99 2.7 79 558 .5 469 28 0 0 194
methi 49 4.4 6 .9 3.5 .5 .1 30 300 3 50 400 .5 400 50 0 0 90
sarson 27 2.9 4.7 .4 3.2 1.3 0 20 115 1.6 32 384 .3 151 70 0 0 12
okra 33 1.9 7.5 .2 3.2 1.5 0 7 82 .6 57 299 .6 36 23 0 0 60
brinjal 25 1 5.9 .2 3 3.5 0 2 9 .2 14 229 .2 1 2.2 0 0 22
lauki 15 .6 3.4 .1 .8 1.5 0 2 26 .3 11 150 .5 0 10 0 0 6
karela 17 1 3.7 .2 2.8 1 0 5 19 .4 17 296 .8 24 84 0 0 72
tinda 21 1.4 3.4 .2 1 1.5 0 5 25 .9 14 150 .2 5 18 0 0 15
pumpkin 26 1 6.5 .1 .5 2.8 0 1 21 .8 12 340 .3 426 9 0 0 16
bean 31 1.8 7 .2 2.7 3.3 0 6 37 1 25 211 .2 35 12 0 0 33
peas 81 5.4 14.5 .4 5.7 5.7 .1 5 25 1.5 33 244 1.2 38 40 0 0 65
carrot 41 .9 9.6 .2 2.8 4.7 0 69 33 .3 12 320 .2 835 5.9 0 0 19
beet 43 1.6 9.6 .2 2.8 6.8 0 78 16 .8 23 325 .4 2 4.9 0 0 109
radish 16 .7 3.4 .1 1.6 1.9 0 39 25 .3 10 233 .3 0 14.8 0 0 25
cucumber 15 .7 3.6 .1 .7 1.7 0 2 16 .3 13 147 .2 5 2.8 0 0 7
capsicum 24 .9 5.3 .2 1.8 3 0 3 9 .4 11 190 .2 60 100 0 0 25
mushroom 22 3.1 3.3 .3 1 2 0 5 3 .5 9 318 .5 0 2.1 .2 0 17
corn 88 3.2 19 1.3 2.4 6 .3 15 3 .5 37 270 .5 9 6.8 0 0 42
broccoli 34 2.8 6.6 .4 2.6 1.7 0 33 47 .7 21 316 .4 31 89 0 0 63
lettuce 15 1.4 2.9 .2 1.3 .8 0 28 36 .9 13 194 .2 300 9 0 0 60
arbi 112 1.5 26.5 .2 4.1 .4 0 11 43 .6 33 591 .2 4 4.5 0 0 22
jackfruit 60 2 13 .4 3 3 .1 5 30 .6 27 320 .3 5 12 0 0 20
drumstick 37 2.1 8.5 .2 3.2 1 0 42 30 .4 45 461 .5 4 141 0 0 44
rawbanana 100 1.2 24 .3 3 2 .1 4 8 .5 32 430 .2 20 15 0 0 22
ginger 80 1.8 18 .8 2 1.7 .2 13 16 .6 43 415 .3 0 5 0 0 11
garlic 149 6.4 33 .5 2.1 1 .1 17 181 1.7 25 401 1.2 0 31 0 0 3
coriander 23 2.1 3.7 .5 2.8 .9 0 46 67 1.8 26 521 .5 337 27 0 0 62
spice 320 12 52 13 30 3 1.5 150 700 25 250 1500 4 300 20 0 0 50
coconut 354 3.3 15 33.5 9 6.2 29.7 20 14 2.4 32 356 1.1 0 3.3 0 0 26
cocomilk 200 2 3.5 21 0 2 18.5 15 18 2 40 220 .6 0 1 0 0 14
tamarind 239 2.8 62 .6 5 39 .3 28 74 2.8 92 628 .1 2 3.5 0 0 14
apple 52 .3 13.8 .2 2.4 10.4 0 1 6 .1 5 107 0 3 4.6 0 0 3
banana 89 1.1 22.8 .3 2.6 12.2 .1 1 5 .3 27 358 .2 3 8.7 0 0 20
mango 60 .8 15 .4 1.6 13.7 .1 1 11 .2 10 168 .1 54 36 0 0 43
orange 47 .9 11.8 .1 2.4 9.4 0 0 40 .1 10 181 .1 11 53 0 0 30
papaya 43 .5 10.8 .3 1.7 7.8 .1 8 20 .3 21 182 .1 47 61 0 0 37
guava 68 2.6 14.3 1 5.4 8.9 .3 2 18 .3 22 417 .2 31 228 0 0 49
grapes 69 .7 18 .2 .9 15.5 .1 2 10 .4 7 191 .1 3 3.2 0 0 2
watermelon 30 .6 7.6 .2 .4 6.2 0 1 7 .2 10 112 .1 28 8 0 0 3
muskmelon 34 .8 8.2 .2 .9 7.9 .1 16 9 .2 12 267 .2 169 37 0 0 21
pomegranate 83 1.7 18.7 1.2 4 13.7 .1 3 10 .3 12 236 .4 0 10 0 0 38
pineapple 50 .5 13 .1 1.4 9.9 0 1 13 .3 12 109 .1 3 48 0 0 18
strawberry 32 .7 7.7 .3 2 4.9 0 1 16 .4 13 153 .1 1 59 0 0 24
blueberry 57 .7 14.5 .3 2.4 10 0 1 6 .3 6 77 .2 3 9.7 0 0 6
kiwi 61 1.1 14.7 .5 3 9 0 3 34 .3 17 312 .1 4 93 0 0 25
pear 57 .4 15.2 .1 3.1 9.8 0 1 9 .2 7 116 .1 1 4.3 0 0 7
chikoo 83 .4 20 1.1 5.3 14 .2 12 21 .8 12 193 .1 3 14.7 0 0 14
custardapple 94 2.1 23.6 .3 4.4 15 0 9 24 .6 21 247 .1 0 36 0 0 14
litchi 66 .8 16.5 .4 1.3 15.2 .1 1 5 .3 10 171 .1 0 72 0 0 14
plum 46 .7 11.4 .3 1.4 9.9 0 0 6 .2 7 157 .1 17 9.5 0 0 5
peach 39 .9 9.5 .3 1.5 8.4 0 0 6 .3 9 190 .2 16 6.6 0 0 4
jamun 60 .7 15.5 .2 .6 8 0 14 19 .2 15 79 .1 0 14 0 0 5
avocado 160 2 8.5 14.7 6.7 .7 2.1 7 12 .6 29 485 .6 7 10 0 0 81
lemon 29 1.1 9.3 .3 2.8 2.5 0 2 26 .6 8 138 .1 1 53 0 0 11
amla 48 .8 10.5 .5 4 4 0 1 25 .3 10 198 .1 15 300 0 0 6
dates 282 2.5 75 .4 8 63 0 2 39 1 43 656 .3 0 .4 0 0 19
raisin 299 3.1 79 .5 3.7 59 .1 11 50 1.9 32 749 .2 0 2.3 0 0 5
fig 249 3.3 64 .9 9.8 48 .1 10 162 2 68 680 .6 0 1.2 0 0 9
almond 579 21 21.6 50 12.5 4.4 3.8 1 269 3.7 270 733 3.1 0 0 0 0 44
cashew 553 18 30 44 3.3 5.9 7.8 12 37 6.7 292 660 5.8 0 .5 0 0 25
walnut 654 15 13.7 65 6.7 2.6 6.1 2 98 2.9 158 441 3.1 1 1.3 0 0 98
pista 560 20 27.5 45 10.3 7.7 5.9 1 105 3.9 121 1025 2.2 26 5.6 0 0 51
peanut 567 26 16 49 8.5 4.7 6.3 18 92 4.6 168 705 3.3 0 0 0 0 240
peanutbutter 590 24 22 50 6 9 9 400 45 1.8 160 600 2.6 0 0 0 0 80
makhana 350 9.7 77 .1 14.5 0 0 10 60 1.4 67 500 1 0 0 0 0 30
flax 534 18 29 42 27 1.5 3.7 30 255 5.7 392 813 4.3 0 .6 0 0 87
chia 486 16.5 42 30.7 34 0 3.3 16 631 7.7 335 407 4.6 0 1.6 0 0 49
sesame 573 17.7 23.5 49.7 11.8 .3 7 11 975 14.5 351 468 7.8 0 0 0 0 97
pumpseed 559 30 10.7 49 6 1.4 8.7 7 46 8.8 592 809 7.8 1 1.9 0 0 58
sunseed 584 20.8 20 51.5 8.6 2.6 4.5 9 78 5.3 325 645 5 3 1.4 0 0 227
sugar 400 0 100 0 0 100 0 0 0 0 0 2 0 0 0 0 0 0
jaggery 383 .4 97 .1 0 85 0 30 80 5 80 500 .3 0 0 0 0 0
honey 304 .3 82 0 .2 82 0 4 6 .4 2 52 .2 0 .5 0 0 2
salt 0 0 0 0 0 0 0 38800 24 .3 1 8 .1 0 0 0 0 0
tea 0 0 0 0 0 0 0 100 0 1 80 1300 0 0 0 0 0 150
coffee 200 10 45 .5 0 0 .2 35 140 4.4 320 3500 .4 0 0 0 0 0
cocoa 350 19 58 13 33 2 8 21 128 13.9 499 1524 6.8 0 0 0 0 32
chocolate 535 7.7 59 30 3.4 52 18.5 79 189 2.4 63 372 2.3 59 0 0 .7 12
darkchoc 580 7.8 46 41 11 24 24 20 73 11.9 228 715 3.3 2 0 0 .3 20
malt 380 8 85 2 3 48 1 280 400 18 60 350 5 600 45 6 1 100
jam 250 .4 65 .1 1 48 0 30 20 .5 4 77 .1 0 9 0 0 5
ketchup 105 1.1 26 .1 .3 22 0 900 15 .4 13 280 .2 26 4 0 0 9
mayo 680 1 1 75 0 .6 11.5 630 8 .2 1 20 .2 16 0 .2 .1 5
soysauce 53 8 5 .6 .8 .4 .1 5500 33 1.5 74 435 .9 0 0 0 0 14
chillisauce 95 1.3 21 .6 2 15 .1 1800 20 1 15 300 .2 40 15 0 0 10
pickle 180 2 8 16 4 2 2.2 4500 60 4 30 200 .5 30 5 0 0 10
cola 42 0 10.6 0 0 10.6 0 4 2 0 0 2 0 0 0 0 0 0
beer 43 .5 3.6 0 0 0 0 4 4 0 6 27 0 0 0 0 0 6
wine 84 .1 2.7 0 0 .7 0 5 8 .4 12 115 .1 0 0 0 0 1
spirit 231 0 0 0 0 0 0 1 0 0 0 2 0 0 0 0 0 0
cocowater 19 .7 3.7 .2 1 2.6 .2 60 24 .3 25 250 .1 0 2.4 0 0 3
sugarcane 45 .1 11 0 0 10.5 0 5 15 .5 13 60 .1 0 1 0 0 0
juice 48 .4 11.5 .1 .3 10 0 3 10 .2 10 150 .1 5 20 0 0 15
whey 390 75 9 6 1 5 3 300 500 1.5 90 600 3 0 0 0 1.5 10
massgain 385 18 74 2.5 2 20 1.2 200 250 5 60 400 3 100 10 1 .8 40
chips 540 6.5 53 34 4 1 10 600 25 1.5 60 1200 1 0 18 0 0 40
namkeen 540 14 45 34 7 3 8 850 50 4 90 500 2 5 2 0 0 80
biscuit 480 7 70 19 2 24 9 350 40 2.5 20 120 .6 0 0 0 0 20
creambisc 490 5 70 21 2 38 10 300 25 2.5 20 130 .5 0 0 0 0 15
rusk 410 10 74 8 3 18 3.5 300 30 2.5 25 130 .8 0 0 0 0 20
cake 385 5 54 17 1 33 6 300 60 1.5 12 100 .5 80 0 .4 .3 25
puffpastry 540 7 45 37 1.8 1 17 350 12 2 16 75 .5 100 0 .2 0 20
papad 340 22 58 2.5 15 2 .5 3300 90 7 200 900 3 0 0 0 0 150
sev 560 14 42 38 6 2 9 900 40 3.5 90 500 1.6 0 0 0 0 150
olives 145 1 4 15 3.3 .5 2 1500 52 .5 11 42 0 20 0 0 0 3
tahini 595 17 21 54 9 .5 7.5 100 400 8.9 95 414 4.6 3 0 0 0 98
tortilla 310 8.5 51 8 3.5 3 2.5 700 130 3 24 150 .6 0 0 0 0 80
nori 35 5.8 5 .3 .3 .5 .1 48 70 1.8 2 356 1 260 39 0 0 146
water 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0
`;

const FOOD_TEXT = `
#Rotis and breads
Roti|1 medium|bldc|atta 30|chapati phulka
Roti with ghee|1 medium|bldc|atta 30,ghee 3|ghee chapati
Tawa paratha|1|bldc|atta 45,oil 7,salt .4|plain parantha
Aloo paratha|1|bldc|atta 50,potato 60,oil 9,salt 1,spice 1|potato parantha
Gobi paratha|1|bldc|atta 50,cauli 60,oil 9,salt 1,spice 1|cauliflower parantha
Paneer paratha|1|bldc|atta 50,paneer 40,oil 9,salt 1,spice 1|
Mooli paratha|1|bldc|atta 50,radish 60,oil 9,salt 1,spice 1|radish parantha
Onion paratha|1|bldc|atta 50,onion 45,oil 9,salt 1|pyaz parantha
Methi thepla|1|bsdc|atta 28,methi 10,curd 6,oil 5,salt .4,spice .5|thepla
Lachha paratha|1|ldc|atta 55,ghee 11,salt .5|
Malabar parotta|1|ldc|maida 55,oil 12,salt .6|kerala porotta
Naan|1|ldc|maida 75,curd 12,oil 3,salt .8,sugar 1|plain naan
Butter naan|1|ldc|maida 75,curd 12,butter 9,salt .8,sugar 1|
Garlic naan|1|ldc|maida 75,curd 12,butter 9,garlic 5,salt .8|
Cheese naan|1|ldc|maida 75,curd 12,butter 6,cheese 35,salt .5|
Tandoori roti|1|ldc|atta 48,salt .4|
Butter tandoori roti|1|ldc|atta 48,butter 6,salt .4|
Missi roti|1|ldc|atta 25,besan 22,onion 8,oil 3,salt .6|
Rumali roti|1|ldc|maida 40,atta 12,oil 2,salt .4|
Kulcha|1|ldc|maida 65,curd 10,oil 6,salt .8|
Amritsari kulcha|1 stuffed|ldc|maida 70,potato 55,butter 11,salt 1.3,spice 1|
Puri|1|bldc|atta 18,oil 6,salt .2|poori
Bhatura|1|bldc|maida 50,curd 10,oil 13,salt .6|bhature
Bajra roti|1|ldc|bajra 42|
Jowar roti|1|ldc|jowar 42|bhakri
Makki roti|1|ldc|makkiatta 48,ghee 3|
Ragi roti|1|bldc|ragi 42,oil 2,salt .4|
Multigrain roti|1|bldc|atta 20,ragi 5,besan 5,jowar 5|
White bread|1 slice|bsc|bread 27|toast
Brown bread|1 slice|bsc|brownbread 28|whole wheat toast
Butter toast|1 slice|bsc|bread 27,butter 6|
Pav|1|lsdc|bread 40|dinner roll bun
Pita bread|1|ldc|maida 45,salt .6|
Bagel|1|bc|maida 70,sugar 4,salt 1.1|
Croissant|1|bsc|puffpastry 60,sugar 3|
Tortilla wrap|1|ldc|tortilla 50|
#Rice
Steamed rice|1 bowl|ld|rice 55|white rice chawal
Brown rice|1 bowl|ld|brownrice 55|
Jeera rice|1 bowl|ld|rice 55,oil 5,salt .8,spice .7|
Ghee rice|1 bowl|ld|rice 55,ghee 8,cashew 3,salt .8|
Veg pulao|1 bowl|ld|rice 55,peas 15,carrot 15,bean 10,oil 6,salt 1.2|pulav
Peas pulao|1 bowl|ld|rice 55,peas 30,oil 6,salt 1|matar pulav
Veg biryani|1 plate|ld|rice 75,potato 30,carrot 25,peas 20,bean 15,curd 20,onion 30,oil 13,salt 2,spice 2|
Chicken biryani|1 plate|ld|rice 80,chickenleg 120,curd 25,onion 40,oil 14,salt 2.5,spice 2|
Mutton biryani|1 plate|ld|rice 80,mutton 110,curd 25,onion 40,oil 14,salt 2.5,spice 2|
Egg biryani|1 plate|ld|rice 80,egg 100,curd 20,onion 40,oil 13,salt 2.3,spice 2|
Prawn biryani|1 plate|ld|rice 80,prawn 100,curd 20,onion 40,oil 13,salt 2.3,spice 2|
Paneer biryani|1 plate|ld|rice 75,paneer 60,curd 25,onion 35,oil 12,salt 2,spice 2|
Curd rice|1 bowl|ld|rice 40,curd 120,oil 3,salt 1|thayir sadam
Lemon rice|1 bowl|bld|rice 55,peanut 8,oil 7,lemon 8,salt 1|chitranna
Tamarind rice|1 bowl|bld|rice 55,peanut 8,oil 8,tamarind 8,salt 1.2|puliyogare pulihora
Coconut rice|1 bowl|bld|rice 55,coconut 20,oil 5,salt 1|
Tomato rice|1 bowl|bld|rice 55,tomato 50,onion 20,oil 7,salt 1.1|
Khichdi|1 bowl|ld|rice 35,moong 25,ghee 6,salt 1.2|
Masala khichdi|1 bowl|ld|rice 35,moong 25,potato 25,peas 15,carrot 15,oil 7,salt 1.4,spice 1|veg khichdi
Bisi bele bath|1 bowl|bld|rice 40,toor 20,carrot 20,bean 15,ghee 9,tamarind 4,salt 1.6,spice 2|
Tehri|1 plate|ld|rice 65,potato 50,peas 25,oil 10,salt 1.5,spice 1|
Quinoa|1 bowl|ld|quinoa 50,salt .5|
#Dals and beans
Dal|1 bowl|ld|toor 30,oil 5,onion 15,tomato 15,salt 1.2,spice .7|dal tadka yellow dal daal
Dal fry|1 bowl|ld|toor 30,oil 8,onion 25,tomato 25,salt 1.3,spice 1|
Moong dal|1 bowl|ld|moong 30,oil 5,tomato 15,salt 1.2,spice .7|
Masoor dal|1 bowl|ld|masoor 30,oil 5,onion 15,tomato 15,salt 1.2,spice .7|
Chana dal|1 bowl|ld|chana 32,oil 6,onion 20,tomato 20,salt 1.2,spice 1|
Urad dal|1 bowl|ld|urad 32,oil 6,onion 15,salt 1.2,spice .7|
Dal makhani|1 bowl|ld|urad 28,rajma 7,butter 11,cream 14,puree 25,salt 1.5,spice 1|
Panchmel dal|1 bowl|ld|toor 8,moong 8,chana 7,urad 7,ghee 6,tomato 15,salt 1.2|
Dal palak|1 bowl|ld|toor 28,spinach 50,oil 6,salt 1.2,spice .7|spinach dal
Rajma|1 bowl|ld|rajma 38,onion 30,tomato 40,oil 8,salt 1.5,spice 1.5|kidney bean curry
Chole|1 bowl|bld|chana 42,onion 30,tomato 40,oil 9,salt 1.5,spice 2|chana masala chickpea curry
Kala chana curry|1 bowl|bld|kala 38,onion 25,tomato 30,oil 7,salt 1.4,spice 1.5|black chana
Lobia|1 bowl|ld|lobia 35,onion 25,tomato 30,oil 7,salt 1.3,spice 1|black eyed beans
Matar chole|1 bowl|bsld|peasdry 40,onion 25,tomato 25,oil 7,salt 1.4,spice 1.5|ragda white peas
Sambar|1 bowl|bld|toor 18,carrot 15,drumstick 15,pumpkin 15,onion 10,tomato 15,tamarind 3,oil 4,salt 1.4,spice 1|sambhar
Rasam|1 bowl|ld|toor 5,tomato 40,tamarind 3,oil 2,salt 1.3,spice 1|
Kadhi pakora|1 bowl|ld|curd 100,besan 24,oil 10,onion 12,salt 1.4,spice .7|kadhi pakoda
Plain kadhi|1 bowl|ld|curd 100,besan 10,oil 4,salt 1.2,spice .5|gujarati kadhi
Usal|1 bowl|bld|sprouts 100,onion 20,coconut 5,oil 7,salt 1.2,spice 1|matki
Soya chunks curry|1 bowl|ld|soychunk 28,onion 30,tomato 40,oil 9,salt 1.4,spice 1.5|soya badi nutrela
Baked beans|1 bowl|bd|rajma 38,puree 30,sugar 6,salt 1.2|
Hummus|3 tbsp|sldr|chana 14,tahini 9,oil 4,lemon 4,salt .5|
#Vegetable dishes
Mixed veg|1 bowl|ld|potato 30,carrot 30,bean 25,peas 20,cauli 25,oil 8,salt 1.2,spice 1|sabzi sabji
Aloo gobi|1 bowl|ld|potato 60,cauli 80,oil 9,onion 15,salt 1.2,spice 1|
Aloo matar|1 bowl|ld|potato 70,peas 35,tomato 30,oil 8,salt 1.3,spice 1|
Jeera aloo|1 bowl|ld|potato 130,oil 9,salt 1.2,spice 1|aloo sabzi dry
Aloo curry|1 bowl|bld|potato 110,tomato 35,oil 8,salt 1.4,spice 1|aloo rasedar
Dum aloo|1 bowl|ld|potato 110,curd 25,tomato 30,oil 13,salt 1.4,spice 1.5|
Bhindi|1 bowl|ld|okra 120,onion 25,oil 10,salt 1.1,spice 1|okra ladyfinger
Baingan bharta|1 bowl|ld|brinjal 150,onion 25,tomato 30,oil 9,salt 1.2,spice 1|eggplant
Aloo baingan|1 bowl|ld|brinjal 80,potato 50,tomato 25,oil 9,salt 1.2,spice 1|
Bharwa baingan|1 bowl|ld|brinjal 120,peanut 10,coconut 5,oil 11,salt 1.2,spice 1.5|
Lauki|1 bowl|ld|lauki 180,tomato 20,oil 6,salt 1.1,spice .8|bottle gourd ghiya doodhi
Lauki kofta|1 bowl|ld|lauki 110,besan 18,tomato 40,onion 25,oil 15,salt 1.4,spice 1|
Tori|1 bowl|ld|lauki 170,onion 20,oil 6,salt 1.1,spice .8|ridge gourd turai
Tinda|1 bowl|ld|tinda 150,tomato 25,oil 7,salt 1.1,spice 1|
Karela|1 bowl|ld|karela 110,onion 30,oil 10,salt 1.1,spice 1|bitter gourd
Kaddu|1 bowl|ld|pumpkin 160,oil 6,sugar 3,salt 1.1,spice .8|pumpkin sabzi
Cabbage sabzi|1 bowl|ld|cabbage 130,peas 15,oil 7,salt 1.1,spice .8|patta gobhi
Cabbage thoran|1 bowl|ld|cabbage 120,coconut 15,oil 5,salt 1|poriyal
Beans sabzi|1 bowl|ld|bean 120,potato 25,oil 7,salt 1.1,spice .8|french beans
Beans poriyal|1 bowl|ld|bean 120,coconut 12,oil 5,salt 1|
Gajar matar|1 bowl|ld|carrot 90,peas 35,oil 7,salt 1.1,spice .8|carrot peas
Beetroot sabzi|1 bowl|ld|beet 120,coconut 8,oil 6,salt 1|
Capsicum besan|1 bowl|ld|capsicum 100,besan 15,oil 8,salt 1.1,spice 1|shimla mirch
Aloo shimla mirch|1 bowl|ld|capsicum 70,potato 60,oil 8,salt 1.1,spice 1|
Palak sabzi|1 bowl|ld|spinach 170,onion 20,garlic 3,oil 7,salt 1|saag
Aloo palak|1 bowl|ld|spinach 120,potato 60,oil 8,salt 1.2,spice .8|
Aloo methi|1 bowl|ld|methi 60,potato 80,oil 9,salt 1.1,spice .8|
Sarson ka saag|1 bowl|ld|sarson 140,spinach 50,makkiatta 5,ghee 9,salt 1.3|
Arbi|1 bowl|ld|arbi 110,oil 9,salt 1.1,spice 1|colocasia taro
Kathal|1 bowl|ld|jackfruit 130,onion 30,oil 11,salt 1.3,spice 1.5|jackfruit sabzi
Kacche kele ki sabzi|1 bowl|ld|rawbanana 110,oil 8,salt 1.1,spice 1|raw banana
Mushroom masala|1 bowl|ld|mushroom 110,onion 30,tomato 40,oil 9,salt 1.3,spice 1|
Matar mushroom|1 bowl|ld|mushroom 80,peas 35,tomato 40,oil 9,salt 1.3,spice 1|
Veg korma|1 bowl|ld|potato 30,carrot 30,peas 20,bean 20,coconut 12,cashew 6,oil 8,salt 1.3,spice 1|kurma
Veg kolhapuri|1 bowl|ld|carrot 30,bean 25,peas 20,cauli 30,coconut 8,oil 12,salt 1.4,spice 2|
Malai kofta|1 bowl|ld|paneer 35,potato 40,cream 18,cashew 8,puree 30,oil 13,salt 1.5|
Navratan korma|1 bowl|ld|paneer 20,potato 25,carrot 20,peas 20,cream 18,cashew 9,oil 9,sugar 2,salt 1.3|
Avial|1 bowl|ld|rawbanana 25,carrot 25,bean 25,drumstick 20,coconut 18,curd 20,oil 4,salt 1.1|
Undhiyu|1 bowl|ld|potato 35,sweetpot 35,brinjal 30,bean 40,peanut 6,oil 15,salt 1.4,spice 1|
Mirchi ka salan|1 bowl|ld|capsicum 60,peanut 14,sesame 5,oil 13,salt 1.3,spice 2|chilli curry
Stir fried vegetables|1 bowl|ld|broccoli 50,carrot 30,capsicum 30,bean 25,oil 7,soysauce 6|sauteed veggies
Steamed vegetables|1 bowl|ld|broccoli 60,carrot 40,bean 40,salt .5|boiled veggies
#Paneer and tofu
Paneer butter masala|1 bowl|ld|paneer 75,puree 50,butter 10,cream 15,cashew 6,onion 20,salt 1.5,sugar 2,spice 1|paneer makhani
Shahi paneer|1 bowl|ld|paneer 75,puree 35,cream 18,cashew 10,oil 9,onion 25,salt 1.4,spice 1|
Palak paneer|1 bowl|ld|paneer 65,spinach 130,oil 8,onion 20,salt 1.3,spice 1|
Matar paneer|1 bowl|ld|paneer 60,peas 45,puree 35,oil 9,onion 20,salt 1.4,spice 1|mutter paneer
Kadai paneer|1 bowl|ld|paneer 75,capsicum 40,tomato 45,onion 30,oil 11,salt 1.4,spice 1.5|karahi
Paneer bhurji|1 bowl|bld|paneer 80,onion 30,tomato 30,oil 8,salt 1.2,spice 1|
Paneer tikka|6 pieces|lsd|paneer 110,curd 25,capsicum 30,onion 20,oil 6,salt 1.4,spice 1.5|
Paneer lababdar|1 bowl|ld|paneer 75,puree 45,cream 14,cashew 7,oil 10,onion 25,salt 1.4,spice 1|
Paneer do pyaza|1 bowl|ld|paneer 75,onion 70,tomato 30,oil 11,salt 1.4,spice 1|
Chilli paneer|1 plate|lsd|paneer 90,cornstarch 10,capsicum 35,onion 30,oil 14,soysauce 8,chillisauce 12|
Paneer pakora|3 pieces|s|paneer 60,besan 25,oil 13,salt 1|
Paneer raw|100 g|blsdr|paneer 100|plain paneer cottage cheese
Low fat paneer|100 g|blsdr|lowpaneer 100|
Tofu|100 g|blsd|tofu 100|soya paneer
Tofu stir fry|1 bowl|ld|tofu 120,capsicum 30,broccoli 30,oil 8,soysauce 8|
#Chicken, meat
Chicken curry|1 bowl|ld|chickenleg 130,onion 45,tomato 40,oil 11,salt 1.6,spice 1.5|murgh
Butter chicken|1 bowl|ld|chickenleg 120,puree 50,butter 13,cream 20,cashew 6,salt 1.6,sugar 2,spice 1|murgh makhani
Chicken tikka masala|1 bowl|ld|chicken 120,puree 45,cream 18,curd 15,oil 11,onion 25,salt 1.6,spice 1.5|
Kadai chicken|1 bowl|ld|chickenleg 130,capsicum 30,tomato 45,onion 30,oil 12,salt 1.6,spice 1.5|
Chicken korma|1 bowl|ld|chickenleg 125,curd 35,cashew 9,onion 40,oil 14,salt 1.6,spice 1.5|
Chettinad chicken|1 bowl|ld|chickenleg 130,coconut 12,onion 40,tomato 30,oil 11,salt 1.6,spice 2|
Palak chicken|1 bowl|ld|chicken 120,spinach 100,onion 25,oil 10,salt 1.5,spice 1|saag chicken
Tandoori chicken|2 pieces|lsd|chickenleg 200,curd 30,oil 5,salt 2,spice 2|
Chicken tikka|6 pieces|lsd|chicken 150,curd 25,oil 6,salt 1.6,spice 1.5|
Malai tikka|6 pieces|lsd|chicken 150,cream 20,cheese 8,cashew 5,oil 5,salt 1.5|reshmi
Chicken breast grilled|1 piece, 150 g raw|ld|chicken 150,oil 4,salt 1,spice .5|grilled chicken
Boiled chicken|100 g cooked|ld|chicken 135,salt .4|
Chicken fry|1 plate|ld|chickenleg 150,oil 14,cornstarch 6,salt 1.6,spice 1.5|
Chicken 65|1 plate|sd|chicken 130,cornstarch 12,maida 8,curd 12,oil 16,salt 1.7,spice 1.5|
Chilli chicken|1 plate|ld|chicken 130,cornstarch 12,egg 10,capsicum 30,onion 30,oil 15,soysauce 9,chillisauce 12|
Chicken lollipop|4 pieces|sd|chickenleg 140,cornstarch 14,egg 10,oil 17,soysauce 6,chillisauce 8|
Chicken keema|1 bowl|ld|chicken 130,peas 20,onion 35,tomato 30,oil 10,salt 1.5,spice 1|
Chicken seekh kebab|2|sdc|chicken 60,onion 8,oil 3,salt .7,spice .5|
Mutton curry|1 bowl|ld|mutton 130,onion 45,tomato 35,oil 13,salt 1.6,spice 1.5|goat lamb
Rogan josh|1 bowl|ld|mutton 130,curd 30,onion 30,oil 14,salt 1.6,spice 2|
Mutton keema|1 bowl|ld|keema 120,peas 20,onion 35,tomato 30,oil 10,salt 1.5,spice 1|kheema
Mutton korma|1 bowl|ld|mutton 125,curd 35,cashew 8,onion 40,oil 14,salt 1.6,spice 1.5|
Mutton seekh kebab|1|sdc|keema 60,onion 8,oil 2,salt .7,spice .5|
Nihari|1 bowl|bld|mutton 130,atta 8,onion 25,ghee 14,salt 1.7,spice 2|
Haleem|1 bowl|ld|mutton 80,dalia 20,masoor 10,chana 8,ghee 14,onion 20,salt 1.6,spice 1.5|
Beef curry|1 bowl|ld|beef 130,onion 45,coconut 5,oil 9,salt 1.6,spice 1.5|
Steak|1, 200 g raw|ld|beef 200,oil 5,salt 1.5|
Pork curry|1 bowl|ld|pork 130,onion 40,tomato 25,oil 9,salt 1.6,spice 1.5|vindaloo
Pork chop|1|ld|pork 160,oil 5,salt 1.2|
Bacon|2 slices|bc|bacon 32|
Sausage|1|bdc|sausage 60|
Chicken salami|2 slices|bsc|salami 30|
Liver fry|1 bowl|ld|liver 100,onion 30,oil 9,salt 1.2,spice 1|kaleji
#Fish and seafood
Fish curry|1 bowl|ld|fish 120,onion 30,tomato 30,tamarind 3,oil 10,salt 1.5,spice 1.5|macher jhol
Goan fish curry|1 bowl|ld|fish 120,coconut 25,tamarind 4,oil 6,salt 1.5,spice 1.5|coconut fish curry
Fish fry|1 piece|ld|fish 100,sooji 6,oil 9,salt 1,spice 1|tawa fish
Fish tikka|6 pieces|lsd|fish 150,curd 20,oil 6,salt 1.5,spice 1.5|
Amritsari fish|1 plate|sd|fish 130,besan 22,oil 16,salt 1.5,spice 1.5|fish pakora
Grilled fish|1 piece|ld|fish 150,oil 5,lemon 5,salt 1|
Grilled salmon|1 piece|ld|salmon 130,oil 4,salt 1|
Tuna canned|1 small can|lsr|tuna 100|
Prawn curry|1 bowl|ld|prawn 120,coconut 18,onion 30,tomato 25,oil 8,salt 1.3,spice 1.5|shrimp jhinga
Prawn fry|1 plate|ld|prawn 120,cornstarch 6,oil 12,salt 1.2,spice 1|
Garlic butter prawns|1 plate|ld|prawn 130,butter 13,garlic 6,salt .7|
Crab curry|1 bowl|ld|crab 110,coconut 18,onion 30,oil 8,salt 1.2,spice 1.5|
Sardine fry|3|ld|sardine 100,oil 9,salt 1,spice 1|mathi
Fish and chips|1 plate|ldf|fish 140,maida 35,potato 200,oil 35,salt 2|
#Eggs
Boiled egg|1|bsdc|egg 50|anda
Egg white|1|bsdc|eggwhite 33|
Fried egg|1|bdc|egg 50,oil 5,salt .3|half fry sunny side
Omelette|2 eggs|bd|egg 100,onion 20,tomato 10,oil 7,salt .7|masala omelette
Cheese omelette|2 eggs|bd|egg 100,cheese 20,oil 7,salt .4|
Scrambled eggs|2 eggs|bd|egg 100,milk 15,butter 7,salt .5|
Egg bhurji|2 eggs|bld|egg 100,onion 35,tomato 25,oil 9,salt .9,spice .7|anda bhurji
Egg curry|2 eggs|ld|egg 100,onion 40,tomato 40,oil 10,salt 1.4,spice 1.5|anda curry
Poached egg|1|bc|egg 50|
Bread omelette|1 plate|bs|egg 100,bread 54,onion 15,oil 9,salt .7|
#South Indian
Idli|1|bdc|idlirice 17,urad 6,salt .3|idly
Rava idli|1|bdc|sooji 28,curd 20,oil 3,salt .5|
Plain dosa|1|bdc|idlirice 38,urad 10,oil 5,salt .7|sada dosa
Masala dosa|1|bdc|idlirice 42,urad 11,potato 80,onion 15,oil 12,salt 1.4,spice .5|
Mysore masala dosa|1|bdc|idlirice 42,urad 11,potato 80,onion 15,oil 13,butter 5,salt 1.5,spice 1|
Rava dosa|1|bdc|sooji 25,rice 20,maida 8,onion 10,oil 9,salt .8|
Onion dosa|1|bdc|idlirice 38,urad 10,onion 40,oil 8,salt .8|
Set dosa|2|bd|idlirice 50,urad 12,poha 8,oil 6,salt .9|
Pesarattu|1|bdc|moong 40,rice 6,oil 6,salt .7|moong dosa
Uttapam|1|bdc|idlirice 45,urad 12,onion 25,tomato 15,oil 7,salt 1|uthappam
Appam|1|bdc|rice 28,coconut 7,sugar 1,salt .2|
Medu vada|1|bsc|urad 20,oil 8,salt .4|vada
Dal vada|1|bsc|chana 20,onion 7,oil 6,salt .4|masala vada
Sambar vada|2|bs|urad 40,toor 12,carrot 15,oil 18,salt 1.8|
Dahi vada|2|sl|urad 36,curd 100,oil 12,sugar 6,salt 1.2|dahi bhalla
Upma|1 bowl|bd|sooji 48,onion 20,carrot 10,peas 10,oil 9,salt 1.2|
Pongal|1 bowl|b|rice 35,moong 18,ghee 11,cashew 4,salt 1.2|ven pongal
Idiyappam|2|bd|rice 50,salt .4|string hoppers
Puttu|1 piece|b|rice 55,coconut 15,salt .4|
Coconut chutney|2 tbsp|bdr|coconut 18,chana 4,oil 1.5,salt .4|
Tomato chutney|2 tbsp|bd|tomato 35,onion 12,oil 3,salt .5|
Podi with oil|1 tbsp|bdr|urad 5,sesame 2,oil 5,salt .5|gunpowder
#Breakfast
Poha|1 plate|bs|poha 50,onion 25,potato 20,peanut 7,oil 8,salt 1.1|pohe aval
Oats with milk|1 bowl|b|oats 40,tonedmilk 200,sugar 5|oatmeal porridge
Masala oats|1 bowl|bd|oats 40,carrot 15,peas 15,onion 10,oil 4,salt 1.2,spice .7|
Overnight oats|1 jar|b|oats 40,tonedmilk 120,curd 50,chia 6,banana 50,honey 7|
Dalia|1 bowl|bd|dalia 45,carrot 15,peas 15,oil 5,salt 1|broken wheat daliya
Sweet dalia|1 bowl|b|dalia 35,tonedmilk 180,sugar 10|
Cornflakes with milk|1 bowl|b|cornflakes 30,tonedmilk 180,sugar 4|cereal
Muesli with milk|1 bowl|b|muesli 45,tonedmilk 180|
Granola with yogurt|1 bowl|b|granola 40,curd 120,strawberry 30|
Besan chilla|1|bsdc|besan 32,onion 12,tomato 8,oil 5,salt .7,spice .5|cheela pudla
Moong chilla|1|bsdc|moong 30,onion 10,oil 5,salt .7|cheela
Suji chilla|1|bdc|sooji 32,curd 15,onion 10,oil 5,salt .7|
Sabudana khichdi|1 plate|bs|sabudana 60,potato 30,peanut 16,oil 9,salt 1.1|
Chole bhature|1 plate|bl|maida 100,curd 20,chana 45,onion 35,tomato 40,oil 34,salt 3,spice 2|
Poori sabzi|1 plate|b|atta 72,potato 120,tomato 30,oil 30,salt 2.2,spice 1|puri bhaji
Aloo puri|1 plate|b|atta 72,potato 120,oil 30,salt 2.2,spice 1|
Kachori sabzi|1 plate|b|maida 60,moong 15,potato 90,oil 27,salt 2.3,spice 1.5|
Misal pav|1 plate|bs|sprouts 100,sev 22,bread 80,onion 25,oil 12,salt 1.5,spice 2|
Thalipeeth|1|bdc|jowar 20,besan 12,atta 12,onion 15,oil 7,salt .8|
Handvo|1 piece|bs|rice 20,chana 14,lauki 25,curd 12,oil 7,sesame 2,salt .8|
Pancakes|2|b|maida 50,milk 60,egg 25,butter 8,sugar 6,honey 20,salt .5|
French toast|2 slices|b|bread 54,egg 50,milk 40,butter 8,sugar 6|
Waffle|1|bs|maida 45,milk 50,egg 25,butter 14,sugar 14|
Peanut butter toast|1 slice|bsc|brownbread 28,peanutbutter 16|
Avocado toast|1 slice|bc|brownbread 32,avocado 50,oil 2,salt .4|
Jam toast|1 slice|bsc|bread 27,jam 14,butter 4|
Smoothie bowl|1 bowl|br|banana 100,strawberry 50,curd 120,granola 20,chia 5|
#Dairy
Curd|1 bowl|blsdr|curd 150|dahi yogurt yoghurt
Greek yogurt|1 cup|blsdr|greekyog 150|hung curd
Raita|1 bowl|ldr|curd 110,cucumber 25,onion 8,salt .7|cucumber raita
Boondi raita|1 bowl|ldr|curd 110,besan 7,oil 4,salt .8|
Milk|1 glass|bsdr|tonedmilk 240|doodh toned milk
Full cream milk|1 glass|bsdr|milk 210,cream 20|
Skimmed milk|1 glass|bsdr|skimmilk 240|
Cheese slice|1|bsrc|cheese 20|
Mozzarella|30 g|sr|mozz 30|
Butter|1 tsp|bldrc|butter 5|makhan
Flavoured yogurt|1 cup|sr|curd 85,sugar 12|
Haldi milk|1 glass|sd|tonedmilk 220,sugar 5,spice 2|turmeric golden milk
#Fruit
Apple|1 medium|bsrc|apple 170|seb
Banana|1 medium|bsrc|banana 105|kela
Mango|1 medium|bsrc|mango 200|aam
Orange|1 medium|bsrc|orange 130|santra mosambi
Papaya|1 bowl|bsr|papaya 150|papita
Guava|1|bsrc|guava 110|amrood
Grapes|1 bowl|sr|grapes 120|angoor
Watermelon|1 bowl|bsr|watermelon 220|tarbooz
Muskmelon|1 bowl|bsr|muskmelon 180|kharbuja cantaloupe
Pomegranate|1 bowl|bsr|pomegranate 110|anar
Pineapple|1 bowl|bsr|pineapple 150|ananas
Strawberries|1 bowl|bsr|strawberry 140|
Blueberries|1 small bowl|bsr|blueberry 75|
Kiwi|1|bsrc|kiwi 75|
Pear|1|bsrc|pear 165|nashpati
Chikoo|1|bsrc|chikoo 90|sapota
Custard apple|1|srcb|custardapple 110|sitaphal
Litchi|8 pieces|sr|litchi 85|lychee
Plum|1|src|plum 65|aloo bukhara
Peach|1|src|peach 140|aadu
Jamun|1 bowl|sr|jamun 90|
Avocado|half|bsrc|avocado 75|
Amla|1|bsrc|amla 40|gooseberry
Fruit bowl|1 bowl|bsr|apple 45,banana 40,papaya 50,pomegranate 20,grapes 20|fruit salad mixed fruit
Fruit chaat|1 bowl|sr|apple 45,banana 45,papaya 50,guava 25,lemon 4,salt .7,sugar 2|
Dates|2|bsrc|dates 18|khajur
#Salads and raw veg
Green salad|1 plate|ldr|cucumber 60,tomato 50,onion 25,carrot 25,lemon 4,salt .3|kachumber
Cucumber|1|lsdrc|cucumber 180|kheera
Carrot|1|lsdrc|carrot 70|gajar
Tomato|1|ldrc|tomato 90|
Sprouts salad|1 bowl|bsr|sprouts 100,onion 15,tomato 25,cucumber 25,lemon 5,salt .5|moong sprouts
Chana salad|1 bowl|lsr|kala 32,onion 20,tomato 30,cucumber 30,lemon 5,salt .7|chickpea salad
Chicken salad|1 bowl|ldr|chicken 100,lettuce 50,cucumber 40,tomato 40,oil 9,salt .8|
Paneer salad|1 bowl|ldr|paneer 60,lettuce 40,cucumber 50,tomato 40,oil 5,salt .7|
Caesar salad|1 bowl|ldr|lettuce 100,mayo 24,cheese 10,bread 15|
Greek salad|1 bowl|ldr|cucumber 70,tomato 70,onion 15,olives 25,paneer 35,oil 9,salt .5|
Coleslaw|small bowl|ldr|cabbage 70,carrot 20,mayo 18,sugar 3|
Boiled corn|1 cup|s|corn 120,butter 4,salt .5|sweet corn bhutta makai
Boiled sweet potato|1 medium|bs|sweetpot 140|shakarkandi
Boiled potato|1 medium|ls|potato 130|
#Snacks and chaat
Samosa|1|sc|maida 28,potato 45,peas 7,oil 14,salt .8,spice 1|
Kachori|1|bsc|maida 28,moong 10,oil 13,salt .7,spice 1|
Pakora|5 pieces|s|besan 32,onion 35,potato 20,oil 15,salt 1.1|pakoda bhajiya bhaji
Bread pakora|1|bsc|bread 40,besan 18,potato 35,oil 13,salt .9|
Vada pav|1|bsc|bread 45,potato 55,besan 13,oil 12,peanut 3,salt 1.1,spice 1|
Pav bhaji|1 plate|sd|bread 80,potato 90,peas 20,tomato 60,cauli 25,butter 20,salt 1.6,spice 1.5|
Dabeli|1|sc|bread 45,potato 45,peanut 7,sev 6,pomegranate 5,butter 6,sugar 4,salt .7|
Pani puri|6 pieces|s|sooji 28,potato 45,peasdry 8,oil 8,tamarind 5,sugar 4,salt 1.6|golgappa golgappe puchka
Sev puri|6 pieces|s|maida 28,potato 40,onion 15,sev 14,oil 7,tamarind 4,sugar 4,salt .7|
Bhel puri|1 plate|s|puffrice 30,sev 14,potato 25,onion 20,tomato 20,tamarind 5,sugar 5,peanut 4,salt .8|
Dahi puri|6 pieces|s|sooji 28,potato 40,curd 70,sev 10,oil 7,sugar 7,tamarind 4,salt .8|
Papdi chaat|1 plate|s|maida 32,potato 40,curd 80,oil 9,sugar 9,tamarind 5,sev 5,salt 1|
Aloo tikki|1|sc|potato 80,cornstarch 6,oil 9,salt .7,spice .7|
Aloo tikki chaat|1 plate|s|potato 140,peasdry 15,curd 60,oil 16,sugar 7,tamarind 5,salt 1.5,spice 1|
Dhokla|3 pieces|bs|besan 38,curd 15,oil 5,sugar 5,salt 1.2|khaman
Khandvi|6 pieces|bs|besan 22,curd 50,coconut 4,oil 5,salt .7|
Khakhra|1|bsc|atta 17,oil 2.5,salt .3|
Fafda|5 pieces|bs|besan 38,oil 15,salt 1|
Mathri|2|sc|maida 22,oil 9,salt .4|
Chakli|2|sc|rice 14,besan 7,oil 8,salt .4|murukku
Namkeen|1 handful|s|namkeen 30|bhujia mixture chivda
Sev|1 handful|s|sev 25|
Roasted chana|1 handful|s|chana 30,salt .3|
Roasted makhana|1 bowl|s|makhana 22,ghee 4,salt .3|fox nuts
Murmura|1 bowl|s|puffrice 22,peanut 6,oil 4,salt .5|puffed rice
Popcorn|1 bowl|s|makkiatta 25,oil 7,salt .7|
Papad roasted|1|ldc|papad 11|
Papad fried|1|ldc|papad 11,oil 5|
Spring roll|2|s|maida 32,cabbage 35,carrot 20,oil 14,salt .8|
Cutlet|1|sc|potato 50,carrot 10,peas 10,bread 8,oil 8,salt .7|veg cutlet
Hara bhara kebab|3|s|potato 55,spinach 30,peas 25,cornstarch 6,oil 9,salt .9|
Egg puff|1|sc|puffpastry 55,egg 25,onion 12|
Veg puff|1|sc|puffpastry 55,potato 30,peas 5|patties
Chicken puff|1|sc|puffpastry 55,chicken 25,onion 10|
Rusk|2|bsc|rusk 26|toast biscuit
#Sandwiches, burgers, fast food
Veg sandwich|1|bs|bread 58,cucumber 20,tomato 20,butter 9,potato 20,salt .4|
Grilled cheese sandwich|1|bs|bread 58,cheese 32,butter 9|cheese toast
Paneer sandwich|1|bs|bread 58,paneer 45,capsicum 15,butter 7,salt .5|
Chicken sandwich|1|bsl|bread 58,chicken 55,mayo 13,lettuce 10|
Egg sandwich|1|bs|bread 58,egg 50,mayo 9|
Club sandwich|1|lsd|bread 85,chicken 50,egg 40,cheese 18,mayo 16,lettuce 15,tomato 20|
Veg burger|1|lsdf|bread 58,potato 60,peas 10,mayo 13,oil 9,lettuce 10,ketchup 8|aloo tikki burger mcaloo
Chicken burger|1|lsdf|bread 58,chicken 75,maida 10,mayo 15,oil 11,lettuce 10|zinger mcchicken
Beef burger|1|ldf|bread 60,beef 100,cheese 18,ketchup 10,mayo 8,lettuce 10|hamburger cheeseburger
French fries|1 medium|sf|potato 180,oil 15,salt .7|chips finger
Margherita pizza|2 slices|lsdf|maida 70,mozz 55,puree 30,oil 7,salt 1|cheese pizza
Veg pizza|2 slices|lsdf|maida 70,mozz 50,puree 30,capsicum 20,onion 15,corn 10,oil 7,salt 1|
Chicken pizza|2 slices|lsdf|maida 70,mozz 50,puree 30,chicken 40,oil 8,salt 1.1|
Pepperoni pizza|2 slices|lsdf|maida 70,mozz 52,puree 30,salami 25,oil 7,salt .7|
Garlic bread|2 pieces|sdf|bread 50,butter 14,garlic 3,mozz 12|
Fried chicken|2 pieces|ldf|chickenleg 190,maida 32,oil 20,salt 2.2|kfc
Chicken nuggets|6|sf|chicken 60,maida 18,oil 12,salt .9|
Hot dog|1|lsf|bread 45,sausage 55,ketchup 10|
Paneer roll|1|lsd|maida 55,paneer 65,onion 25,capsicum 15,oil 14,chillisauce 8,salt .9|kathi frankie
Chicken roll|1|lsd|maida 55,chicken 80,onion 25,oil 14,mayo 6,chillisauce 8,salt .9|kathi frankie
Egg roll|1|lsd|maida 55,egg 50,onion 25,oil 13,chillisauce 8,salt .8|
Shawarma|1|lsd|maida 50,chicken 85,mayo 24,cabbage 20,oil 5,salt 1.2|
Falafel wrap|1|ldf|tortilla 60,chana 32,tahini 12,oil 13,lettuce 20,tomato 20,salt .6|
Burrito|1|ldf|tortilla 90,rice 28,rajma 22,chicken 60,cheese 25,tomato 30,oil 6,salt .7|
Tacos|2|ldf|tortilla 50,chicken 70,cheese 18,tomato 25,lettuce 15,oil 6,salt .5|
Quesadilla|1|ldf|tortilla 60,cheese 45,chicken 35,oil 5|
Nachos with cheese|1 plate|sf|chips 60,cheese 30,tomato 20|
Sub sandwich|6 inch|lsdf|bread 90,chicken 65,cheese 14,lettuce 20,tomato 20,mayo 12|subway
#Chinese and Asian
Veg fried rice|1 plate|ld|rice 80,carrot 20,bean 15,cabbage 20,oil 13,soysauce 9,salt .7|
Egg fried rice|1 plate|ld|rice 80,egg 50,carrot 15,cabbage 15,oil 13,soysauce 9,salt .7|
Chicken fried rice|1 plate|ld|rice 80,chicken 55,egg 20,carrot 15,oil 13,soysauce 9,salt .7|
Schezwan rice|1 plate|ld|rice 80,carrot 20,cabbage 20,oil 15,chillisauce 20,soysauce 6|
Veg noodles|1 plate|ld|noodles 80,cabbage 35,carrot 20,capsicum 20,oil 14,soysauce 9|hakka chowmein
Chicken noodles|1 plate|ld|noodles 80,chicken 55,cabbage 25,carrot 15,oil 14,soysauce 9|hakka chowmein
Maggi|1 pack|bsd|instnoodle 70|instant noodles ramen
Veg manchurian|1 bowl|ld|cabbage 60,carrot 30,maida 18,cornstarch 12,oil 16,soysauce 9,chillisauce 8|gobi manchurian
Veg momos|6|sd|maida 48,cabbage 50,carrot 20,oil 5,salt 1|dumplings dimsum steamed
Chicken momos|6|sd|maida 48,chicken 60,onion 20,oil 5,salt 1|dumplings dimsum
Fried momos|6|sd|maida 48,cabbage 45,carrot 20,oil 15,salt 1|
Sushi|6 pieces|ld|rice 48,salmon 45,nori 2,sugar 3,soysauce 8|
Ramen bowl|1 bowl|ld|noodles 90,pork 60,egg 50,oil 10,soysauce 20,salt 2|
Pad thai|1 plate|ld|rice 75,egg 40,prawn 50,peanut 12,oil 14,sugar 9,tamarind 6,soysauce 12|
Thai green curry|1 bowl|ld|chicken 80,cocomilk 110,bean 25,brinjal 25,oil 4,sugar 4,salt 1.7|thai red curry
Pho|1 bowl|ld|rice 65,beef 70,onion 20,sprouts 25,salt 3|
Bibimbap|1 bowl|ld|rice 75,beef 60,egg 50,spinach 40,carrot 25,oil 9,chillisauce 15|
Kimchi|small bowl|ldr|cabbage 60,chillisauce 4,salt .7|
Manchow soup|1 bowl|ld|cabbage 20,carrot 15,cornstarch 7,noodles 8,oil 5,soysauce 8|
Hot and sour soup|1 bowl|ld|cabbage 20,carrot 15,mushroom 10,cornstarch 8,oil 3,soysauce 10|
#World meals and soups
White sauce pasta|1 plate|ld|pasta 75,milk 110,cheese 18,butter 11,maida 7,capsicum 15,salt 1|alfredo
Red sauce pasta|1 plate|ld|pasta 75,puree 80,oil 10,cheese 10,onion 20,salt 1.1|arrabbiata tomato
Spaghetti bolognese|1 plate|ld|pasta 80,beef 80,puree 70,oil 7,onion 25,cheese 7,salt 1.2|
Pesto pasta|1 plate|ld|pasta 75,oil 16,cashew 7,cheese 13,salt .6|
Mac and cheese|1 bowl|ld|pasta 65,cheese 45,milk 80,butter 9,maida 5|
Lasagna|1 piece|ld|pasta 45,beef 65,mozz 45,puree 60,milk 50,oil 6,salt .9|
Risotto|1 plate|ld|rice 70,butter 11,cheese 15,mushroom 40,oil 5,salt 1.1|
Mashed potato|1 bowl|ld|potato 170,milk 30,butter 11,salt .8|
Baked potato|1|ld|potato 200,butter 9,salt .5|
Roast chicken|1 portion|ld|chickenleg 180,oil 5,salt 1.4|
Paella|1 plate|ld|rice 75,prawn 50,chicken 40,peas 15,oil 11,salt 1.6|
Chilli con carne|1 bowl|ld|beef 80,rajma 22,puree 60,onion 25,oil 6,salt 1.4,spice 1|
Shepherd's pie|1 portion|ld|keema 90,potato 150,carrot 25,peas 15,butter 9,salt 1.4|cottage pie
Full English breakfast|1 plate|b|egg 100,bacon 50,sausage 60,bread 54,rajma 20,tomato 60,oil 9|
Tomato soup|1 bowl|lsd|puree 70,butter 5,cream 8,cornstarch 4,sugar 3,salt 1.3|
Sweet corn soup|1 bowl|lsd|corn 60,cornstarch 8,carrot 10,oil 2,salt 1.4|
Vegetable soup|1 bowl|lsd|carrot 35,bean 25,cabbage 30,cornstarch 4,oil 3,salt 1.2|clear soup
Chicken soup|1 bowl|lsd|chicken 55,carrot 20,cornstarch 5,oil 3,salt 1.4|
Lentil soup|1 bowl|lsd|masoor 32,carrot 20,onion 20,oil 5,salt 1.2|
Mushroom soup|1 bowl|lsd|mushroom 60,milk 80,cream 15,butter 6,maida 6,salt 1.2|
#Sweets and desserts
Gulab jamun|1|sdc|khoya 14,maida 5,sugar 16,ghee 4|
Rasgulla|1|sdc|paneer 13,sugar 17|rosogolla
Rasmalai|1|sdc|paneer 18,milk 60,sugar 13,pista 2|
Jalebi|2 pieces|bsd|maida 16,sugar 28,ghee 8|
Imarti|1|sc|urad 12,sugar 25,ghee 8|
Besan ladoo|1|sc|besan 15,ghee 9,sugar 13|laddu
Motichoor ladoo|1|sc|besan 13,ghee 8,sugar 18|boondi laddu
Coconut ladoo|1|sc|coconut 14,condmilk 14|nariyal
Til ladoo|1|sc|sesame 12,jaggery 10|tilgul
Dry fruit ladoo|1|bsc|dates 14,almond 5,cashew 5,ghee 2|
Kaju katli|1|sc|cashew 9,sugar 7,ghee 1|kaju barfi
Milk barfi|1|sc|khoya 18,sugar 10|burfi
Milk cake|1|sc|khoya 22,sugar 12,ghee 2|kalakand
Peda|1|sc|khoya 14,sugar 7|
Soan papdi|1|sc|besan 5,maida 5,ghee 7,sugar 13|
Mysore pak|1|sc|besan 9,ghee 15,sugar 15|
Gajar halwa|1 small bowl|sd|carrot 110,milk 80,khoya 12,sugar 18,ghee 9|carrot
Suji halwa|1 small bowl|bsd|sooji 26,ghee 13,sugar 23|sheera kesari
Moong dal halwa|1 small bowl|sd|moong 26,ghee 19,sugar 24,khoya 9|
Kheer|1 small bowl|sd|rice 12,milk 180,sugar 16,almond 3|payasam rice pudding
Seviyan|1 small bowl|sd|vermicelli 20,milk 160,sugar 16,ghee 3|vermicelli kheer
Phirni|1 small bowl|sd|rice 11,milk 150,sugar 16|
Shrikhand|1 small bowl|sdr|curd 140,sugar 24|
Rabri|1 small bowl|sd|milk 180,khoya 12,sugar 15|
Kulfi|1|sdc|milk 90,khoya 10,sugar 12,pista 3|
Ghevar|1 small|sc|maida 22,ghee 17,sugar 24,khoya 9|
Puran poli|1|lsdc|atta 28,chana 20,jaggery 20,ghee 5|holige obbattu
Modak|1|sc|rice 14,coconut 11,jaggery 10,ghee 1|
Gujiya|1|sc|maida 16,khoya 12,sugar 10,ghee 9|
Malpua|1|sc|maida 22,milk 20,sugar 17,ghee 10|
Chikki|1 piece|sc|peanut 14,jaggery 11|peanut brittle
Jaggery|1 small piece|lsdrc|jaggery 10|gud
Petha|1 piece|sc|sugar 22,lauki 20|
Ice cream|1 scoop|sd|icecream 65|
Ice cream cone|1|sdf|icecream 100,biscuit 9|
Falooda|1 glass|s|milk 170,icecream 50,vermicelli 12,sugar 20|
Fruit custard|1 bowl|sd|milk 130,sugar 14,cornstarch 6,banana 35,apple 25,pomegranate 10|
Brownie|1|sc|darkchoc 14,maida 12,sugar 18,butter 13,egg 9|
Cake slice|1|sc|cake 75,cream 10|pastry birthday
Chocolate cake|1 slice|sc|cake 70,chocolate 18|
Cheesecake|1 slice|sc|cheese 35,cream 35,biscuit 18,sugar 20,egg 12|
Muffin|1|bsc|cake 80|cupcake
Doughnut|1|sc|maida 30,oil 13,sugar 15,milk 10,egg 5|donut
Cookie|1 large|sc|biscuit 25,chocolate 7|chocolate chip
Apple pie|1 slice|sc|puffpastry 50,apple 80,sugar 16|
Chocolate mousse|1 cup|sd|darkchoc 22,cream 45,egg 15,sugar 7|
#Chocolate, biscuits, packets
Milk chocolate|4 squares|s|chocolate 20|dairy milk
Chocolate bar|1 regular|sc|chocolate 45|kitkat snickers
Dark chocolate|2 squares|s|darkchoc 20|
Marie biscuit|2|bsc|biscuit 11,sugar 1|
Parle-G|4|bsc|biscuit 22|glucose biscuit
Cream biscuit|2|sc|creambisc 22|oreo bourbon
Digestive biscuit|2|bsc|biscuit 24,atta 4|
Salted cracker|4|sc|biscuit 14,salt .1|monaco
Potato chips|1 small pack|s|chips 30|lays crisps wafers
Kurkure|1 small pack|s|namkeen 32|cheetos corn puffs
Granola bar|1|bsc|granola 32|energy bar
Protein bar|1|sc|whey 24,oats 14,peanutbutter 9,chocolate 9,honey 5|
Candy|2 pieces|s|sugar 10|toffee
#Nuts and seeds
Almonds|10|bsrc|almond 12|badam
Cashews|10|srcb|cashew 16|kaju
Walnuts|4 halves|bsr|walnut 12|akhrot
Pistachios|15|sr|pista 11|pista
Peanuts|1 handful|sr|peanut 28,salt .2|moongfali groundnut
Mixed nuts|1 handful|bsr|almond 8,cashew 8,walnut 7,raisin 5|trail mix dry fruits
Raisins|1 tbsp|bsr|raisin 12|kishmish
Dried figs|2|bsrc|fig 18|anjeer
Peanut butter|1 tbsp|bsr|peanutbutter 16|
Chia seeds|1 tbsp|br|chia 12|
Flax seeds|1 tbsp|br|flax 10|alsi
Pumpkin seeds|1 tbsp|bsr|pumpseed 10|
Sunflower seeds|1 tbsp|bsr|sunseed 10|
#Drinks
Chai|1 cup|bs|tonedmilk 85,sugar 7,tea 2|tea milk tea
Chai without sugar|1 cup|bs|tonedmilk 85,tea 2|tea
Black tea|1 cup|bs|tea 2|
Green tea|1 cup|bs|tea 1|
Milk coffee|1 cup|bs|tonedmilk 120,sugar 7,coffee 2|coffee filter coffee
Black coffee|1 cup|bs|coffee 2|americano espresso
Cappuccino|1 cup|bs|tonedmilk 150,coffee 3|
Latte|1 cup|bs|tonedmilk 220,coffee 3|
Cold coffee|1 glass|s|tonedmilk 200,sugar 16,coffee 2,icecream 25|iced coffee frappe
Hot chocolate|1 cup|sd|tonedmilk 200,cocoa 8,sugar 14|
Bournvita milk|1 glass|bd|tonedmilk 220,malt 20|horlicks boost
Sweet lassi|1 glass|lsr|curd 170,sugar 20|
Salted lassi|1 glass|lsr|curd 160,salt .9|
Mango lassi|1 glass|lsr|curd 130,mango 80,sugar 14|
Chaas|1 glass|lsdr|curd 65,salt .9|buttermilk mattha
Nimbu pani|1 glass|sr|lemon 15,sugar 15,salt .5|lemonade shikanji
Coconut water|1|bsr|cocowater 300|nariyal pani
Orange juice|1 glass|bsr|orange 40,juice 200|fresh juice
Mixed fruit juice|1 glass|bsr|juice 240,sugar 4|packaged juice
Mango juice|1 pack|sr|mango 40,water 130,sugar 20|frooti maaza
Sugarcane juice|1 glass|sr|sugarcane 280|ganne ka ras
Aam panna|1 glass|sr|mango 40,sugar 22,salt .8|
Jaljeera|1 glass|sr|salt 1.2,spice 1.5,sugar 3|
Banana shake|1 glass|bsr|tonedmilk 200,banana 90,sugar 10|milkshake
Mango shake|1 glass|bsr|tonedmilk 200,mango 90,sugar 12|milkshake
Chocolate milkshake|1 glass|sf|tonedmilk 200,icecream 60,chocolate 12,sugar 10|thick shake
Fruit smoothie|1 glass|bsr|curd 120,banana 60,strawberry 60,honey 7|
Green smoothie|1 glass|br|spinach 40,banana 80,apple 60,water 100|
Badam milk|1 glass|sd|tonedmilk 200,almond 9,sugar 13|
Thandai|1 glass|s|tonedmilk 200,almond 8,sugar 17,spice .5|
Cola|1 can|sf|cola 330|coke pepsi thums up soft drink soda
Lemon soda|1 can|sf|cola 330|sprite limca 7up
Diet cola|1 can|sf|water 330,salt .1|coke zero diet coke
Energy drink|1 can|sf|cola 250,salt .5|red bull monster
Iced tea|1 glass|s|water 230,sugar 18,tea 1|
Soy milk|1 glass|bsr|tofu 75,sugar 5,water 160|
Almond milk|1 glass|bsr|almond 6,water 230,salt .3|
Beer|1 pint, 330 ml|d|beer 330|
Wine|1 glass|d|wine 150|
Whisky|1 peg, 30 ml|dc|spirit 30|rum vodka gin
Cocktail|1 glass|d|spirit 45,juice 80,sugar 10|
#Protein and fitness
Whey protein in water|1 scoop|bsrc|whey 32|protein shake
Whey protein in milk|1 glass|bsr|whey 32,tonedmilk 250|protein shake
Mass gainer|1 serving|bsr|massgain 100,tonedmilk 250|
Sattu drink|1 glass|bsr|chana 32,lemon 5,salt .7|
Soya chunks boiled|1 bowl|ld|soychunk 40,salt .3|
Banana oats shake|1 glass|bsr|tonedmilk 250,banana 100,oats 30,peanutbutter 12|
#Extras: oil, sugar, chutney
Ghee|1 tsp|bldrc|ghee 5|
Cooking oil|1 tsp|bldrc|oil 4.5|extra oil tadka
Sugar|1 tsp|bsrc|sugar 4.5|cheeni shakkar
Honey|1 tsp|bsrc|honey 7|shahad
Green chutney|1 tbsp|blsdr|coriander 12,lemon 2,salt .3|mint pudina dhaniya
Imli chutney|1 tbsp|sr|tamarind 4,jaggery 9,salt .2|tamarind sweet
Peanut chutney|2 tbsp|bdr|peanut 13,oil 1,salt .4|
Pickle|1 tsp|bldrc|pickle 8|achar
Ketchup|1 tbsp|bsrc|ketchup 16|tomato sauce
Mayonnaise|1 tbsp|bsrc|mayo 14|
Chilli sauce|1 tbsp|sdrc|chillisauce 16|schezwan
Jam|1 tbsp|brc|jam 18|
Cream|1 tbsp|ldrc|cream 15|malai
Salad dressing|1 tbsp|ldrc|oil 7,mayo 3,salt .3|vinaigrette
#Quick guess
Light meal|snack-sized|blsd|atta 30,toor 10,carrot 40,potato 30,curd 20,oil 4,salt .8|small meal unknown
Medium meal|usual plate|bld|atta 60,toor 20,potato 60,carrot 40,curd 50,oil 10,salt 2|average meal unknown
Heavy meal|big or rich|ld|atta 60,rice 30,paneer 40,toor 15,potato 60,carrot 40,oil 22,sugar 5,salt 3|big meal unknown restaurant
Feast|wedding, buffet|ld|maida 80,rice 40,paneer 60,chana 15,potato 80,cream 20,oil 38,sugar 35,salt 4|party buffet unknown
Small snack|a few bites|s|namkeen 20,biscuit 10|unknown
`;

// Turns the text above into a list of foods. opts: oil = home-cooking multiplier, fast = serving multiplier
const HOME_FATS = {oil:1,ghee:1,butter:1};
const FIXED_FAT_GROUPS = ['Dairy','Nuts and seeds','Extras: oil, sugar, chutney','Sweets and desserts','Chocolate, biscuits, packets','Sandwiches, burgers, fast food','Quick guess','Drinks'];
// Lowest diet a food suits: 0 vegan, 1 vegetarian, 2 eggs, 3 meat or fish
const DIET = {};
'milk tonedmilk fullmilk skimmilk curd greekyog paneer lowpaneer cheese mozz butter ghee cream khoya condmilk milkpowder icecream honey whey massgain chocolate darkchoc malt biscuit creambisc rusk puffpastry'.split(' ').forEach(k => DIET[k]=1);
'egg eggwhite mayo cake'.split(' ').forEach(k => DIET[k]=2);
'chicken chickenleg mutton keema beef pork bacon sausage salami liver fish salmon tuna prawn crab sardine'.split(' ').forEach(k => DIET[k]=3);
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const INGREDIENTS = Object.fromEntries(ING_TEXT.trim().split('\n').map(l => { const [k,...v] = l.trim().split(/\s+/); return [k,v.map(Number)]; }));

function nutrientsOf(recipe,raw) {
  const n = Array(NUTRIENTS.length).fill(0);
  for (const [k,g] of recipe) INGREDIENTS[k].forEach((x,i) => { n[i] += x * g / 100 * (raw ? 1 : i === 14 ? .55 : i === 17 ? .65 : 1); });
  return n;
}
function buildFoods({oil=1,fast=1}={}) {
  const out = []; let group = '';
  for (const line of FOOD_TEXT.trim().split('\n')) {
    if (line[0] === '#') { group = line.slice(1); continue; }
    const [name,portion,tags,recipe,alias] = line.split('|');
    const made = [], raw = tags.includes('r'), scale = tags.includes('f') ? fast : 1; let diet = 0;
    for (const part of recipe.split(',')) {
      const [k,g] = part.trim().split(' '), v = INGREDIENTS[k];
      if (!v) throw new Error('Unknown ingredient ' + k + ' in ' + name);
      diet = Math.max(diet, DIET[k]||0);
      const grams = g * scale * (HOME_FATS[k] && !FIXED_FAT_GROUPS.includes(group) ? oil : 1);
      made.push([k,grams]);
    }
    out.push({id:slug(name),name,portion,group,tags,alias:alias||'',counted:tags.includes('c'),diet,raw,recipe:made,n:nutrientsOf(made,raw).map(x => +x.toPrecision(3))});
  }
  return out;
}
if (typeof module !== 'undefined') module.exports = {NUTRIENTS,INGREDIENTS,FIXED_FAT_GROUPS,nutrientsOf,buildFoods,slug};
