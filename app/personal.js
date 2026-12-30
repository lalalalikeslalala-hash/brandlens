// Measurements and nutrient values are taken from the linked official charts/labels.
// Recommendations are deterministic comparisons, not a generative AI model or a health/body assessment.
const inCm=n=>Math.round(n*2.54*10)/10;
const inchRanges=r=>r.map(([a,b])=>[a===null?null:inCm(a),b===null?null:inCm(b)]);
const sizeRows=(sizes,chest,waist,hip)=>sizes.map((size,i)=>({size,chest:chest?.[i],waist:waist?.[i],hip:hip?.[i]}));
const nikeMenSizes=['XXS','XS','S','M','L','XL','2XL','3XL','4XL','5XL'];
const nikeWomenSizes=['XXS','XS','S','M','L','XL','XXL'];
const nmChest=inchRanges([[null,31],[31,33.5],[33.5,36],[36,38],[38,40.5],[40.5,43],[43,45.5],[45.5,49],[49,51.5],[51.5,null]]);
const nmWaist=inchRanges([[null,26],[26,28.5],[28.5,31],[31,33.5],[33.5,36],[36,38],[38,41],[41,44],[44,46],[46,null]]);
const nmHip=inchRanges([[null,32],[32,34],[34,36],[36,38],[38,40],[40,42],[42,44],[44,46.5],[46.5,48.5],[48.5,null]]);
const nwChest=inchRanges([[28.5,30],[30,32],[32,33.5],[33.5,35],[35,37.5],[37.5,40],[40,42.5]]);
const nwWaist=inchRanges([[24.5,26],[26,27],[27,28],[28,29.5],[29.5,31.5],[31.5,33.5],[33.5,35.5]]);
const nwHip=inchRanges([[33,34],[34,35],[35,36.5],[36.5,38],[38,40],[40,42],[42,44]]);
const amSizes=['XS','S','M','L','XL','2XL','3XL'];
const awSizes=['2XS','XS','S','M','L','XL','2XL'];
const amChest=[[83,86],[87,92],[93,100],[101,108],[109,118],[119,130],[131,142]];
const amWaist=[[71,74],[75,80],[81,88],[89,96],[97,106],[107,119],[120,132]];
const amHip=[[82,85],[86,91],[92,99],[100,107],[108,116],[117,125],[126,135]];
const awChest=[[73,76],[77,82],[83,88],[89,94],[95,101],[102,109],[110,118]];
const awWaist=[[57,60],[61,66],[67,72],[73,78],[79,85],[86,94],[95,104]];
const awHip=[[82,85],[86,91],[92,97],[98,103],[104,110],[111,117],[118,125]];
export const apparelCharts={
 'nike-men-top':{name:'나이키',region:'아시아 남성 상의',source:'https://www.nike.com/size-fit/mens-tops-asian-alpha',rows:sizeRows(nikeMenSizes,nmChest,inchRanges([[null,26],[26,28.5],[28.5,31],[31,33.5],[33.5,36],[36,38],[38,41],[41,44],[43,45],[45,null]]),nmHip)},
 'nike-men-bottom':{name:'나이키',region:'아시아 남성 하의',source:'https://www.nike.com/size-fit/mens-bottoms-asian-alpha',rows:sizeRows(nikeMenSizes,nmChest,nmWaist,nmHip)},
 'nike-women-top':{name:'나이키',region:'아시아 여성 상의',source:'https://www.nike.com/size-fit/womens-tops-asian-alpha',rows:sizeRows(nikeWomenSizes,nwChest,nwWaist,nwHip)},
 'nike-women-bottom':{name:'나이키',region:'아시아 여성 하의',source:'https://www.nike.com/size-fit/womens-bottoms-asian-alpha',rows:sizeRows(nikeWomenSizes,nwChest,nwWaist,nwHip)},
 'adidas-men-top':{name:'아디다스',region:'미국 표준 남성 상의',source:'https://www.adidas.com/us/help/size_charts/men-shirts_tops',rows:sizeRows(amSizes,amChest,amWaist,amHip)},
 'adidas-men-bottom':{name:'아디다스',region:'미국 표준 남성 하의',source:'https://www.adidas.com/us/help/size_charts/men-pants_shorts',rows:sizeRows(amSizes,amChest,amWaist,amHip)},
 'adidas-women-top':{name:'아디다스',region:'미국 표준 여성 상의',source:'https://www.adidas.com/us/help/size_charts/women-shirts_tops',rows:sizeRows(awSizes,awChest,awWaist,awHip)},
 'adidas-women-bottom':{name:'아디다스',region:'미국 표준 여성 하의',source:'https://www.adidas.com/us/help/size_charts/women-pants_shorts',rows:sizeRows(awSizes,awChest,awWaist,awHip)},
 'hm-men-top':{name:'H&M',region:'유럽 남성 셔츠',source:'https://www.hm.com/ba/customer-service/sizeguide/men/',rows:sizeRows(['XS','S','M','L','XL','2XL'],[[80,84],[88,92],[96,100],[104,108],[112,116],[120,124]],[[68,72],[76,80],[84,88],[92,96],[100,104],[108,112]],null)}
};
const rangeDist=(n,r)=>!r?Infinity:Math.max(r[0]===null?0:r[0]-n,r[1]===null?0:n-r[1],0);
const positive=value=>value!==''&&value!==undefined&&value!==null&&Number.isFinite(Number(value))&&Number(value)>0;
export const formatRange=r=>!r?'미공개':r[0]===null?r[1]+'cm 미만':r[1]===null?r[0]+'cm 이상':r[0]+'–'+r[1]+'cm';
export function apparelRecommendation(input){
 const chart=apparelCharts[input.brand+'-'+input.chart+'-'+input.category];
 if(!chart)return {error:'이 브랜드·제품 유형의 검증된 치수표가 아직 없어요. 다른 공식 치수표를 선택해 주세요.'};
 const primary=input.category==='top'?'chest':'hip',secondary='waist',value=Number(input[primary]);
 if(!positive(input[primary])||value<40||value>220)return {error:input.category==='top'?'가슴둘레(cm)를 정확히 입력해 주세요.':'엉덩이둘레(cm)를 정확히 입력해 주세요.'};
 const distances=chart.rows.map(r=>rangeDist(value,r[primary]));
 const min=Math.min(...distances);
 if(min>3)return {error:'입력한 치수가 이 공식 표의 범위를 벗어나거나 너무 멉니다. 제품별 치수표를 확인해 주세요.'};
 const matching=distances.map((v,i)=>v===min?i:-1).filter(i=>i>=0);
 let i=input.fit==='slim'?matching[0]:matching[matching.length-1];
 // Prefer an exact chart value where possible. Roomier preference adds a neighboring fitting option,
 // not an unsupported prediction. Secondary measurements create a check note instead of a body label.
 const best=chart.rows[i],notes=[];
 if(min>0)notes.push('측정값이 표의 사이에 있어 가장 가까운 치수입니다.');
 if(positive(input[secondary])&&rangeDist(Number(input[secondary]),best[secondary])>1)notes.push('허리둘레와 주 치수의 권장 범위가 다릅니다. 실제 제품의 허리·가슴 또는 엉덩이 여유를 함께 확인하세요.');
 if(input.feature==='shoulders'&&input.category==='top')notes.push('어깨가 넓다면 어깨너비와 소매 움직임을 제품 실측표에서 확인하세요.');
 if(input.feature==='long-arms'&&input.category==='top')notes.push('팔 길이가 길다면 소매길이와 전체 기장을 확인하세요.');
 if(input.feature==='hips'&&input.category==='bottom')notes.push('엉덩이 또는 허벅지 여유가 중요하다면 허벅지 단면과 신축성을 확인하세요.');
 if(input.feature==='long-legs'&&input.category==='bottom')notes.push('다리가 길다면 인심 길이와 롱 기장 옵션을 확인하세요.');
 if(positive(input.height))notes.push('입력한 키 '+Number(input.height)+'cm는 기장·소매·인심 확인에만 참고합니다.');
 if(positive(input.weight))notes.push('체중은 사이즈 판정에 사용하지 않습니다. 실제 둘레가 더 직접적인 기준입니다.');
 const alternate=input.fit==='loose'?chart.rows[i+1]:input.fit==='slim'?chart.rows[i-1]:matching.length>1?chart.rows[matching[0]]:null;
 return {chart,best,alternate,primary,notes,approx:min>0||matching.length>1};
}
const nikeLabels=[225,230,235,235,240,240,245,250,255,260,265,270,275,280,285,290,295,300,305,310,315,320,325,330,335,340];
const nikeInches=[8.5,8.6875,8.8125,9,9.1875,9.3125,9.5,9.6875,9.8125,10,10.1875,10.3125,10.5,10.6875,10.8125,11,11.1875,11.3125,11.5,11.6875,11.8125,12,12.1875,12.3125,12.5,12.6875];
const adidasLengths=[221,225,229,233,238,242,246,250,255,259,263,267,271,276,280,284,288,293,297,301,305,310];
export const shoeCharts={
 nike:{name:'나이키',region:'KR 표기 · 성인 남성 차트',source:'https://www.nike.com/kr/size-fit/mens-footwear',rows:nikeLabels.map((label,i)=>({label,foot:Math.round(nikeInches[i]*25.4*10)/10,display:label+' mm',extra:'US 남성 '+(3.5+i*.5)}))},
 adidas:{name:'아디다스',region:'JP 표기 · 성인 공용 차트',source:'https://www.adidas.com/us/help/size_charts/men-shoes',rows:adidasLengths.map((foot,i)=>({label:220+i*5,foot,display:(220+i*5)+' (JP)',extra:'공식 JP 표기'}))},
 nb:{name:'뉴발란스',region:'미국 남성 차트',source:'https://www.newbalance.com/size-guide.html',rows:Array.from({length:25},(_,i)=>({label:200+i*5,foot:200+i*5,display:'US '+(2+i*.5),extra:(200+i*5)/10+' cm 길이 (공식 표)'})) .filter(r=>r.label>=205&&r.label<=320)}
};
const shoeNames={nike:['나이키','nike','나이끼','나이키이'],adidas:['아디다스','adidas','아디다쓰','아디다즈'],nb:['뉴발란스','new balance','newbalance','뉴발']};
export function parseShoeQuery(q){
 const text=String(q).toLowerCase();
 const found=Object.entries(shoeNames).flatMap(([id,names])=>{const at=names.map(n=>text.indexOf(n)).filter(i=>i>=0);return at.length?[{id,at:Math.min(...at)}]:[]}).sort((a,b)=>a.at-b.at);
 const matches=[...text.matchAll(/(?:^|[^0-9])((?:2|3)[0-9]{2})(?=\s*(?:mm|밀리|사이즈|는|가|이|을|로|\s|$|[^0-9]))/g)].map(m=>Number(m[1]));
 if(found.length>=2&&matches.length&&matches[0]>=205&&matches[0]<=340)return {from:found[0].id,to:found[1].id,size:matches[0],query:q};
 return null;
}
export function shoeRecommendation(input){
 const origin=shoeCharts[input.from],target=shoeCharts[input.to];
 if(!target)return {error:'비교할 브랜드를 선택하세요.'};
 const measured=positive(input.foot)?Number(input.foot):null;
 let length=measured,estimate=false,refRange=null;
 if(measured!=null&&(measured<200||measured>340))return {error:'이 성인용 차트가 지원하는 발 길이 범위는 200~340mm입니다.'};
 if(length===null){
  if(!origin)return {error:'현재 신는 브랜드를 선택하세요.'};
  const found=origin.rows.filter(r=>r.label===Number(input.size));
  if(!found.length)return {error:'현재 사이즈가 선택한 브랜드의 공식 차트에 없어요. 실제 발 길이를 mm로 입력하세요.'};
  length=found.reduce((s,r)=>s+r.foot,0)/found.length;estimate=true;
  refRange=[Math.min(...found.map(r=>r.foot)),Math.max(...found.map(r=>r.foot))];
 }
 if(length<target.rows[0].foot-2||length>target.rows.at(-1).foot)return {error:'추천 대상 공식 차트의 범위를 벗어납니다.'};
 // Chart-based initial fit: choose closest measured-size point, with larger size if exactly between.
 const distances=target.rows.map(r=>Math.abs(r.foot-length));
 const min=Math.min(...distances);
 let idx=distances.lastIndexOf(min);
 if(measured!==null){let ceil=target.rows.findIndex(r=>r.foot>=length);if(ceil>=0)idx=ceil;}
 const preferred=target.rows[idx],adjacent=target.rows[idx+1]||null;
 let notes=[];
 if(estimate)notes.push('기존 신발 라벨을 공식 발 길이표에 대입한 추정값입니다. 실제 발 길이를 재면 더 정확합니다.');
 if(input.width==='wide')notes.push('발볼이 넓다면 길이를 무조건 늘리기보다 와이드 모델의 폭과 발가락 공간을 먼저 확인하세요.');
 if(input.width==='narrow')notes.push('발볼이 좁다면 뒤꿈치 고정과 발등 조절이 가능한 모델인지 확인하세요.');
 if(input.fit==='snug')notes.push('딱 맞는 핏을 선호해도 발가락이 눌리지 않는지 확인하세요.');
 if(input.fit==='roomy')notes.push('여유로운 핏을 원한다면 인접 사이즈도 착화해 비교하세요.');
 if(input.use==='running')notes.push('러닝화는 발가락 공간과 뒤꿈치 고정, 제품별 추천 사이즈를 함께 확인하세요.');
 return {origin,target,preferred,adjacent,estimate,length:Math.round(length*10)/10,refRange,notes};
}
export const foods=[
 {id:'maeil-selex',brand:'셀렉스',name:'프로틴 음료 오리지널',category:'음료',amount:190,unit:'mL',protein:12,carb:22,fat:6,sugar:14,region:'한국',source:'https://productguide.maeil.com/products/190ml-a5e15f04'},
 {id:'maeil-soy',brand:'매일두유',name:'오리지널',category:'음료',amount:190,unit:'mL',protein:9,carb:8,fat:4.7,sugar:1.4,region:'한국',source:'https://productguide.maeil.com/products/190ml-653f7000'},
 {id:'maeil-oat',brand:'어메이징 오트',name:'오리지널',category:'음료',amount:190,unit:'mL',protein:2,carb:19,fat:2.4,sugar:2,region:'한국',source:'https://productguide.maeil.com/products/op-180c8246ab74'},
 {id:'maeil-milk',brand:'상하목장',name:'유기농 우유 락토프리',category:'음료',amount:190,unit:'mL',protein:6,carb:6,fat:6.5,sugar:6,region:'한국',source:'https://productguide.maeil.com/products/op-5c140f9eecdd'},
 {id:'maeil-plain',brand:'매일바이오',name:'그릭 요거트 togo 플레인',category:'유제품',amount:120,unit:'g',protein:7,carb:12,fat:5,sugar:8,region:'한국',source:'https://productguide.maeil.com/products/togo-120g'},
 {id:'maeil-honey',brand:'매일바이오',name:'그릭요거트 togo 허니',category:'유제품',amount:120,unit:'g',protein:6,carb:17,fat:4,sugar:12,region:'한국',source:'https://productguide.maeil.com/products/togo'},
 {id:'chobani-plain',brand:'Chobani',name:'그릭 요거트 Nonfat Plain',category:'유제품',amount:170,unit:'g',protein:16,carb:6,fat:0,sugar:6,region:'미국',source:'https://chobani.com/products/yogurt-greek-nonfat-plain-large-size-tub'},
 {id:'chobani-whole',brand:'Chobani',name:'그릭 요거트 Whole Milk Plain',category:'유제품',amount:170,unit:'g',protein:15,carb:7,fat:9,sugar:6,region:'미국',source:'https://chobani.com/products/yogurt-greek-whole-milk-plain-large-size-tub?view=away-from-home'},
 {id:'fairlife',brand:'fairlife',name:'2% Ultra-Filtered Milk',category:'음료',amount:240,unit:'mL',protein:13,carb:6,fat:4.5,sugar:6,region:'미국',source:'https://fairlife.com/ultra-filtered-milk/reduced-fat-2-percent-milk/'},
 {id:'oatly',brand:'Oatly',name:'오리지널 오트밀크',category:'음료',amount:240,unit:'mL',protein:3,carb:16,fat:5,sugar:null,region:'미국',source:'https://www.oatly.com/en-us/products/oatmilk/oatmilk-32-oz'},
 {id:'starkist',brand:'StarKist',name:'Chunk Light Tuna in Water (5 oz)',category:'통조림',amount:113,unit:'g',protein:20,carb:0,fat:.5,sugar:null,region:'미국 · 물기 제거',source:'https://starkist.com/product/chunk-light-tuna-in-water-can/'},
 {id:'house-tofu',brand:'House Foods',name:'Soon Tofu (순두부)',category:'두부·콩',amount:85,unit:'g',protein:4,carb:2,fat:2.5,sugar:0,region:'미국',source:'https://www.house-foods.com/products/specialty/specialty-tofu/soon-tofu-%28extra-soft-tofu%29'},
 {id:'barilla-plus',brand:'Barilla',name:'Protein+ 스파게티 (건면)',category:'곡물·면',amount:100,unit:'g',protein:20,carb:63,fat:1.7,sugar:1.7,region:'글로벌 · 건면 100g',source:'https://www.barilla.com/global/products/pasta/protein-plus/spaghetti-protein-plus'},
 {id:'barilla-classic',brand:'Barilla',name:'클래식 스파게티 (건면)',category:'곡물·면',amount:100,unit:'g',protein:12.8,carb:70.9,fat:2,sugar:3.5,region:'UAE · 건면 100g',source:'https://www.barilla.com/uae/products/pasta/classic-blue-box/spaghetti'},
 {id:'skippy',brand:'SKIPPY',name:'Creamy 피넛버터',category:'견과류·스프레드',amount:32,unit:'g',protein:7,carb:6,fat:16,sugar:3,region:'미국',source:'https://www.peanutbutter.com/product/creamy-peanut-butter/'},
 {id:'dongwon',brand:'동원참치',name:'라이트 스탠다드 (135g)',category:'통조림',amount:135,unit:'g',protein:25,carb:null,fat:null,sugar:null,region:'한국 · 공개된 단백질만',source:'https://www.dongwon.com/kr/media/2541'}
];
export const nutritionInitial=()=>({query:'',category:'all',basis:'g100',proteinMin:'',proteinMax:'',carbMin:'',carbMax:'',fatMin:'',fatMax:'',sort:'name'});
export function nutrient(food,key,basis){
 const v=food[key]; if(v===null||v===undefined)return null;
 if(basis==='serving')return v;
 const unit=basis==='ml100'?'mL':'g';
 if(food.unit!==unit)return null;
 return Math.round(v*100/food.amount*100)/100;
}
export function nutritionResults(input,items=foods){
 const keys=['protein','carb','fat'];
 const errors=keys.filter(key=>input[key+'Min']!==''&&input[key+'Max']!==''&&Number(input[key+'Min'])>Number(input[key+'Max']));
 if(errors.length)return {error:'최소 함량은 최대 함량보다 클 수 없어요.',rows:[]};
 const q=String(input.query||'').toLowerCase().trim();
 const rows=items.map(f=>({...f,values:Object.fromEntries(keys.map(k=>[k,nutrient(f,k,input.basis)]))})).filter(f=>
 (input.basis==='serving'||(input.basis==='g100'&&f.unit==='g')||(input.basis==='ml100'&&f.unit==='mL'))&&
 (input.category==='all'||f.category===input.category)&&(!q||[f.brand,f.name,f.category,f.region].join(' ').toLowerCase().includes(q))&&
 keys.every(k=>{const min=input[k+'Min'],max=input[k+'Max'],v=f.values[k];return ((min===''||min===undefined||min===null)||(v!==null&&v>=Number(min)))&&((max===''||max===undefined||max===null)||(v!==null&&v<=Number(max)))})
 );
 rows.sort((a,b)=>input.sort==='protein'?(b.values.protein??-1)-(a.values.protein??-1):input.sort==='carb'?(a.values.carb??Infinity)-(b.values.carb??Infinity):input.sort==='fat'?(a.values.fat??Infinity)-(b.values.fat??Infinity):a.brand.localeCompare(b.brand,'ko'));
 return {rows};
}
export function parseNutritionQuery(q){
 const input=nutritionInitial();let found=false;
 const map={단백질:'protein',탄수화물:'carb',탄수:'carb',지방:'fat'};
 const s=String(q);
 const re=/(단백질|탄수화물|탄수|지방)(?:이|은|는|함량)?\s*(\d+(?:\.\d+)?)\s*(?:g|그램)?\s*(이상|이하|초과|미만)?/gi;
 for(const m of s.matchAll(re)){found=true;const k=map[m[1]];input[k+(/이하|미만/.test(m[3]||'')?'Max':'Min')]=m[2];}
 if(!found)return null;
 input.basis=/100\s*(?:ml|mL|밀리)/i.test(s)||/(음료|두유|우유)/.test(s)?'ml100':/1\s*(?:회|팩|개)|한\s*(?:팩|개)/.test(s)?'serving':'g100';
 const category=[['요거트','유제품'],['두부','두부·콩'],['참치','통조림'],['스파게티','곡물·면'],['라면','곡물·면'],['음료','음료'],['우유','음료'],['두유','음료']].find(([kw])=>s.includes(kw));
 if(category)input.category=category[1];return input;
}
