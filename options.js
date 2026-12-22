/* What each food assumes, and the choices that change it (sugar, milk, oil, crust and so on).
   Choices edit the recipe; the difference in nutrients is added to the food's own numbers,
   so foods edited in the sheet keep their edits. A choice is stored as {option: value}, e.g. {sugar:'0',milk:'skimmilk'}. */
const TSP = 4.5;
const half = x => { const r = Math.round(x*2)/2; return r === .5 ? '½' : r%1 ? Math.floor(r)+'½' : String(r); };
const ING_NAMES = {atta:'wheat flour',maida:'refined flour',besan:'gram flour',sooji:'semolina',makkiatta:'maize',rice:'uncooked rice',brownrice:'uncooked brown rice',puffrice:'puffed rice',idlirice:'rice for batter',dalia:'broken wheat',instnoodle:'instant noodles',brownbread:'brown bread',sabudana:'sago',cornstarch:'cornflour',moong:'dry moong dal',toor:'dry toor dal',masoor:'dry masoor dal',chana:'dry chana',kala:'dry black chana',urad:'dry urad dal',rajma:'dry rajma',lobia:'dry lobia',peasdry:'dry white peas',soychunk:'dry soya chunks',tonedmilk:'toned milk',skimmilk:'skimmed milk',fullmilk:'full cream milk',soymilk:'soy milk',almondmilk:'almond milk',oatmilk:'oat milk',greekyog:'Greek yogurt',lowpaneer:'low-fat paneer',mozz:'mozzarella',condmilk:'condensed milk',milkpowder:'milk powder',icecream:'ice cream',eggwhite:'egg white',chicken:'chicken breast',chickenleg:'chicken leg or thigh',keema:'mince',prawn:'prawns',puree:'tomato purée',cauli:'cauliflower',okra:'bhindi',lauki:'gourd',bean:'beans',sweetpot:'sweet potato',arbi:'arbi',rawbanana:'raw banana',cocomilk:'coconut milk',peanutbutter:'peanut butter',darkchoc:'dark chocolate',soysauce:'soy sauce',chillisauce:'chilli sauce',mayo:'mayonnaise',cocowater:'coconut water',sugarcane:'cane juice',juice:'fruit juice',cola:'soft drink',spirit:'spirits',whey:'whey powder',massgain:'mass gainer powder',creambisc:'cream biscuits',puffpastry:'puff pastry',pista:'pistachios',almond:'almonds',cashew:'cashews',walnut:'walnuts',peanut:'peanuts',pumpseed:'pumpkin seeds',sunseed:'sunflower seeds',dates:'dates',malt:'malt powder',papad:'papad',tea:'tea',coffee:'coffee powder'};
const MILKS = {tonedmilk:'Toned',fullmilk:'Full cream',skimmilk:'Skimmed',soymilk:'Soy',almondmilk:'Almond',oatmilk:'Oat'};
const HOT = new Set(['chai','chai-without-sugar','milk-coffee']), PLAIN = new Set(['black-tea','green-tea','black-coffee']), SWEETEN = new Set([...HOT,...PLAIN,'latte','cappuccino','milk','full-cream-milk','skimmed-milk','curd','greek-yogurt','soy-milk','almond-milk','overnight-oats','dalia','smoothie-bowl','haldi-milk']);
const ADDINS = {banana:['Half a banana','banana',50],nuts:['Nuts','almond',10],honey:['Honey','honey',7],seeds:['Chia seeds','chia',10],pb:['Peanut butter','peanutbutter',16],whey:['Protein scoop','whey',30]};
const MIXINS = {veg:['Vegetables',[['carrot',25],['peas',20],['onion',20]]],egg:['Egg',[['egg',50]]],cheese:['Cheese slice',[['cheese',20]]]};

