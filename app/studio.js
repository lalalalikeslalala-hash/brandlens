import {apparelCharts,shoeCharts,apparelRecommendation,shoeRecommendation,formatRange,foods,nutritionInitial,nutritionResults,parseShoeQuery,parseNutritionQuery} from './personal.js';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const opt=(values,current)=>values.map(([v,label])=>'<option value="'+esc(v)+'" '+(v===current?'selected':'')+'>'+esc(label)+'</option>').join('');
const select=(key,label,values,value,section)=>'<label class="studio-field"><span>'+esc(label)+'</span><select name="'+key+'" data-studio="'+section+'" data-key="'+key+'">'+opt(values,value)+'</select></label>';
const input=(key,label,value,placeholder,section,extra='')=>'<label class="studio-field"><span>'+esc(label)+'</span><input name="'+key+'" data-studio="'+section+'" data-key="'+key+'" value="'+esc(value)+'" placeholder="'+esc(placeholder)+'" '+extra+'></label>';
const button=(label,act,attrs='',classes='')=>'<button type="button" class="btn '+classes+'" data-act="'+act+'" '+attrs+'>'+esc(label)+'</button>';
const formButton=label=>'<button type="submit" class="btn primary studio-submit">'+esc(label)+'</button>';
const sourceLink=(url,label='공식 치수표')=>'<a class="source-link" href="'+esc(url)+'" target="_blank" rel="noreferrer">'+esc(label)+' ↗</a>';
const initialApparel=()=>({brand:'nike',chart:'men',category:'top',height:'',weight:'',chest:'',waist:'',hip:'',feature:'none',fit:'regular'});
const initialShoe=()=>({query:'',from:'nike',size:'275',to:'adidas',foot:'',width:'normal',fit:'normal',use:'daily'});
export const studio={tab:'apparel',apparel:initialApparel(),shoe:initialShoe(),nutrition:nutritionInitial(),appResult:null,shoeResult:null,nutritionResult:null,showAll:false,customFoods:[]};
export const studioNames={fit:'핏 스튜디오',nutrition:'영양성분 찾기'};
export const studioShortcuts=()=>'<section class="studio-launchers" aria-label="맞춤 탐색 도구"><button class="launcher fit-launch" data-act="studio-open" data-studio-page="fit" data-tab="apparel"><span class="launcher-icon">✦</span><span><strong>나에게 딱 맞는 옷</strong><small>신체 치수로 사이즈 추천</small></span><span class="launcher-next" aria-hidden="true">›</span></button><button class="launcher shoe-launch" data-act="studio-open" data-studio-page="fit" data-tab="shoe"><span class="launcher-icon">↔</span><span><strong>신발 사이즈 변환</strong><small>나이키 275 → 아디다스?</small></span><span class="launcher-next" aria-hidden="true">›</span></button><button class="launcher nutrition-launch" data-act="studio-open" data-studio-page="nutrition"><span class="launcher-icon">≋</span><span><strong>영양성분으로 찾기</strong><small>단백질·탄수화물·지방 비교</small></span><span class="launcher-next" aria-hidden="true">›</span></button></section>';
export function renderFit(){
 return '<div class="studio-hero fit-hero"><div><div class="studio-overline">FIT STUDIO</div><h1>나에게 <span>딱 맞는 핏.</span></h1><p>실제 신체 치수와 브랜드 공식 사이즈표를 비교해 구매 전 확인하세요.</p></div><div class="studio-orb" aria-hidden="true"><span>FIT</span><small>YOUR SIZE</small></div></div>'+
 '<div class="studio-tabs" role="tablist" aria-label="핏 추천 종류">'+button('옷 사이즈 추천','studio-tab','data-tab="apparel" role="tab" aria-selected="'+(studio.tab==='apparel')+'"',studio.tab==='apparel'?'active':'')+button('신발 사이즈 변환','studio-tab','data-tab="shoe" role="tab" aria-selected="'+(studio.tab==='shoe')+'"',studio.tab==='shoe'?'active':'')+'</div>'+
 (studio.tab==='apparel'?renderApparel():renderShoe())+
 '<div class="studio-disclaimer"><strong>개인정보 보호</strong> · 입력한 치수는 현재 페이지 메모리에서만 계산되며 서버 전송이나 저장을 하지 않습니다. 추천은 공식표를 비교하는 규칙 기반 기능으로 생성형 AI가 아닌 참고 정보입니다.</div>';
}
function renderApparel(){
 const a=studio.apparel,c=apparelCharts[a.brand+'-'+a.chart+'-'+a.category];
 const brandOpts=[['nike','나이키'],['adidas','아디다스'],['hm','H&M']];
 const features=a.category==='top'?[['none','특별한 특징 없음'],['shoulders','어깨가 넓은 편'],['long-arms','팔이 긴 편']]:[['none','특별한 특징 없음'],['hips','엉덩이·허벅지 여유 필요'],['long-legs','다리가 긴 편']];
 return '<div class="studio-grid"><section class="panel studio-panel"><div class="studio-panel-head"><div><h2>신체 치수 입력</h2><p>실제 둘레를 재면 더 정확해요.</p></div>'+button('예시 채우기','studio-example','data-tab="apparel"','small')+'</div><form id="apparel-form" class="studio-form">'+
 '<div class="studio-form-row">'+select('brand','브랜드',brandOpts,a.brand,'apparel')+select('chart','제품 사이즈표',[['men','남성용'],['women','여성용']],a.chart,'apparel')+'</div>'+
 '<div class="studio-form-row">'+select('category','의류 종류',[['top','상의 · 티셔츠/셔츠'],['bottom','하의 · 바지/쇼츠']],a.category,'apparel')+select('fit','선호 핏',[['slim','슬림핏'],['regular','레귤러핏'],['loose','루즈핏']],a.fit,'apparel')+'</div>'+
 (c?'<div class="source-note">사용 표: '+esc(c.region)+' · '+sourceLink(c.source)+'</div>':'<div class="notice">이 브랜드의 선택한 제품 유형에 대한 검증된 표는 아직 없어요.</div>')+
 '<div class="studio-form-row">'+input('height','키 (cm · 선택)',a.height,'예: 175','apparel','type="number" inputmode="decimal" min="100" max="230" step="0.1"')+input('weight','체중 (kg · 선택)',a.weight,'예: 70','apparel','type="number" inputmode="decimal" min="20" max="250" step="0.1"')+'</div>'+
 '<div class="studio-form-row">'+(a.category==='top'?input('chest','가슴둘레 (cm · 필수)',a.chest,'예: 97','apparel','type="number" inputmode="decimal" min="40" max="220" step="0.1" required'):input('hip','엉덩이둘레 (cm · 필수)',a.hip,'예: 98','apparel','type="number" inputmode="decimal" min="40" max="220" step="0.1" required'))+input('waist','허리둘레 (cm · 선택)',a.waist,'예: 82','apparel','type="number" inputmode="decimal" min="30" max="220" step="0.1"')+'</div>'+
 select('feature','신체 특징',features,a.feature,'apparel')+
 '<p class="field-help">상의는 가슴둘레, 하의는 엉덩이둘레를 중심으로 계산합니다. 키는 기장 참고, 체중은 사이즈 판정에 사용하지 않아요.</p>'+formButton('내 사이즈 찾기')+
 '<button class="text-btn" type="button" data-act="studio-reset" data-tab="apparel">입력 초기화</button></form></section>'+
 '<section class="studio-result panel" id="fit-result">'+(studio.appResult?appResultMarkup(studio.appResult):resultPlaceholder('추천 사이즈가 여기에 표시됩니다','브랜드, 옷 종류, 신체 치수를 입력하세요.','S / M / L'))+'</section></div>';
}
function resultPlaceholder(title,desc,big){return '<div class="result-placeholder"><div class="placeholder-glow">'+esc(big)+'</div><h2>'+esc(title)+'</h2><p>'+esc(desc)+'</p></div>'}
function appResultMarkup(result){
 if(result.error)return '<div class="studio-empty"><h2>치수 확인이 필요해요</h2><p>'+esc(result.error)+'</p></div>';
 const {chart,best,alternate,primary,notes}=result;
 return '<div class="studio-result-hero"><div class="studio-overline">RECOMMENDED SIZE</div><div class="size-value">'+esc(best.size)+'</div><strong>'+esc(chart.name+' · '+chart.region)+'</strong><span class="fit-status">'+(result.approx?'표 경계에 가까운 참고 사이즈':'공식표 범위에 해당하는 사이즈')+'</span></div><div class="studio-result-body"><h3>어떤 근거로 추천하나요?</h3><div class="measurement-pair"><div><small>'+ (primary==='chest'?'가슴둘레':'엉덩이둘레')+'</small><strong>'+esc(formatRange(best[primary]))+'</strong></div><div><small>허리둘레</small><strong>'+esc(formatRange(best.waist))+'</strong></div></div>'+
 (alternate&&alternate.size!==best.size?'<div class="fit-note"><strong>비교 후보 '+esc(alternate.size)+'</strong><p>선호하는 핏과 제품의 실제 단면 치수를 기준으로 함께 확인하세요.</p></div>':'')+
 '<ul class="result-notes">'+notes.map(x=>'<li>'+esc(x)+'</li>').join('')+'<li>브랜드·상품·소재별 치수와 여유분이 다를 수 있으므로 구매 전 제품 상세 사이즈표를 확인하세요.</li></ul>'+sourceLink(chart.source,'공식 사이즈표 보기')+'</div>';
}
function getShoeSizes(from){
 const rows=shoeCharts[from]?.rows||[];
 return [...new Set(rows.map(x=>String(x.label)))].map(v=>[v,v+' mm/표기 길이']);
}
function renderShoe(){
 const a=studio.shoe;
 const choices=Object.entries(shoeCharts).map(([id,c])=>[id,c.name]);
 return '<div class="studio-grid"><section class="panel studio-panel"><div class="studio-panel-head"><div><h2>사이즈 변환</h2><p>잘 맞는 신발을 기준으로 찾아보세요.</p></div>'+button('예시 채우기','studio-example','data-tab="shoe"','small')+'</div><form id="shoe-query-form" class="studio-quickform"><label class="studio-field"><span>자연어로 질문하기</span><input data-studio="shoe" data-key="query" name="query" value="'+esc(a.query)+'" placeholder="나이키 275는 딱 맞는데 아디다스는?" autocomplete="off"></label>'+formButton('질문 분석')+'</form><form id="shoe-form" class="studio-form">'+
 '<div class="studio-form-row">'+select('from','현재 브랜드',choices,a.from,'shoe')+select('size','현재 사이즈 (브랜드 표기)',getShoeSizes(a.from),String(a.size),'shoe')+'</div>'+
 '<div class="studio-form-row">'+select('to','추천받을 브랜드',choices,a.to,'shoe')+input('foot','실제 발 길이 (mm · 선택)',a.foot,'예: 267','shoe','type="number" inputmode="decimal" min="200" max="340" step="0.1"')+'</div>'+
 '<div class="source-note">성인 남성/공용 기준표 · 실제 발 길이를 입력하면 기존 사이즈보다 우선 적용합니다.</div>'+
 '<div class="studio-form-row">'+select('width','발볼',[['normal','보통'],['wide','넓은 편'],['narrow','좁은 편']],a.width,'shoe')+select('fit','선호 핏',[['normal','보통'],['snug','딱 맞게'],['roomy','여유 있게']],a.fit,'shoe')+'</div>'+
 select('use','사용 목적',[['daily','일상 · 스니커즈'],['running','러닝'],['walking','장시간 걷기']],a.use,'shoe')+formButton('추천 사이즈 계산')+'<button type="button" class="text-btn" data-act="studio-reset" data-tab="shoe">입력 초기화</button></form></section><section class="panel studio-result" id="fit-result">'+(studio.shoeResult?shoeResultMarkup(studio.shoeResult):resultPlaceholder('내 신발 사이즈를 변환해 보세요','현재 잘 맞는 브랜드와 사이즈를 선택하세요.','275'))+'</section></div>';
}
function shoeResultMarkup(r){
 if(r.error)return '<div class="studio-empty"><h2>사이즈 확인이 필요해요</h2><p>'+esc(r.error)+'</p></div>';
 return '<div class="studio-result-hero shoe-result"><div class="studio-overline">SIZE MATCH</div><div class="size-value shoe-value">'+esc(r.preferred.display)+'</div><strong>'+esc(r.target.name+' · '+r.target.region)+'</strong><span class="fit-status">'+(r.estimate?'기존 라벨 기반 추정':'실측 발 길이 기준')+'</span></div>'+
 '<div class="studio-result-body"><h3>추천 계산 근거</h3><div class="measurement-pair"><div><small>'+(r.estimate?'추정 발 길이':'실측 발 길이')+'</small><strong>'+esc(r.length)+' mm</strong></div><div><small>대상 표의 발 길이</small><strong>'+esc(r.preferred.foot)+' mm</strong></div></div>'+
 '<div class="fit-note"><strong>'+esc(r.preferred.extra)+'</strong><p>'+ (r.adjacent?'인접 사이즈 '+esc(r.adjacent.display)+'도 실제 착화할 때 확인해 보세요.':'이 표에서는 다음 인접 사이즈 정보가 없습니다.')+'</p></div>'+
 '<ul class="result-notes">'+r.notes.map(x=>'<li>'+esc(x)+'</li>').join('')+'<li>신발별 발볼·라스트·재질이 다르므로 브랜드 표만으로 맞음을 보장할 수 없습니다.</li></ul><div class="source-note">'+(r.origin?sourceLink(r.origin.source,r.origin.name+' 공식표')+' · ':'')+sourceLink(r.target.source,r.target.name+' 공식표')+'</div></div>';
}
const nutritionCats=[['all','전체'],...Array.from(new Set(foods.map(f=>f.category))).map(k=>[k,k])];
const nutrientLabels={protein:'단백질',carb:'탄수화물',fat:'지방'};
function nutrientInputs(k,se){
 const n=studio.nutrition;
 return '<div class="nutrition-nutrient"><div class="nutrient-label"><span class="nutrient-dot '+k+'"></span><strong>'+nutrientLabels[k]+'</strong><small>g</small></div><div class="macro-range">'+input(k+'Min',nutrientLabels[k]+' 최소',n[k+'Min'],'제한 없음',se,'type="number" inputmode="decimal" min="0" step="0.1" max="300"')+'<span class="range-dash">~</span>'+input(k+'Max',nutrientLabels[k]+' 최대',n[k+'Max'],'제한 없음',se,'type="number" inputmode="decimal" min="0" step="0.1" max="300"')+'</div></div>';
}
export function renderNutrition(){
 const n=studio.nutrition,result=studio.nutritionResult||nutritionResults(n,[...foods,...studio.customFoods]);
 const basisText=n.basis==='g100'?'100g당':n.basis==='ml100'?'100mL당':'표시된 1회 제공량당';
 return '<div class="studio-hero nutrition-hero"><div><div class="studio-overline">NUTRITION LAB</div><h1>원하는 성분, <span>한눈에 비교.</span></h1><p>제품별 영양성분표에서 단백질·탄수화물·지방 함량 조건에 맞는 식품을 찾으세요.</p></div><div class="studio-orb" aria-hidden="true"><span>P · C</span><small>LABEL CHECK</small></div></div>'+
 '<div class="notice live"><strong>실제 제조사 영양정보</strong><span>공식 제품 라벨의 수치를 사용합니다. 함량 비교 도구이며 특정 식단이나 섭취량을 권장하지 않습니다.</span></div>'+
 '<div class="studio-grid nutrition-grid"><section class="panel studio-panel"><div class="studio-panel-head"><div><h2>영양성분 필터</h2><p>표시 단위와 원하는 범위를 정하세요.</p></div>'+button('초기화','studio-reset','data-tab="nutrition"','small')+'</div><form id="nutrition-form" class="studio-form">'+
 input('query','제품·브랜드 검색',n.query,'예: 매일바이오','nutrition','type="search"')+
 select('basis','비교 기준',[['g100','고형 식품 · 100g당'],['ml100','음료 · 100mL당'],['serving','제품별 1회 제공량']],n.basis,'nutrition')+select('category','식품 분류',nutritionCats,n.category,'nutrition')+
 ['protein','carb','fat'].map(k=>nutrientInputs(k,'nutrition')).join('')+
 '<p class="field-help">조건을 비우면 해당 성분의 제한이 없습니다. 미공개 값은 조건을 만족한 것으로 보지 않아요.</p>'+formButton('조건에 맞는 식품 찾기')+'</form><button class="btn custom-nutrition-btn" data-act="nutrition-custom">＋ 내 제품 라벨 추가</button><p class="field-help">다른 제품은 직접 라벨의 영양성분을 입력해 비교할 수 있습니다.</p></section>'+
 '<section class="nutrition-results"><div class="result-head"><div><h2>검색 결과 <span class="muted">'+result.rows.length+'개</span></h2><p>'+basisText+' · 제품 라벨 수치</p></div><select class="sort-control" data-studio="nutrition" data-key="sort" aria-label="영양성분 정렬">'+opt([['name','브랜드명순'],['protein','단백질 높은 순'],['carb','탄수화물 낮은 순'],['fat','지방 낮은 순']],n.sort)+'</select></div>'+
 (result.error?'<div class="empty-panel"><strong>'+esc(result.error)+'</strong></div>':!result.rows.length?'<div class="empty-panel"><strong>조건과 일치하는 제품이 없어요.</strong>조건을 조정하거나 다른 제품을 추가하세요.</div>':'<div class="nutrition-cards">'+result.rows.map(f=>foodCard(f,n.basis)).join('')+'</div>')+
 '<p class="studio-disclaimer">100g/100mL는 공식 라벨 제공량에서 환산한 값입니다. 고형 식품과 음료는 별도로 비교하며 건면/조리 후 값, 국가별 탄수화물 표시 기준, 제조 변경에 따라 값이 달라질 수 있습니다. 알레르기·성분은 반드시 포장지에서 확인하세요.</p></section></div>';
}
function foodCard(f,basis){
 const base=basis==='serving'?f.amount+f.unit+' 제공량':basis==='g100'?'100g 기준':'100mL 기준';
 const letter=f.brand.slice(0,2);
 return '<article class="food-card panel" data-act="food-detail" data-id="'+esc(f.id)+'"><div class="food-head"><span class="food-mark">'+esc(letter)+'</span><div><div class="food-brand">'+esc(f.brand)+'</div><h3><button class="food-title-button" data-act="food-detail" data-id="'+esc(f.id)+'">'+esc(f.name)+'</button></h3><span class="muted">'+esc(f.category)+' · '+esc(f.region)+'</span></div><span class="food-source-badge">'+(f.custom?'직접 입력':'공식 라벨')+'</span></div>'+
 '<div class="food-macros">'+['protein','carb','fat'].map(k=>'<div class="macro-box '+k+'"><span>'+nutrientLabels[k]+'</span><strong>'+ (f.values[k]===null?'—':Number(f.values[k].toFixed(1))+'<small>g</small>')+'</strong></div>').join('')+'</div><div class="food-footer"><span>'+esc(base)+' · 라벨 '+f.amount+esc(f.unit)+'</span>'+button('상세 보기','food-detail','data-id="'+esc(f.id)+'"','small')+(f.custom?button('삭제','nutrition-delete','data-id="'+esc(f.id)+'"','small danger'):sourceLink(f.source,'원본 영양표'))+'</div></article>';
}
export function renderCustomFood(){
 return '<p class="muted">포장지 영양성분표에 적힌 제공량과 성분을 그대로 입력하세요. 값은 현재 브라우저 세션에서만 임시 비교되며 공식 검증 데이터와 구분합니다.</p><form id="custom-food-form" class="studio-form">'+
 '<div class="studio-form-row">'+input('brand','브랜드','','예: 브랜드명','custom','required maxlength="50"')+input('name','제품 이름','','예: 제품명','custom','required maxlength="80"')+'</div>'+
 '<div class="studio-form-row">'+input('amount','라벨 제공량','','예: 150','custom','type="number" min="1" max="5000" step="0.1" required')+select('unit','단위',[['g','g (고형)'],['mL','mL (음료)']],'g','custom')+'</div>'+
 select('category','분류',nutritionCats.filter(c=>c[0]!=='all'),'유제품','custom')+
 ['protein','carb','fat'].map(k=>input(k,nutrientLabels[k]+' (g)','','미공개면 비움','custom','type="number" min="0" max="5000" step="0.1"')).join('')+
 formButton('비교 목록에 추가')+'</form>';
}
export function studioInput(section,key,value){
 if(!['apparel','shoe','nutrition'].includes(section)||!(key in studio[section]))return false;
 studio[section][key]=value;
 if(section==='apparel')studio.appResult=null;
 if(section==='shoe')studio.shoeResult=null;
 if(section==='nutrition'){studio.nutritionResult=null;}
 return true;
}
export function studioChange(section,key,value){
 if(!studioInput(section,key,value))return false;
 if(section==='shoe'&&key==='from'){const valid=getShoeSizes(value).map(x=>x[0]);if(!valid.includes(String(studio.shoe.size)))studio.shoe.size=valid[Math.floor(valid.length/2)]}
 if(section==='apparel'&&key==='category')studio.apparel.feature='none';
 return ['brand','chart','category','from','basis','sort'].includes(key);
}
export function studioSubmit(section){
 if(section==='apparel')studio.appResult=apparelRecommendation(studio.apparel);
 if(section==='shoe')studio.shoeResult=shoeRecommendation(studio.shoe);
 if(section==='shoe-query'){
  const p=parseShoeQuery(studio.shoe.query);
  if(!p){studio.shoeResult={error:'예: 나이키 275는 딱 맞는데 아디다스는 몇 사이즈? 브랜드 2개와 현재 mm 표기를 입력하세요.'};return;}
  Object.assign(studio.shoe,p,{foot:''});studio.shoeResult=shoeRecommendation(studio.shoe);
 }
 if(section==='nutrition')studio.nutritionResult=nutritionResults(studio.nutrition,[...foods,...studio.customFoods]);
}
export function studioExample(tab){
 if(tab==='apparel'){studio.apparel={...initialApparel(),height:'175',weight:'70',chest:'97',waist:'82',feature:'shoulders'};studioSubmit('apparel')}
 if(tab==='shoe'){studio.shoe={...initialShoe(),query:'나이키 275는 딱 맞는데 아디다스는 몇 사이즈?'};studioSubmit('shoe-query')}
}
export function studioReset(tab){
 if(tab==='apparel'){studio.apparel=initialApparel();studio.appResult=null}
 if(tab==='shoe'){studio.shoe=initialShoe();studio.shoeResult=null}
 if(tab==='nutrition'){studio.nutrition=nutritionInitial();studio.nutritionResult=null}
}
export function studioQuery(q){
 const shoe=parseShoeQuery(q);
 if(shoe){studio.tab='shoe';Object.assign(studio.shoe,shoe,{foot:''});studioSubmit('shoe');return 'fit'}
 const food=parseNutritionQuery(q);
 if(food){studio.nutrition=food;studioSubmit('nutrition');return 'nutrition'}
 return null;
}
export function addCustomFood(form){
 const f=Object.fromEntries(new FormData(form));
 const amount=Number(f.amount);
 const values=Object.fromEntries(['protein','carb','fat'].map(k=>[k,f[k]===''?null:Number(f[k])]));
 if(!f.brand.trim()||!f.name.trim()||!Number.isFinite(amount)||amount<=0)return '제품 이름과 제공량을 정확히 입력하세요.';
 if(Object.values(values).every(v=>v===null))return '적어도 하나의 성분을 입력하세요.';
 if(Object.values(values).some(v=>v!==null&&(!Number.isFinite(v)||v<0||(f.unit==='g'&&v>amount))))return '입력한 영양성분과 제공량을 확인하세요.';
 studio.customFoods.push({id:'custom-'+Date.now(),name:f.name,brand:f.brand,category:f.category,amount,unit:f.unit,region:'사용자 입력 · 미검증',custom:true,...values});studio.nutrition={...nutritionInitial(),basis:f.unit==='g'?'g100':'ml100',query:f.name};studio.nutritionResult=null;return null;
}
