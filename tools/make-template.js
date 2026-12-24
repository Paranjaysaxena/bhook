/* Writes sheet-template.json, the template every person's Bhook sheet is made from.
   Run: node tools/make-template.js */
const fs = require('fs'), path = require('path');
const {NUTRIENTS} = require('../foods.js');
const L = i => String.fromCharCode(65+i), head = NUTRIENTS.map(([k,n,u]) => `${n.replace(/[()]/g,'')} (${u})`), LAST = 200000;
const green = {red:.055,green:.353,blue:.227}, white = {red:1,green:1,blue:1};
const TABS = [['Summary',60,17],['Daily',4000,21],['Food log',40000,26],['Food catalogue',3000,25],['Saved meals',500,4],['Weight',4000,2],['Settings',40,3],['Supplements',200,6]];
const r = [], rng = (s,r0,r1,c0,c1) => ({sheetId:s,...(r0!=null?{startRowIndex:r0}:{}),...(r1!=null?{endRowIndex:r1}:{}),...(c0!=null?{startColumnIndex:c0}:{}),...(c1!=null?{endColumnIndex:c1}:{})});
const fmt = (range,f) => r.push({repeatCell:{range,cell:{userEnteredFormat:f},fields:Object.keys(f).map(k => 'userEnteredFormat.'+k).join(',')}});
const width = (s,a,b,px) => r.push({updateDimensionProperties:{range:{sheetId:s,dimension:'COLUMNS',startIndex:a,endIndex:b},properties:{pixelSize:px},fields:'pixelSize'}});
r.push({updateSpreadsheetProperties:{properties:{locale:'en_US'},fields:'locale'}});
TABS.forEach(([title,rows,cols],i) => r.push(i ? {addSheet:{properties:{sheetId:i,title,index:i,gridProperties:{rowCount:rows,columnCount:cols,frozenRowCount:1}}}} : {updateSheetProperties:{properties:{sheetId:0,title,gridProperties:{rowCount:rows,columnCount:cols,frozenRowCount:4}},fields:'title,gridProperties.rowCount,gridProperties.columnCount,gridProperties.frozenRowCount'}}));
fmt(rng(0,0,1,0,1),{textFormat:{bold:true,fontSize:16}}); fmt(rng(0,2,3,2,4),{textFormat:{foregroundColor:{red:0,green:0,blue:1}}});
fmt(rng(0,3,4,0,7),{backgroundColor:green,textFormat:{bold:true,foregroundColor:white}}); fmt(rng(0,3,4,2,6),{horizontalAlignment:'RIGHT'});
fmt(rng(0,5,23,2,5),{numberFormat:{type:'NUMBER',pattern:'[>=20]#,##0;0.0'}}); fmt(rng(0,5,23,5,6),{numberFormat:{type:'PERCENT',pattern:'0%'}});
for (let s=1;s<TABS.length;s++) fmt(rng(s,0,1),{backgroundColor:green,textFormat:{bold:true,foregroundColor:white},wrapStrategy:'WRAP'});
for (const s of [1,2,5]) fmt(rng(s,1,null,0,1),{numberFormat:{type:'DATE',pattern:'yyyy-mm-dd'},horizontalAlignment:'LEFT'});
fmt(rng(1,1,null,1,19),{numberFormat:{type:'NUMBER',pattern:'[>=20]#,##0;0.0'}}); fmt(rng(6,1,null,1,2),{horizontalAlignment:'LEFT'});
const grey = {textFormat:{foregroundColor:{red:.6,green:.6,blue:.6}},wrapStrategy:'CLIP'};
fmt(rng(2,1,null,6,8),grey); fmt(rng(3,1,null,23,25),grey); fmt(rng(4,1,null,2,4),grey); fmt(rng(7,1,null,4,6),grey);
width(0,0,1,190); width(0,5,6,150); width(1,1,19,88); width(2,2,4,190); width(2,6,8,60); width(2,8,26,88); width(3,0,3,190); width(3,4,22,88); width(3,23,25,60); width(4,0,2,300); width(4,2,4,60); width(6,0,1,190); width(6,2,3,420);
r.push({setBasicFilter:{filter:{range:rng(3,0,null,0,25)}}});
const chart = (title,type,sheet,col,row) => r.push({addChart:{chart:{spec:{title,basicChart:{chartType:type,legendPosition:'NO_LEGEND',headerCount:1,domains:[{domain:{sourceRange:{sources:[rng(sheet,0,1000,0,1)]}}}],series:[{series:{sourceRange:{sources:[rng(sheet,0,1000,col,col+1)]}},targetAxis:'LEFT_AXIS'}]}},position:{overlayPosition:{anchorCell:{sheetId:0,rowIndex:row,columnIndex:8},widthPixels:620,heightPixels:260}}}}});
chart('Calories per day','COLUMN',1,1,3); chart('Weight (kg)','LINE',5,1,17);