function amount(k,g) {
  if (['sugar','oil','ghee','butter','honey'].includes(k)) return `${half(Math.max(.5,g/(k==='honey'?7:TSP)))} tsp ${k==='oil'?'oil':k}`;
  if (k==='egg') return `${half(g/50)} egg${g>50?'s':''}`; if (k==='cheese' && Math.round(g/20)*20===Math.round(g)) return `${g/20} cheese slice${g>20?'s':''}`;
  const liquid = /milk$|^(juice|cola|beer|wine|spirit|cocowater|sugarcane)$/.test(k) && k!=='condmilk', n = g>=20?Math.round(g/5)*5:Math.round(g);
  return `${n} ${liquid?'ml':'g'} ${ING_NAMES[k]||k}`;
}
function assumes(f,picks) {
  const r = tweak(f,picks||{}); if (!f.recipe) return f.about||'';
  const small = new Set(['sugar','oil','ghee','butter','honey','cheese','coffee']);
  const l = r.filter(([k,g]) => g>0 && !['salt','spice','water','tea','garlic','ginger','lemon','tamarind','coriander'].includes(k) && (g>=6 || small.has(k) && g>=1.5)).sort((a,b) => (small.has(a[0])-small.has(b[0])) || b[1]-a[1]);
  if (f.own) return (f.about||'') + (picks && Object.keys(picks).length && l.length ? ` Now ${l.map(([k,g]) => amount(k,g)).join(', ')}.` : '');
  if (!l.length) return SWEETEN.has(f.id) ? 'Assumes no milk or sugar.' : '';
  const no = SWEETEN.has(f.id) && !r.some(([k,g]) => (k==='sugar'||k==='honey') && g>0);
  return `Assumes ${l.slice(0,7).map(([k,g]) => amount(k,g)).join(', ')}${l.length>7?' and a little more':''}${no?', no added sugar':''}.`;
}

