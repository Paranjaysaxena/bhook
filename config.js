/* Country settings, nutrient guidelines and default foods.
   Guidelines are daily adult values as [men, women]; "not set" uses the average of the two. */
const GUIDES = {
  in:{name:'ICMR-NIN 2020 (India)',fi:[30,25],na:[2000,2000],ca:[1000,1000],fe:[19,29],mg:[440,370],k:[3500,3500],zn:[17,13.2],va:[1000,840],vc:[80,65],vd:[15,15],b12:[2.2,2.2],b9:[300,220]},
  us:{name:'US and Canada DRI',fi:[38,25],na:[2300,2300],ca:[1000,1000],fe:[8,18],mg:[420,320],k:[3400,2600],zn:[11,8],va:[900,700],vc:[90,75],vd:[15,15],b12:[2.4,2.4],b9:[400,400]},
  uk:{name:'UK government',fi:[30,30],na:[2400,2400],ca:[700,700],fe:[8.7,14.8],mg:[300,270],k:[3500,3500],zn:[9.5,7],va:[700,600],vc:[40,40],vd:[10,10],b12:[1.5,1.5],b9:[200,200]},
  eu:{name:'EFSA (Europe)',fi:[25,25],na:[2000,2000],ca:[950,950],fe:[11,16],mg:[350,300],k:[3500,3500],zn:[11.7,9.3],va:[750,650],vc:[110,95],vd:[15,15],b12:[4,4],b9:[330,330]},
  au:{name:'Australia and New Zealand NRV',fi:[30,25],na:[2000,2000],ca:[1000,1000],fe:[8,18],mg:[420,320],k:[3800,2800],zn:[14,8],va:[900,700],vc:[45,45],vd:[5,5],b12:[2.4,2.4],b9:[400,400]}
};
// guide, upper healthy BMI (23 is the lower cut-off used for Asian populations), cuisine, imperial units, fast-food serving size
const C = (name,guide,bmi,cuisine,imperial=false,fast=1) => ({name,guide,bmi,cuisine,imperial,fast});
const COUNTRIES = {
  IN:C('India','in',23,'indian'),PK:C('Pakistan','in',23,'indian'),BD:C('Bangladesh','in',23,'indian'),LK:C('Sri Lanka','in',23,'indian'),NP:C('Nepal','in',23,'indian'),
  AE:C('United Arab Emirates','us',25,'indian'),SG:C('Singapore','us',23,'asian'),MY:C('Malaysia','us',23,'asian'),TH:C('Thailand','us',23,'asian'),ID:C('Indonesia','us',23,'asian'),PH:C('Philippines','us',23,'asian'),JP:C('Japan','us',23,'asian'),CN:C('China','us',23,'asian'),KR:C('South Korea','us',23,'asian'),
  US:C('United States','us',25,'western',true,1.3),CA:C('Canada','us',25,'western',false,1.15),GB:C('United Kingdom','uk',25,'western'),IE:C('Ireland','eu',25,'western'),DE:C('Germany','eu',25,'western'),FR:C('France','eu',25,'western'),NL:C('Netherlands','eu',25,'western'),ES:C('Spain','eu',25,'western'),IT:C('Italy','eu',25,'western'),SE:C('Sweden','eu',25,'western'),AU:C('Australia','au',25,'western'),NZ:C('New Zealand','au',25,'western'),
  XX:C('Somewhere else','us',25,'western')
};
const CUISINE_GROUPS = {
  indian:[],
  asian:['Rice','Chinese and Asian','Fish and seafood','Chicken, meat','Eggs','Vegetable dishes'],
  western:['Breakfast','Sandwiches, burgers, fast food','World meals and soups','Salads and raw veg','Chicken, meat','Eggs']
};
const STAPLES = {
  indian:{b:'poha,roti,aloo-paratha,idli,plain-dosa,upma,boiled-egg,omelette,oats-with-milk,besan-chilla,chai,milk,banana,brown-bread,curd',l:'roti,dal,steamed-rice,curd,mixed-veg,rajma,chole,palak-paneer,chicken-curry,green-salad,aloo-gobi,bhindi,raita,khichdi,ghee',s:'chai,milk-coffee,banana,apple,roasted-chana,almonds,samosa,marie-biscuit,roasted-makhana,sprouts-salad,namkeen,nimbu-pani,whey-protein-in-water,peanuts',d:'roti,dal,mixed-veg,steamed-rice,paneer-bhurji,chicken-curry,khichdi,egg-curry,curd,green-salad,paneer-butter-masala,lauki,veg-pulao,milk'},
  asian:{b:'fried-egg,oats-with-milk,steamed-rice,white-bread,banana,milk-coffee,soy-milk,vegetable-soup',l:'steamed-rice,chicken-fried-rice,veg-noodles,stir-fried-vegetables,tofu-stir-fry,thai-green-curry,pho,chilli-chicken',s:'green-tea,apple,orange,chicken-momos,mixed-nuts,milk-coffee,boiled-egg',d:'steamed-rice,grilled-fish,stir-fried-vegetables,sushi,ramen-bowl,bibimbap,hot-and-sour-soup,tofu'},
  western:{b:'scrambled-eggs,oats-with-milk,butter-toast,cornflakes-with-milk,avocado-toast,greek-yogurt,banana,latte,black-coffee,bagel',l:'chicken-sandwich,chicken-salad,tomato-soup,burrito,tuna-canned,veg-sandwich,greek-salad,quinoa,lentil-soup',s:'apple,mixed-nuts,greek-yogurt,banana,protein-bar,black-coffee,dark-chocolate,hummus',d:'grilled-salmon,chicken-breast-grilled,steamed-vegetables,baked-potato,red-sauce-pasta,spaghetti-bolognese,margherita-pizza,steak,green-salad'}
};
const ACTIVITY = {1.25:'Mostly sitting',1.4:'Some walking',1.55:'Gym 3–5 days a week',1.7:'Very active'};
const GOALS = {lose:'Lose weight',gentle:'Lose slowly',keep:'Stay the same',gain:'Gain weight'};
const DIETS = ['Vegan','Vegetarian','Eggs, no meat','Everything'];
const OILS = {0.6:'Light on oil',1:'Normal',1.5:'Heavy on oil or ghee'};