const when = c => `Daily!$A$2:$A,">="&TODAY()-${c}$3,Daily!$A$2:$A,"<"&TODAY(),Daily!$U$2:$U,"Yes"`;
const AIM = {kcal:'Close to',c:'Close to',f:'Close to',su:'No target',sat:'At most',na:'At most'};
const summary = [['Bhook food summary','','','','','',''],['Averages use full days only and leave out today. Targets come from your Bhook profile.','','','','','',''],['Days to average (change these)','',7,30,'','',''],['Nutrient','Unit','="Last "&C3&" days"','="Last "&D3&" days"','Daily target','="% of target, "&D3&" days"','Aim'],['Full days logged','days',...['C','D'].map(c => `=COUNTIFS(${when(c)})`),'','',''],
  ...NUTRIENTS.map(([k,n,u],i) => { const row = i+6, col = L(i+1); return [n,u,...['C','D'].map(c => `=IF(${c}$5=0,"",AVERAGEIFS(Daily!${col}$2:${col},${when(c)}))`),'',`=IF(OR(E${row}="",D${row}=""),"",D${row}/E${row})`,AIM[k]||'At least']; })];
const sums = NUTRIENTS.map((_,i) => `sum(${L(i+8)})`);
const values = [
  {range:'Summary!A1:G23',values:summary},
  {range:'Daily!A1:U1',values:[['Date',...head,'Day','Full day']]},
  {range:'Daily!A2:A2',values:[[`=IFERROR(QUERY('Food log'!A2:Z,"select A,${sums.join(',')} where A is not null group by A order by A label ${sums.map(s => s+" ''").join(',')}",0),"")`]]},
  {range:'Daily!T2:U2',values:[['=ARRAYFORMULA(IF(A2:A="","",TEXT(A2:A,"ddd")))','=ARRAYFORMULA(IF(A2:A="","",IF(B2:B>=Settings!B13*Summary!E6,"Yes","No")))']]},
  {range:"'Food log'!A1:Z1",values:[['Date','Meal','Food','Portion','Quantity','Size','Entry id','App data',...head]]},
  {range:"'Food catalogue'!A1:Y1",values:[['Food','One portion','Group','Suits',...head,'Source','Food id','App data']]},
  {range:'Supplements!A1:F1',values:[['Supplement','One serving','Servings a day','What’s in one serving','Supplement id','App data']]},
  {range:"'Saved meals'!A1:D1",values:[['Meal','Foods','Meal id','App data']]},
  {range:'Weight!A1:B1',values:[['Date','Weight (kg)']]},
  {range:'Settings!A1:C1',values:[['Setting','Value','What it does']]},
  {range:'Settings!A13:C13',values:[['Full day share',.4,'A day counts in averages once it reaches this share of your calorie target']]}
];
fs.writeFileSync(path.join(__dirname,'../sheet-template.json'),JSON.stringify({version:1,title:'Bhook food log',requests:r,values},null,0).replace(/\},\{"(updateS|addSheet|repeatCell|updateDim|setBasic|addChart|range)/g,'},\n{"$1'));