/* Options for one food: [{id,label,def,multi?,choices:[[value,label]]}] */
function optionsFor(f) {
  const r = f.recipe; if (!r) return []; const g = Object.fromEntries(r), has = k => g[k]>0, o = [], G = f.group, own = f.own, add = (id,label,def,choices,multi) => o.push({id,label,def,choices,multi});
  const drink = G==='Drinks' || G==='Protein and fitness', soft = drink || G==='Breakfast' || G==='Dairy';
  if ((soft && (has('sugar')||SWEETEN.has(f.id))) || own && 'sugar' in g) {
    const d = Math.round((g.sugar||0)/TSP*2)/2, s = [...new Set([...(d<=2.5?[0,.5,1,1.5,2,3]:[0,1,2,3,4,6]),d])].sort((a,b) => a-b); add('sugar','Sugar',String(d),s.map(x => [String(x),x?half(x)+' tsp':'None']));
  }
  const mk = Object.keys(MILKS).concat('milk').find(has);
  if (mk && (soft||own)) { add('milk','Milk',mk,Object.entries(mk==='milk'?{milk:'Regular',...MILKS}:MILKS)); if (HOT.has(f.id)) add('milky','How milky','1',[['0.5','Less milk'],['1','Normal'],['1.5','Extra milk']]); }
  if (PLAIN.has(f.id)) add('splash','Milk','0',[['0','None'],['30','A splash'],['60','Some']]);
  if (f.id==='whey-protein-in-water') add('base','Mixed with','water',[['water','Water'],['skimmilk','Skimmed milk'],['tonedmilk','Toned milk']]);
  if (has('spirit') && f.id==='whisky') add('mixer','Mixer','none',[['none','Neat, water or soda'],['cola','Soft drink'],['juice','Juice']]);
  if (G==='Salads and raw veg' && (has('oil')||has('mayo'))) add('dress','Dressing','1',[['0','None'],['0.5','Light'],['1','Normal']]);
  else if ((has('oil')||has('ghee')||has('butter')) && (own || !FIXED_FAT_GROUPS.includes(G))) add('fat','Oil or ghee','1',[['0.4','Very little'],['1','Normal'],['1.7','Extra']]);
  if (!own && (G==='Rotis and breads' && !has('butter') && !/puri|bhatura|croissant|bagel|ghee/.test(f.id) || G==='Dals and beans' && f.id!=='hummus' || ['steamed-rice','brown-rice','khichdi','masala-khichdi','idli','plain-dosa','pav-bhaji','boiled-sweet-potato'].includes(f.id))) add('top','On top','none',[['none','Nothing'],['ghee','1 tsp ghee'],['butter','1 tsp butter']]);
  if (has('paneer') && !/Sweets/.test(G) && f.id!=='paneer-raw') add('paneer','Paneer','paneer',[['paneer','Regular'],['lowpaneer','Low fat'],['tofu','Tofu instead']]);
  if ((has('chickenleg')||has('chicken')) && G==='Chicken, meat' && !/tandoori|lollipop|breast|liver/.test(f.id)) add('cut','Chicken',has('chickenleg')?'chickenleg':'chicken',[['chicken','Breast'],['chickenleg','Leg or thigh']]);
  if (G==='Rice' && has('rice')) add('grain','Rice','rice',[['rice','White'],['brownrice','Brown']]);
  if (has('bread') && /sandwich|toast|omelette/.test(f.id) && !/sub-/.test(f.id)) add('bread','Bread','bread',[['bread','White'],['brownbread','Brown']]);
  if (has('egg') && G==='Eggs' && !f.counted) { add('eggs','Eggs',String(g.egg/50),['1','2','3','4'].map(x => [x,x])); add('yolk','Yolks','egg',[['egg','Whole eggs'],['eggwhite','Whites only']]); }
  if (/pizza/.test(f.id)) add('crust','Crust','1',[['0.7','Thin'],['1','Regular'],['burst','Cheese burst']]);
  if (has('mayo') && /burger|sandwich|roll|shawarma/.test(f.id)) add('mayo','Mayo','1',[['0','None'],['1','Normal'],['2','Extra']]);
  if (/burger|sandwich|pasta|roll$/.test(f.id) || /omelette$/.test(f.id)) add('cheese','Extra cheese','0',[['0','None'],['20','1 slice'],['40','2 slices']]);
  if (f.id==='maggi') add('mix','Add','',Object.entries(MIXINS).map(([k,v]) => [k,v[0]]),true);
  if (/^(oats-with-milk|overnight-oats|cornflakes|muesli|granola-with|banana-shake|mango-shake|fruit-smoothie|green-smoothie|smoothie-bowl|curd$|greek-yogurt|banana-oats|whey-protein-in-milk|sweet-dalia)/.test(f.id)) add('plus','Add','',Object.entries(ADDINS).filter(([,v]) => !has(v[1])).map(([k,v]) => [k,v[0]]),true);
  return o;
}
function tweak(f,p) {
  let r = (f.recipe||[]).map(x => [...x]); const get = k => r.find(x => x[0]===k), put = (k,g) => { const x = get(k); x ? x[1] = g : r.push([k,g]); }, plus = (k,g) => { const x = get(k); x ? x[1] += g : r.push([k,g]); }, swap = (keys,to) => r.forEach(x => { if (keys.includes(x[0])) x[0] = to; }), times = (keys,m) => r.forEach(x => { if (keys.includes(x[0])) x[1] *= m; });
  if (p.sugar!=null) put('sugar',p.sugar*TSP); if (p.milky) times([...Object.keys(MILKS),'milk'],+p.milky); if (p.milk) swap([...Object.keys(MILKS),'milk'],p.milk);
  if (p.splash>0) plus('tonedmilk',+p.splash); if (p.base && p.base!=='water') plus(p.base,250); if (p.mixer && p.mixer!=='none') plus(p.mixer,150);
  if (p.dress!=null) times(['oil','mayo'],+p.dress); if (p.fat) times(['oil','ghee','butter'],+p.fat); if (p.top && p.top!=='none') plus(p.top,5);
  if (p.paneer) swap(['paneer'],p.paneer); if (p.cut) swap(['chicken','chickenleg'],p.cut); if (p.grain) swap(['rice'],p.grain); if (p.bread) swap(['bread'],p.bread);
  if (p.eggs) put('egg',p.eggs*50); if (p.yolk==='eggwhite') r.forEach(x => { if (x[0]==='egg') { x[0] = 'eggwhite'; x[1] *= .66; } });
  if (p.crust==='burst') plus('cheese',40); else if (p.crust) times(['maida'],+p.crust); if (p.mayo!=null) times(['mayo'],+p.mayo); if (p.cheese>0) plus('cheese',+p.cheese);
  for (const k of (p.mix||'').split('+').filter(Boolean)) MIXINS[k]?.[1].forEach(x => plus(...x)); for (const k of (p.plus||'').split('+').filter(Boolean)) if (ADDINS[k]) plus(ADDINS[k][1],ADDINS[k][2]);
  return r;
}
/* Drops choices that match the default or no longer apply */
function cleanPicks(f,p) { const out = {}; for (const o of optionsFor(f)) { let v = p?.[o.id]; if (v==null) continue; v = String(v); if (o.multi) v = v.split('+').filter(x => o.choices.some(c => c[0]===x)).join('+'); else if (o.id!=='sugar' && !o.choices.some(c => c[0]===v)) continue; if (v!==o.def) out[o.id] = v; } return out; }
function pickText(f,p) {
  return optionsFor(f).filter(o => p[o.id]!=null).map(o => { const v = p[o.id]; if (o.multi) return 'with '+v.split('+').map(x => o.choices.find(c => c[0]===x)[1].toLowerCase()).join(', '); const l = (o.choices.find(c => c[0]===v)?.[1] || half(v)+' tsp').toLowerCase();
    return ({sugar:v==='0'?'no sugar':l+' sugar',milk:l+' milk',splash:v==='0'?'no milk':l+' of milk',milky:l,base:'in '+l,mixer:'with '+l,dress:v==='0'?'no dressing':l+' dressing',fat:l+' oil',top:l,paneer:l==='tofu instead'?'with tofu':l+' paneer',cut:l,grain:l+' rice',bread:l+' bread',eggs:l+(v==='1'?' egg':' eggs'),yolk:l,crust:l+(v==='burst'?'':' crust'),mayo:v==='0'?'no mayo':'extra mayo',cheese:'extra cheese'})[o.id]; }).join(', ').replace('some of milk','some milk');
}
/* The food as chosen: its nutrients, portion text and picks. Without picks it uses the person's saved usual. */
function chosen(f,picks) {
  const p = cleanPicks(f,picks ?? f.usual ?? {}); if (!Object.keys(p).length) return {...f,o:null};
  const a = nutrientsOf(f.recipe,f.raw), b = nutrientsOf(tweak(f,p),f.raw);
  return {...f,o:p,portion:p.eggs && /^\d eggs?$/.test(f.portion) ? pickText(f,p) : `${f.portion}, ${pickText(f,p)}`,n:f.n.map((v,i) => +Math.max(0,v+b[i]-a[i]).toPrecision(3))};
}
/* "chai no sugar", "coffee with 2 spoons sugar", "roti with ghee, less oil": marks the choice for the food before it */
const WORDNUM = {no:0,half:.5,'½':.5,a:1,one:1,two:2,three:3,'1/2':.5};
function markPicks(t) {
  const j = '\\s*(?:,|\\bwith\\b|\\band\\b)?\\s*';
  return t.replace(RegExp(j+'\\b(?:no|without|zero) (?:added )?sugar\\b|\\bsugar ?(?:free|less)\\b|'+j+'\\bfeeki\\b','g'),' ¤sugar:0 ')
    .replace(RegExp(j+'(\\d(?:\\.5)?|1/2|½|half|a|one|two|three) ?(?:tsp|teaspoons?|spoons?|cubes?)(?: of)? sugar\\b','g'),(m,n) => ` ¤sugar:${WORDNUM[n] ?? n} `)
    .replace(RegExp(j+'\\bless sugar\\b','g'),' ¤sugar:less ').replace(RegExp(j+'\\bextra sugar\\b','g'),' ¤sugar:more ')
    .replace(RegExp('\\b(?:with|in)\\s+(skim(?:med)?|soya?|almond|oat|full cream|toned) milk\\b','g'),(m,k) => ` ¤milk:${{sk:'skimmilk',so:'soymilk',al:'almondmilk',oa:'oatmilk',fu:'fullmilk',to:'tonedmilk'}[k.slice(0,2)]} `)
    .replace(RegExp(j+'\\b(?:less|low|little) oil\\b','g'),' ¤fat:0.4 ').replace(RegExp(j+'\\bextra (?:oil|ghee)\\b|\\boily\\b','g'),' ¤fat:1.7 ')
    .replace(RegExp(j+'\\b(?:no|without) mayo\\b','g'),' ¤mayo:0 ').replace(RegExp(j+'\\bextra cheese\\b','g'),' ¤cheese:20 ').replace(RegExp('\\b(?:egg )?whites only\\b','g'),' ¤yolk:eggwhite ');
}
function applyMark(f,p,mark) { let [k,v] = mark.slice(1).split(':'); const d = +(optionsFor(f).find(o => o.id==='sugar')?.def||0); if (v==='less') v = String(Math.max(0,Math.round(d)/2)); if (v==='more') v = String(d+1); return cleanPicks(f,{...f.usual,...p,[k]:v}); }
if (typeof module !== 'undefined') module.exports = {optionsFor,tweak,chosen,assumes,cleanPicks,pickText,markPicks,applyMark};
