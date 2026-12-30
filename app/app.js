import {groups,brands,rows,defaultWeights} from './data.js';
import {normalize,parseQuery,similarity,searchRelevance,score,saleScore,filterRows,emptyFilters} from './logic.js';
import {studio,studioNames,studioShortcuts,renderFit,renderNutrition,renderCustomFood,studioInput,studioChange,studioSubmit,studioExample,studioReset,studioQuery,addCustomFood} from './studio.js';
import {renderBrandDetail,brandDetailActions,renderFoodDetail,lookupFood} from './detail.js';

const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>Number(n).toLocaleString('ko-KR');
const money=n=>n==null?'미공개':fmt(n)+'원';
const shortNum=n=>n==null?'—':n>=10000?(n/10000).toFixed(1).replace(/\.0$/,'')+'만':fmt(n);
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('brandlens-'+key))??fallback}catch{return fallback}};
const put=(key,data)=>{try{localStorage.setItem('brandlens-'+key,JSON.stringify(data))}catch{}};
const pref=read('theme',null);
let theme=pref==='dark'||pref==='light'?pref:(window.matchMedia?.('(prefers-color-scheme: dark)').matches?'dark':'light');
function applyTheme(){document.documentElement.dataset.theme=theme;document.querySelector('meta[name=theme-color]')?.setAttribute('content',theme==='dark'?'#10131e':'#f2f3f9')}
applyTheme();
let lastPage='';
const state={page:'home',mode:'demo',q:'',draft:'',group:'all',sub:'',brandId:'',sort:'relevance',filters:emptyFilters(),weights:read('weights',defaultWeights),favorites:read('favorites',[]),compare:[],limit:12};
if(!Array.isArray(state.weights)||state.weights.length!==4||state.weights.some(w=>!Number.isFinite(w)||w<0||w>100))state.weights=[...defaultWeights];
if(!Array.isArray(state.favorites))state.favorites=[];
state.favorites=[...new Set(state.favorites)].filter(id=>rows.some(r=>r.id===id));
const live={key:'',configured:false,lang:'ko',query:'',category:'',categories:[],entities:[],rankings:null,overview:null,status:'',busy:false,cache:new Map(),minRankScore:0,categoryFilter:'',compare:[]};
let modal=null,toastTimer;
let modalLock=null, modalKey='', lastActionFocus=null;
const navItems=[['home','⌂','탐색'],['fit','✦','핏 추천'],['nutrition','≋','영양성분'],['compare','⇄','비교'],['favorites','♡','관심 브랜드'],['live','◈','실제 데이터']];
const mark=row=>'<span class="brand-mark" style="background:'+esc(row.color||'#397b68')+'">'+esc(String(row.en||row.name||'?').replace(/[^a-zA-Z0-9가-힣]/g,'').slice(0,2).toUpperCase())+'</span>';
const logo=()=>'<a class="logo" href="/" data-act="page" data-page="home"><span class="logo-mark" aria-hidden="true"></span><span class="logo-text">BrandLens<small>SMART BRAND DISCOVERY</small></span></a>';
const btn=(title,act,attrs='',classes='')=>'<button type="button" class="btn '+classes+'" data-act="'+act+'" '+attrs+'>'+title+'</button>';
const nav=()=>navItems.map(([page,icon,name])=>'<button class="nav-btn '+(state.page===page?'active':'')+'" data-act="page" data-page="'+page+'"><span class="nav-icon" aria-hidden="true">'+icon+'</span><span class="label-text">'+name+'</span>'+(page==='favorites'&&state.favorites.length?'<span class="count-badge">'+state.favorites.length+'</span>':'')+'</button>').join('');
function ring(value,label='종합 점수'){
 return '<div class="score-ring" style="--p:'+Math.max(0,Math.min(100,value??0))+'" aria-label="'+esc(label)+' '+(value??'미공개')+'"><div class="score-inner">'+(value==null?'—':Number(value).toFixed(1).replace(/\.0$/,''))+'<small>'+esc(label)+'</small></div></div>';
}
function notice(real=false){
 return real?'<div class="notice live"><strong>실제 GenRank 데이터</strong><span>AI 노출 순위만 제공합니다. 소비자 평점·판매량·가격은 별도 검증 출처가 없으므로 미공개로 표시합니다.</span></div>':'<div class="notice"><strong>시연용 데이터</strong><span>브랜드 이름은 실제이지만 아래 점수·평점·판매량·가격은 모두 가상의 예시입니다. 실제 구매 판단에 사용하지 마세요.</span></div>';
}
const labels={home:'브랜드 탐색',compare:'브랜드 비교',favorites:'관심 브랜드',live:'GenRank 실제 데이터',...studioNames};
function render(){
 const mode=state.page==='live',isStudio=state.page==='fit'||state.page==='nutrition';
 const transition=lastPage!==state.page?' page-enter':'';lastPage=state.page;
 $('#app').innerHTML='<div class="app-shell"><aside class="sidebar">'+logo()+'<nav class="nav" aria-label="메인 메뉴"><div class="nav-label">메뉴</div>'+nav()+'</nav><div class="sidebar-bottom"><div class="mode-card"><h4>데이터 연결</h4><p>GenRank API로 AI 추천 순위를 실시간으로 조회하세요.</p>'+btn('API 설정','settings','','primary small')+'</div><div class="side-foot">AI 지표 출처<br><a href="https://www.genrank.com/data" target="_blank" rel="noreferrer">GenRank.com</a><br>BrandLens · 공모전 프로토타입</div></div></aside><main class="main"><header class="topbar">'+logo()+'<div class="breadcrumb">BrandLens / '+labels[state.page]+'</div><div class="top-actions"><span class="pill '+(isStudio||mode&&live.key||mode&&live.configured?'live':'demo')+'"><span class="dot"></span>'+((mode&&(live.key||live.configured))?'API 연결 모드':mode?'API 연결 필요':isStudio?'맞춤 도구':'데모 모드')+'</span>'+btn(theme==='dark'?'☀':'☾','toggle-theme','aria-label="'+(theme==='dark'?'라이트 모드로 전환':'다크 모드로 전환')+'" title="'+(theme==='dark'?'라이트 모드':'다크 모드')+'"','theme-toggle icon')+btn('⚙ 설정','settings','','small')+'</div></header><div class="main-inner'+transition+'">'+(state.page==='home'?renderHome():state.page==='compare'?renderCompare():state.page==='favorites'?renderFavorites():state.page==='fit'?renderFit():state.page==='nutrition'?renderNutrition():renderLive())+'</div></main></div><nav class="mobile-nav" aria-label="모바일 메뉴">'+nav()+'</nav>'+renderTray();
 if(modal)renderModal();
}
function renderHome(){
 const matches=filterRows(rows,state);
 const parsed=parseQuery(state.q), filterCount=Object.values({...state.filters,...parsed.filters}).filter(Boolean).length;
 const selectedGroup=groups.find(g=>g.id===state.group);
 const selectedBrand=brands.find(b=>b.id===state.brandId);
 const summary=[selectedBrand?.name,state.q?'“'+state.q+'”':null,state.sub||null,filterCount?filterCount+'개 필터':null].filter(Boolean);
 return '<section class="hero"><div class="eyebrow"><span class="dot" style="background:#ccf66c"></span> 브랜드를 보는 새로운 기준</div><h1>당신에게 맞는 브랜드를<br><span>더 똑똑하게.</span></h1><p>AI 추천도, 평균 평점, 판매량과 가격을 제품 분야별로 비교하세요.</p><form id="search-form" class="search-shell"><span class="search-icon" aria-hidden="true">⌕</span><input id="search" type="search" autocomplete="off" aria-label="브랜드 또는 조건 검색" placeholder="브랜드, 제품, 사이즈, 영양성분 검색" value="'+esc(state.draft||state.q)+'"><button type="button" class="clear" data-act="clear-query" aria-label="검색어 지우기">×</button><button class="btn" type="submit">검색</button><div class="suggestions" id="suggestions"></div></form><div class="search-hints"><span>추천 검색</span>'+['나이키이','평점 4.5 이상 러닝화','나이키 275 아디다스 사이즈','단백질 10g 이상'].map(x=>'<button data-act="query" data-q="'+esc(x)+'">'+esc(x)+'</button>').join('')+'</div></section>'+
 studioShortcuts()+notice()+'<section><div class="section-heading"><h2>무엇을 찾아볼까요?</h2><span class="muted">'+brands.length+'개 브랜드 · '+rows.length+'개 분야별 평가</span></div><div class="category-strip">'+groups.map(g=>'<button class="category '+(state.group===g.id?'active':'')+'" data-act="group" data-group="'+g.id+'"><span class="category-symbol" aria-hidden="true">'+g.symbol+'</span>'+g.name+'</button>').join('')+'</div>'+
 (selectedGroup?.subs.length?'<div class="sub-strip"><button class="chip '+(!state.sub?'active':'')+'" data-act="sub" data-sub="">'+selectedGroup.name+' 전체</button>'+selectedGroup.subs.map(sub=>'<button class="chip '+(state.sub===sub?'active':'')+'" data-act="sub" data-sub="'+esc(sub)+'">'+esc(sub)+'</button>').join('')+'</div>':'')+
 (selectedBrand?'<div class="sub-strip"><span class="pill live">'+esc(selectedBrand.name)+' 브랜드 보기</span><button class="chip" data-act="clear-brand">브랜드 필터 해제 ×</button></div>':'')+'</section>'+
 '<div class="content-grid">'+renderFilters(false)+'<section class="results"><div class="result-head"><div><h2>'+esc(selectedBrand?selectedBrand.name+' 제품 분야별 평가':state.group==='all'?'브랜드 탐색':selectedGroup.name+' 평가')+' <span class="muted" style="font-size:15px;font-weight:600">'+matches.length+'</span></h2><p>'+esc(summary.join(' · ')||'종합 점수와 추천 지표를 비교해 보세요.')+'</p></div>'+sortSelect()+'</div><div class="mobile-filters">'+btn('☷ 조건 필터'+(filterCount?' ('+filterCount+')':''),'filter-modal','','small')+btn('평가 비중','weights','','small')+sortSelect()+'</div>'+
 '<div class="result-list">'+(matches.length?matches.slice(0,state.limit).map(renderCard).join(''):empty('조건에 맞는 결과가 없어요','검색어를 바꾸거나 필터 기준을 낮춰 보세요.','reset','필터 초기화'))+'</div>'+
 (matches.length>state.limit?'<div class="show-more">'+btn('더 보기 ('+Math.min(state.limit,matches.length)+' / '+matches.length+')','more')+'</div>':'')+'</section></div>';
}
function sortSelect(){return '<select class="sort-control" data-change="sort" aria-label="정렬 방식">'+[['relevance','추천순'],['score','종합 점수순'],['rating','소비자 평점순'],['sales','판매량순'],['ai','AI 추천순'],['price','가격 낮은순']].map(([v,l])=>'<option value="'+v+'" '+(state.sort===v?'selected':'')+'>'+l+'</option>').join('')+'</select>'}
const filterSpecs=[['score','최소 종합 점수',0,100,1,v=>v+'점','0','100'],['rating','최소 소비자 평점',0,5,.1,v=>v.toFixed(1)+' / 5','0','5.0'],['ai','최소 AI 추천도',0,100,1,v=>v+'점','0','100']];
function renderFilters(inModal){
 const f={...state.filters,...parseQuery(state.q).filters};
 return '<aside class="panel filters '+(inModal?'':'desktop')+'"><div class="filters-header"><h3>맞춤 조건</h3><button class="text-btn" data-act="reset-filters">초기화</button></div>'+
 filterSpecs.map(([k,label,min,max,step,format,low,high])=>'<div class="filter-field"><div class="field-title"><label for="f-'+k+(inModal?'-m':'')+'">'+label+'</label><span class="metric-val" data-label="'+k+'">'+(f[k]?format(f[k]):'상관없음')+'</span></div><input class="range" id="f-'+k+(inModal?'-m':'')+'" type="range" data-filter="'+k+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+f[k]+'"><div class="range-labels"><span>'+low+'</span><span>'+high+'</span></div></div>').join('')+
 '<div class="filter-field"><div class="field-title"><label>최소 판매량</label><span class="metric-val">30일 기준</span></div><select class="filter-select" aria-label="최소 판매량" data-filter="sales">'+optionSet([0,1000,5000,10000,20000,30000],f.sales,v=>v?fmt(v)+'개 이상':'상관없음')+'</select></div>'+
 '<div class="filter-field"><div class="field-title"><label>최대 예산</label><span class="metric-val">대표 가격</span></div><select class="filter-select" aria-label="최대 예산" data-filter="price">'+optionSet([0,10000,30000,50000,100000,150000,200000,300000,500000,1000000,3000000,10000000,100000000],f.price,v=>v?fmt(v)+'원 이하':'상관없음')+'</select></div>'+
 '<div class="weight-box"><strong>나만의 평가 기준</strong><span class="muted" style="font-size:12px">AI '+weightPercent(0)+'% · 평점 '+weightPercent(1)+'% · 판매 '+weightPercent(2)+'% · 가성비 '+weightPercent(3)+'%</span>'+btn('평가 비중 바꾸기','weights','','small')+'</div><div class="filter-footer">미공개 지표는 조건 충족으로 처리하지 않습니다.'+(inModal?'<br>'+btn('검색 결과 보기','close-modal','','primary small'):'')+'</div></aside>';
}
function optionSet(values,current,format){return [...new Set([...values,current])].sort((a,b)=>a-b).map(v=>'<option value="'+v+'" '+(v===current?'selected':'')+'>'+format(v)+'</option>').join('')}
function weightPercent(i){const t=state.weights.reduce((a,b)=>a+b,0);return t?Math.round(state.weights[i]/t*100):0}
function renderCard(row){
 const v=score(row,state.weights);
 const isFav=state.favorites.includes(row.id),inCompare=state.compare.includes(row.id);
 return '<article class="brand-card" data-act="detail" data-id="'+esc(row.id)+'"><button class="brand-ident" data-act="detail" data-id="'+esc(row.id)+'">'+mark(row)+'<div style="min-width:0"><div class="brand-name">'+esc(row.name)+'</div><div class="brand-en">'+esc(row.en)+'</div><div class="brand-sub">'+esc(row.sub)+' <span class="detail-affordance">상세 보기</span></div></div></button>'+
 '<div class="metrics"><div class="metric"><span>AI 추천도</span><strong>'+row.ai+'<small>점</small></strong></div><div class="metric"><span>소비자 평점</span><strong>★ '+row.rating.toFixed(1)+'<small>/5</small></strong></div><div class="metric"><span>30일 판매량</span><strong>'+shortNum(row.sales)+'<small>개</small></strong></div></div>'+ring(v)+
 '<div class="card-actions">'+btn(inCompare?'✓ 비교':'＋ 비교','compare-add','data-id="'+esc(row.id)+'" aria-pressed="'+inCompare+'"',inCompare?'small active':'small')+btn(isFav?'♥':'♡','favorite','data-id="'+esc(row.id)+'" aria-label="'+(isFav?'관심 브랜드에서 삭제':'관심 브랜드에 추가')+'" aria-pressed="'+isFav+'"','small heart '+(isFav?'saved':''))+'</div></article>';
}
function empty(title,sub,act,label){return '<div class="empty-panel"><strong>'+esc(title)+'</strong>'+esc(sub)+'<br>'+btn(label,act,'','primary')+'</div>'}
function renderTray(){
 if(!state.compare.length||state.page==='compare'||state.page==='live')return '';
 return '<div class="comparison-tray"><strong>비교 '+state.compare.length+'/3</strong>'+state.compare.map(id=>{let row=rows.find(r=>r.id===id);return row?'<span class="tray-name">'+esc(row.name)+'<button data-act="compare-add" data-id="'+esc(id)+'" aria-label="비교에서 제외">×</button></span>':''}).join('')+btn('비교 보기','page','data-page="compare"')+'</div>';
}
function renderFavorites(){
 let favorites=state.favorites.map(id=>rows.find(r=>r.id===id)).filter(Boolean);
 return '<div class="page-heading"><h1>관심 브랜드</h1><p>저장한 브랜드와 제품 분야를 다시 살펴보세요.</p></div>'+notice()+'<div class="result-list">'+(favorites.length?favorites.map(renderCard).join(''):empty('아직 저장한 브랜드가 없어요','탐색 화면에서 하트를 눌러 관심 분야를 저장하세요.','go-home','브랜드 탐색'))+'</div>';
}
function lineMetric(label,value,max,display){
 return '<div class="metric-line"><div><span>'+esc(label)+'</span><strong>'+esc(display)+'</strong></div><div class="bar"><div style="--bar:'+Math.max(0,Math.min(100,value/max*100))+'%"></div></div></div>';
}
function renderCompare(){
 let selected=state.compare.map(id=>rows.find(r=>r.id===id)).filter(Boolean);
 const selectOpts=rows.map(r=>'<option value="'+esc(r.id)+'">'+esc(r.name+' · '+r.sub)+'</option>').join('');
 let same=selected.length>1&&selected.every(r=>r.sub===selected[0].sub);
 return '<div class="page-heading"><h1>브랜드 비교</h1><p>최대 3개의 브랜드·분야를 같은 기준으로 비교하세요.</p></div>'+notice()+
 '<div class="compare-select"><select class="field-input" id="compare-select" aria-label="비교할 브랜드 선택"><option value="">비교할 브랜드 · 분야 선택</option>'+selectOpts+'</select>'+btn('추가','select-compare','','primary')+btn('전체 삭제','clear-compare','','danger')+'</div>'+
 (selected.length?'<div class="data-info" style="margin-bottom:15px">'+(same?'같은 제품 분야이므로 판매량의 상대 점수를 직접 비교할 수 있습니다.':'서로 다른 분야의 점수는 분야 안에서의 상대적 평가입니다. 판매량과 가격을 직접적인 품질 차이로 해석하지 마세요.')+'</div><div class="compare-grid" style="--cols:'+selected.length+'">'+selected.map(r=>'<div class="panel compare-cell"><div class="brand-ident">'+mark(r)+'<div style="min-width:0"><div class="brand-name">'+esc(r.name)+'</div><div class="brand-sub">'+esc(r.sub)+'</div></div></div>'+ring(score(r,state.weights))+lineMetric('AI 추천도',r.ai,100,r.ai+'점')+lineMetric('소비자 평균 평점',r.rating,5,r.rating.toFixed(1)+'/5')+lineMetric('분야 내 판매 실적',saleScore(r),100,fmt(r.sales)+'개')+lineMetric('가격 경쟁력',r.value,100,r.value+'점')+'<div class="detail-stat"><span>대표 가격</span><strong>'+money(r.price)+'</strong></div>'+btn('자세히 보기','detail','data-id="'+esc(r.id)+'"')+btn('비교 제외','compare-add','data-id="'+esc(r.id)+'"','small')+'</div>').join('')+'</div>':empty('비교할 브랜드를 선택하세요','탐색 결과에서 비교 버튼을 누르거나 위 목록에서 선택하세요.','go-home','탐색 화면'));
}
function openDetail(id){
 const row=rows.find(r=>r.id===id);if(!row)return;modal={type:'detail',id};renderModal();
}
function stat(label,val,sub){return '<div class="detail-stat"><span>'+esc(label)+'</span><strong>'+esc(val)+'</strong><small>'+esc(sub)+'</small></div>'}
function updateModalViewport(){
 const v=window.visualViewport;
 if(!modalLock)return;
 const root=$('#modal-root');
 root.style.setProperty('--modal-height',Math.round(v?.height||window.innerHeight)+'px');
 root.style.setProperty('--modal-top',Math.round(v?.offsetTop||0)+'px');
}
function captureFocus(){
 const el=document.activeElement;
 if(!el||el===document.body)return null;
 return {id:el.id,act:el.dataset.act,dataId:el.dataset.id,page:el.dataset.page,brand:el.dataset.brand,studioPage:el.dataset.studioPage};
}
function focusFromDescriptor(d,root=document){
 if(!d)return false;
 const candidates=d.id?[document.getElementById(d.id)]:[...root.querySelectorAll('[data-act]')].filter(el=>el.dataset.act===d.act&&(!d.dataId||el.dataset.id===d.dataId)&&(!d.page||el.dataset.page===d.page)&&(!d.brand||el.dataset.brand===d.brand)&&(!d.studioPage||el.dataset.studioPage===d.studioPage));
 const el=candidates.find(x=>x&&root.contains(x)&&x.getClientRects().length&&!x.disabled&&x.tabIndex>=0);
 if(!el)return false;el.focus({preventScroll:true});return true;
}
function lockModal(){
 if(modalLock)return;
 modalLock={y:window.scrollY,x:window.scrollX,focus:lastActionFocus||captureFocus()};
 document.body.style.top='-'+modalLock.y+'px';
 document.documentElement.classList.add('modal-open');
 $('#app').inert=true;
 updateModalViewport();
}
function unlockModal(){
 if(!modalLock)return null;
 const last=modalLock;modalLock=null;
 document.documentElement.classList.remove('modal-open');
 document.body.style.removeProperty('top');
 $('#app').inert=false;
 window.scrollTo({top:last.y,left:last.x,behavior:'instant'});
 return last.focus;
}
window.visualViewport?.addEventListener('resize',updateModalViewport);
window.visualViewport?.addEventListener('scroll',updateModalViewport);
window.addEventListener('resize',updateModalViewport);
function renderModal(){
 const root=$('#modal-root');if(!modal){root.innerHTML='';return}
 let title='',body='',footer='',wide=false;
 const nextKey=modal.type+':'+(modal.id||'');
 const same=modalKey===nextKey, wasOpen=!!modalLock;
 const oldScroll=same?root.querySelector('.sheet-scroll')?.scrollTop||0:0;
 const currentFocus=same?captureFocus():null;
 if(modal.type==='detail'){const row=rows.find(r=>r.id===modal.id);if(!row){closeModal();return;}title=row.name+' · '+row.sub;body=renderBrandDetail(row,state.weights);footer=brandDetailActions(row,state);wide=true}
 if(modal.type==='food-detail'){const food=lookupFood(modal.id,studio.customFoods);if(!food){closeModal();return;}title=food.brand+' · 영양성분';body=renderFoodDetail(food,studio.nutrition.basis);wide=true;footer=btn('닫기','close-modal','','primary')}

 if(modal.type==='filters'){title='맞춤 검색 조건';body=renderFilters(true)}
 if(modal.type==='weights'){title='나만의 평가 기준';let r=rows.find(x=>x.name==='나이키'&&x.sub==='스포츠 의류')||rows[0];body='<p>중요하게 생각하는 항목의 비중을 조절하면 모든 시연용 종합 점수가 변경됩니다. 각 값은 전체 합계에 대해 정규화  됩니다.</p>'+
 ['AI 추천도','소비자 평균 평점','판매 실적','가격 경쟁력'].map((l,i)=>'<div class="filter-field"><div class="field-title"><label for="w-'+i+'">'+l+'</label><span class="metric-val" id="weight-label-'+i+'">'+weightPercent(i)+'%</span></div><input type="range" class="range" id="w-'+i+'" data-weight="'+i+'" min="0" max="100" value="'+state.weights[i]+'"></div>').join('')+
 '<div class="weight-summary">나이키 스포츠 의류 · 시연 점수 <strong id="weight-preview">'+(score(r,state.weights)??'—')+'점</strong></div><div class="sheet-actions">'+btn('기본값으로','reset-weights')+btn('적용','apply-weights','','primary')+'</div>'}
 if(modal.type==='settings'){title='실제 GenRank API 연결';body='<p>GenRank는 AI 서비스에서 추천되는 브랜드의 분야별 순위를 제공합니다. 실제 고객의 평점이나 판매량을 제공하는 서비스는 아닙니다.</p><div class="data-info">사이트 관리자가 서버 비밀값 <strong>GENRANK_API_KEY</strong>를 설정하거나, 본인 키를 아래에 입력해 현재 세션에서 시험할 수 있습니다. 키는 브라우저 저장소에 보관되지 않으며 GenRank 요청 용도로만 전달됩니다.</div>'+
 '<p><a href="https://www.genrank.com/api-key" target="_blank" rel="noreferrer">GenRank API 키 무료 발급받기</a> · <a href="https://www.genrank.com/data/api" target="_blank" rel="noreferrer">공식 API 문서</a></p><label for="api-key">API 키</label><input type="password" id="api-key" class="api-key-input" placeholder="grk_..." autocomplete="off" spellcheck="false"><div class="status-row" style="margin-top:10px"><span class="pill '+(live.configured||live.key?'live':'demo')+'">'+(live.configured?'서버 키 설정됨':live.key?'세션 키 입력됨':'연결되지 않음')+'</span>'+btn('키 지우기','disconnect','','small danger')+'</div><div class="sheet-actions">'+btn('데모 계속하기','close-modal')+btn('연결하고 실제 데이터 보기','connect','','primary')+'</div><p class="data-info" id="connect-status">'+esc(live.status||'API key는 공개 문서나 채팅에 붙여넣지 마세요.')+'</p>'}
 if(modal.type==='live-detail'){title='GenRank 실제 브랜드 데이터';body=liveDetailBody();wide=true;footer=btn('닫기','close-modal','','primary')}
 if(modal.type==='live-compare'){title='동일 분야 AI 추천 순위 비교';body=liveCompareBody();wide=true;footer=btn('닫기','close-modal','','primary')}
 if(modal.type==='nutrition-custom'){title='내 제품 영양 라벨 추가';body=renderCustomFood()}
 lockModal();
 modalKey=nextKey;
 root.innerHTML='<div class="sheet-overlay" data-act="overlay"><section class="sheet '+(wide?'sheet-wide':'sheet-compact')+(wasOpen?' sheet-steady':'')+'" role="dialog" aria-modal="true" aria-labelledby="dialog-title"><header class="sheet-head"><div class="sheet-heading"><h2 id="dialog-title">'+esc(title)+'</h2></div>'+btn('×','close-modal','aria-label="창 닫기" title="닫기"','icon sheet-close')+'</header><div class="sheet-scroll" tabindex="0" aria-label="상세 정보">'+body+'</div>'+(footer?'<footer class="sheet-footer">'+footer+'</footer>':'')+'</section></div>';
 const scroll=root.querySelector('.sheet-scroll');scroll.scrollTop=oldScroll;
 if(!same||!focusFromDescriptor(currentFocus,root))root.querySelector('.sheet-close').focus({preventScroll:true});
 updateModalViewport();
}
function closeModal(){
 const existed=!!modal;
 modal=null;modalKey='';$('#modal-root').innerHTML='';
 const focus=unlockModal();
 if(existed&&focus)requestAnimationFrame(()=>{if(!modal)focusFromDescriptor(focus,$('#app'))});
}

function toast(msg){let e=$('#toast');e.textContent=msg;e.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>e.classList.remove('visible'),2200)}
function changePage(page){state.page=page;closeModal();render();window.scrollTo({top:0,behavior:'instant'});if(page==='live'&&(live.key||live.configured)&&!live.categories.length&&!live.busy)loadCategories()}
function setQuery(q){const studioPage=studioQuery(q);if(studioPage){changePage(studioPage);return;}state.q=q.trim();state.draft=state.q;state.group='all';state.sub='';state.brandId='';state.limit=12;state.page='home';state.filters=emptyFilters();render()}
function updateSuggestions(){
 const el=$('#suggestions');if(!el)return;let q=$('#search').value.trim();if(!q){el.innerHTML='';return}
 const parsed=parseQuery(q);let suggestions=brands.map(b=>({b,match:Math.max(...[b.name,b.en,...b.aliases.split(' ')].map(a=>similarity(q,a)))})).filter(x=>x.match>=60).sort((a,b)=>b.match-a.match).slice(0,5);
 const foundGroups=groups.filter(g=>g.id!=='all'&&similarity(q,g.name)>=65);
 let result=suggestions.map(({b})=>'<button type="button" class="suggest" data-act="brand" data-brand="'+b.id+'">'+mark(b)+'<strong>'+esc(b.name)+' · '+esc(b.en)+'</strong><span>브랜드</span></button>').join('');
 result+=foundGroups.map(g=>'<button type="button" class="suggest" data-act="group" data-group="'+g.id+'">'+esc(g.name)+'<span>카테고리</span></button>').join('');
 if(Object.keys(parsed.filters).length||!result)result+='<button type="button" class="suggest" data-act="query" data-q="'+esc(q)+'">⌕ '+esc(q)+'<span>연관 조건 검색</span></button>';
 el.innerHTML=result;
}
function applyFilter(key,value){
 const parsed=parseQuery(state.q);
 // Preserve natural-language constraints as editable manual filters; textual query becomes only its searchable terms.
 if(Object.keys(parsed.filters).length){state.filters={...state.filters,...parsed.filters};state.q=parsed.words.join(' ');state.draft=state.q}
 state.filters[key]=value;state.limit=12;render();
}
function toggleFavorite(id){
 if(!rows.some(r=>r.id===id))return;
 if(state.favorites.includes(id)){state.favorites=state.favorites.filter(x=>x!==id);toast('관심 브랜드에서 삭제했어요.')}else{state.favorites.push(id);toast('관심 브랜드에 저장했어요.')}
 put('favorites',state.favorites);render();
}
function toggleCompare(id){
 if(!rows.some(r=>r.id===id))return;
 if(state.compare.includes(id)){state.compare=state.compare.filter(x=>x!==id);toast('비교 목록에서 제외했어요.')}
 else if(state.compare.length>=3){toast('최대 3개까지 비교할 수 있어요.');return}
 else{state.compare.push(id);toast('비교 목록에 추가했어요.')}
 render();
}
function liveName(c){return c?.[live.lang==='ko'?'name_ko':live.lang==='ja'?'name_ja':'name_en']||c?.name_ko||c?.name_en||c?.key||''}
function relative(rank,total){return Number.isFinite(rank)&&Number.isFinite(total)&&total>0?Math.round((total-rank+1)/total*1000)/10:null}
async function api(path,q=''){
 const cacheKey=[live.lang,path,q].join('|');
 if(live.cache.has(cacheKey))return live.cache.get(cacheKey);
 const response=await fetch('/api/genrank',{method:'POST',headers:{'Content-Type':'application/json',...(live.key?{'X-GenRank-Key':live.key}:{})},body:JSON.stringify({path,q,language:live.lang})});
 const result=await response.json().catch(()=>({error:'응답 형식을 읽지 못했습니다.'}));
 if(!response.ok)throw new Error(({401:'키가 유효하지 않거나 입력하지 않았습니다.',403:'API 사용 권한을 확인해 주세요.',429:'API 조회 한도에 도달했습니다. 잠시 후 다시 시도하세요.',404:'찾을 수 없는 데이터입니다.'})[response.status]||result.error||'연결 오류');
 live.cache.set(cacheKey,result);return result;
}
async function loadCategories(q=''){
 if(live.busy)return;
 live.busy=true;live.status='GenRank에서 카테고리를 불러오는 중…';render();
 try{const result=await api('categories',q);live.categories=result.categories||[];live.status=live.categories.length+'개 카테고리를 불러왔어요.'}
 catch(e){live.status=e.message;live.categories=[]}
 finally{live.busy=false;render()}
}
async function searchLive(q){
 if(live.busy)return;
 if(!q||q.trim().length<2){toast('두 글자 이상 검색해 주세요.');return}
 live.query=q.trim();live.busy=true;live.status='브랜드와 유사 검색어를 확인 중…';live.entities=[];live.rankings=null;render();
 try{const result=await api('entities/search',live.query);live.entities=result.entities||[];live.status=live.entities.length?'브랜드 '+live.entities.length+'개를 찾았어요.':'일치하는 브랜드가 없습니다. 분야 검색을 시도하세요.'}
 catch(e){live.status=e.message}
 finally{live.busy=false;render()}
}
async function getRanking(key){
 if(live.busy)return;
 const c=live.categories.find(c=>c.key===key);if(!key)return;
 live.category=key;live.busy=true;live.status=(c?liveName(c):'카테고리')+' 순위를 불러오는 중…';live.rankings=null;live.entities=[];live.compare=[];render();
 try{live.rankings=await api('categories/'+encodeURIComponent(key)+'/rankings');live.status='분야별 순위를 가져왔습니다.'}
 catch(e){live.status=e.message}
 finally{live.busy=false;render()}
}
async function getOverview(id){
 if(live.busy)return;const originPage=state.page, originModal=modal;
 live.busy=true;live.status='브랜드 상세 정보를 불러오는 중…';render();
 try{live.overview=await api('entities/'+encodeURIComponent(id)+'/overview');live.focusKey='';if(state.page===originPage&&modal===originModal)modal={type:'live-detail',id};live.status='브랜드 데이터가 연결되었습니다.'}
 catch(e){live.status=e.message;toast(e.message)}
 finally{live.busy=false;render()}
}
function renderLive(){
 let connected=live.configured||!!live.key, catList=live.categories.filter(c=>c.brands>0&&(!live.categoryFilter||normalize(liveName(c)).includes(normalize(live.categoryFilter)))), top=catList.slice(0,100);
 let status=live.status||'본인의 무료 GenRank API 키를 연결해야 실제 검색을 사용할 수 있습니다.';
 return '<div class="page-heading"><h1>GenRank 실제 데이터</h1><p>공식 데이터에서 브랜드를 검색하거나 카테고리별 AI 추천 순위를 조회하세요.</p></div>'+notice(true)+
 '<div class="panel live-pane" style="margin-bottom:16px"><div class="status-row"><h3>API 연결</h3><span class="pill '+(connected?'live':'demo')+'"><span class="dot"></span>'+(connected?'키 설정됨':'키 필요')+'</span></div><div class="form-row"><select class="field-input" data-change="language" aria-label="GenRank 국가 지수"><option value="ko" '+(live.lang==='ko'?'selected':'')+'>한국 지수</option><option value="en" '+(live.lang==='en'?'selected':'')+'>북미 지수</option><option value="ja" '+(live.lang==='ja'?'selected':'')+'>일본 지수</option></select>'+btn(connected?'연결 설정':'API 키 연결','settings','','primary')+'</div><div class="live-status" aria-live="polite">'+esc(status)+'</div><a href="https://www.genrank.com/data/api" target="_blank" rel="noreferrer" style="font-size:13px">GenRank.com 공식 데이터 및 API 문서</a></div>'+
 '<div class="live-layout"><section class="panel live-pane"><h3>브랜드 스마트 검색</h3><p class="muted" style="font-size:13px">공식 이름·별칭·유사 검색어로 브랜드를 찾습니다. 결과에서 분야별 순위를 확인하세요.</p><form id="live-search-form" class="form-row"><input id="live-search" class="field-input" placeholder="예: 나이키, 아디다쓰, 라네즈" value="'+esc(live.query)+'" aria-label="실제 브랜드 검색">'+btn('검색','live-search','','primary')+'</form>'+
 (live.entities.length?'<div class="api-grid" style="margin-top:15px">'+live.entities.map(e=>'<button class="api-item" data-act="live-detail" data-id="'+esc(e.id)+'">'+esc(e.name)+'<span>'+esc((e.categories||[]).slice(0,3).map(liveName).join(' · ')||'브랜드 상세')+'</span><span>검색 일치: '+esc(({exact:'정확',name:'이름',alias:'별칭',sound:'유사 발음',semantic:'연관 검색',website:'웹사이트',domain:'도메인'})[e.match?.kind]||'이름 검색')+'</span></button>').join('')+'</div>':'')+
 '</section><section class="panel live-pane"><h3>제품 분야별 추천 순위</h3><form id="live-category-form" class="form-row"><input class="field-input" id="category-query" placeholder="예: 러닝화, 화장품, 의류" value="'+esc(live.categoryFilter)+'" aria-label="카테고리 검색">'+btn('분야 검색','live-category-search')+btn('전체 불러오기','load-categories','','small')+'</form>'+
 (top.length?'<div class="sub-strip" style="max-height:190px;overflow:auto;padding:5px 0">'+top.map(c=>'<button class="chip '+(live.category===c.key?'active':'')+'" data-act="rank-category" data-key="'+esc(c.key)+'">'+esc(liveName(c))+' · '+fmt(c.brands)+'</button>').join('')+'</div>':'')+
 (live.rankings?rankingsBody():'<p class="live-status">카테고리를 선택하면 해당 분야의 공식 순위가 표시됩니다.</p>')+'</section></div>';
}
function rankingsBody(){
 const data=live.rankings,total=data.total||data.rankings?.length||0;
 const values=(data.rankings||[]).filter(r=>(relative(r.rank,total)??0)>=live.minRankScore);
 return '<div class="section-heading"><h2>'+esc(liveName(data.category))+' 순위</h2><span class="muted">'+esc(data.week_start||'')+' · '+fmt(total)+'개</span></div><div class="filter-field"><div class="field-title"><label>분야 내 최소 상대 위치 점수</label><span id="live-rank-label" class="metric-val">'+live.minRankScore+'점 이상</span></div><input aria-label="최소 상대 위치 점수" data-change="live-min" class="range" type="range" min="0" max="100" step="1" value="'+live.minRankScore+'"></div><p class="data-info">상대 위치 점수 = (전체 순위 수 − 현재 순위 + 1) ÷ 전체 순위 수 × 100. GenRank 원점수는 상한이 없으며 성능·품질 평점이 아닙니다.</p>'+
 '<div class="table-wrap"><table class="live-table"><thead><tr><th>순위</th><th>브랜드</th><th>상대 위치</th><th>GenRank 원점수</th><th>평점·판매량</th><th>비교</th></tr></thead><tbody>'+values.map(r=>'<tr><td class="table-number">'+r.rank+'위</td><td><button class="text-btn" style="font-size:14px" data-act="live-detail" data-id="'+esc(r.id)+'">'+esc(r.name)+'</button></td><td>'+relative(r.rank,total)+'점</td><td>'+esc(typeof r.score==='number'?r.score.toFixed(2):'—')+'</td><td class="muted">미공개</td><td>'+btn(live.compare.includes(r.id)?'✓':'＋','live-compare-add','data-id="'+esc(r.id)+'"','small '+(live.compare.includes(r.id)?'active':''))+'</td></tr>').join('')+'</tbody></table></div>'+
 (live.compare.length?'<div class="sheet-actions">'+btn('선택한 '+live.compare.length+'개 브랜드 비교','live-compare-show','','primary')+'</div>':'')+
 '<p class="live-status">출처: <a href="https://www.genrank.com/data" target="_blank" rel="noreferrer">GenRank.com</a> · 방법론 '+esc(data.methodology_version||'미표기')+' · 최대 100개 조회</p>';
}
function liveDetailBody(){
 let d=live.overview||{},e=d.entity||{},cats=d.categories||[],selected=cats.find(c=>c.key===live.focusKey)||cats[0],points=(d.trend||[]).find(t=>t.category?.key===selected?.key)?.points||[];
 return '<div class="detail-top"><div class="brand-ident">'+mark({name:e.name,color:'#397b68'})+'<div><div class="brand-name">'+esc(e.name||'브랜드')+'</div><div class="brand-sub">GenRank 공식 데이터</div></div></div>'+ring(selected?relative(selected.rank,selected.total):null,'상대 위치')+'</div>'+
 '<h3 class="detail-title">분야별 추천 순위</h3><div class="sub-strip">'+cats.map(c=>'<button class="chip '+(c.key===selected?.key?'active':'')+'" data-act="live-focus" data-key="'+esc(c.key)+'">'+esc(liveName(c))+' '+c.rank+'위</button>').join('')+'</div>'+
 (selected?'<div class="detail-grid">'+stat('AI 추천 순위',selected.rank+' / '+selected.total,'동일 분야 내 순위')+stat('GenRank 원점수',typeof selected.score==='number'?selected.score.toFixed(2):'—','상한이 없는 공식 가중 합계')+stat('AI 언급 횟수',selected.mentions_4w==null?'—':fmt(selected.mentions_4w),'해당 측정 기간')+stat('소비자 평점','미공개','별도 리뷰 데이터 필요')+stat('판매량','미공개','별도 판매 실적 필요')+stat('종합 점수','산출 보류','필수 평가 항목 미확보')+'</div>':'<p>조회된 분야별 순위가 없습니다.</p>')+
 (points.length?'<h3 class="detail-title">최근 공식 순위 추이</h3><div class="trend">'+points.map(p=>'<div class="trend-item"><div class="trend-bar" style="--height:'+Math.max(12,Math.round((relative(p.rank,p.total)||0)*.9))+'px">'+esc(p.rank)+'위</div>'+esc(p.week_start.slice(5))+'</div>').join('')+'</div>':'')+
 (d.co_mentions?.length?'<h3 class="detail-title">함께 추천되는 브랜드</h3><div class="sub-strip">'+d.co_mentions.slice(0,10).map(x=>'<button class="chip" data-act="live-detail" data-id="'+esc(x.id)+'">'+esc(x.name)+'</button>').join('')+'</div>':'')+
 (d.sources?.length?'<h3 class="detail-title">AI가 인용한 주요 출처</h3><div class="data-info">'+d.sources.slice(0,5).map(x=>esc(x.domain)+' · '+fmt(x.answers||0)+'개 답변').join('<br>')+'</div>':'')+
 (d.partial?.length?'<p>일부 데이터가 아직 준비되지 않았습니다.</p>':'')+
 '<p class="data-info">출처: <a href="https://www.genrank.com/data" target="_blank" rel="noreferrer">GenRank.com</a><br>순위로 산출한 상대 위치는 이 분야에만 적용되며 구매자 만족도나 제품 품질을 뜻하지 않습니다.</p>';
}
function liveCompareBody(){
 const data=live.rankings;if(!data)return'<p>카테고리를 먼저 선택해 주세요.</p>';
 return '<p>'+esc(liveName(data.category))+' · '+esc(data.week_start)+' 기준. 실제 순위를 비교합니다.</p><div class="compare-grid" style="--cols:'+live.compare.length+'">'+live.compare.map(id=>data.rankings.find(r=>r.id===id)).filter(Boolean).map(r=>'<div class="panel compare-cell"><div class="brand-ident">'+mark({name:r.name})+'<div class="brand-name">'+esc(r.name)+'</div></div>'+ring(relative(r.rank,data.total),'상대 위치')+stat('GenRank 순위',r.rank+'위',data.total+'개 브랜드')+stat('공식 원점수',Number(r.score).toFixed(2),'상한 없는 가중 합계')+stat('소비자·판매량','미공개','실제 출처 필요')+'</div>').join('')+'</div>';
}
async function connect(){
 let key=$('#api-key')?.value.trim();
 if(!key&&!live.configured&&!live.key){$('#connect-status').textContent='GenRank에서 발급받은 키를 입력해 주세요.';return}
 if(key&&!key.startsWith('grk_')){$('#connect-status').textContent='키는 grk_ 로 시작해야 합니다.';return}
 if(key){live.key=key;live.cache.clear()}
 closeModal();state.page='live';render();await loadCategories();
}
function resetAll(){state.q='';state.draft='';state.group='all';state.sub='';state.brandId='';state.filters=emptyFilters();state.limit=12;render()}
function handleAction(e){
 let target=e.target.closest('[data-act]');if(!target)return;
 if(target.matches('article')&&e.target.closest('a,button,input,select,textarea'))return;
 let a=target.dataset.act; if(a==='overlay'&&e.target!==target)return;
 if(target.tagName==='A')e.preventDefault();
 if(!modal){lastActionFocus={id:target.id,act:target.dataset.act,dataId:target.dataset.id,page:target.dataset.page,brand:target.dataset.brand,studioPage:target.dataset.studioPage};}
 const {id,group,sub,page,q,brand,key}=target.dataset;
 switch(a){
  case 'toggle-theme':theme=theme==='dark'?'light':'dark';put('theme',theme);applyTheme();render();break;
  case 'studio-open':{
    if(target.dataset.tab)studio.tab=target.dataset.tab;
    if(brand){const name=brands.find(b=>b.id===brand)?.name;const mapped={'나이키':'nike','아디다스':'adidas','뉴발란스':'nb','H&M':'hm'}[name];
     if(mapped&&studio.tab==='apparel'&&['nike','adidas','hm'].includes(mapped)){studio.apparel.brand=mapped;studio.appResult=null;}
     if(mapped&&studio.tab==='shoe'&&['nike','adidas','nb'].includes(mapped)){studio.shoe.to=mapped;studio.shoeResult=null;}
    }
    changePage(target.dataset.studioPage);break;}

  case 'studio-tab':studio.tab=target.dataset.tab;render();break;
  case 'studio-example':studioExample(target.dataset.tab);render();break;
  case 'studio-reset':studioReset(target.dataset.tab);render();break;
  case 'nutrition-custom':modal={type:'nutrition-custom'};renderModal();break;
  case 'nutrition-delete':studio.customFoods=studio.customFoods.filter(x=>x.id!==id);studio.nutritionResult=null;render();break;
  case 'page':changePage(page);break;case 'go-home':changePage('home');break;
  case 'query':setQuery(q);break;case 'clear-query':state.q='';state.draft='';render();$('#search')?.focus();break;
  case 'group':state.page='home';state.group=group;state.sub='';state.brandId='';state.q='';state.draft='';state.limit=12;render();break;
  case 'sub':state.sub=sub;state.limit=12;render();break;
  case 'brand':state.page='home';state.brandId=brand;state.group='all';state.sub='';state.q='';state.draft='';state.filters=emptyFilters();state.limit=12;closeModal();render();break;
  case 'clear-brand':state.brandId='';render();break;
  case 'detail':openDetail(id);break;
  case 'food-detail':modal={type:'food-detail',id};renderModal();break;
  case 'favorite':toggleFavorite(id);break;case 'compare-add':toggleCompare(id);break;
  case 'more':state.limit+=12;render();break;
  case 'reset':resetAll();break;
  case 'reset-filters':{let parsed=parseQuery(state.q);if(Object.keys(parsed.filters).length){state.q=parsed.words.join(' ');state.draft=state.q}state.filters=emptyFilters();state.limit=12;render();break}
  case 'filter-modal':modal={type:'filters'};renderModal();break;
  case 'weights':modal={type:'weights',returnTo:modal?.type==='detail'?{...modal}:null};renderModal();break;
  case 'apply-weights':{const back=modal?.returnTo;if(back){modal=back;render();}else{closeModal();render();}break;}
  case 'reset-weights':state.weights=[...defaultWeights];put('weights',state.weights);render();break;
  case 'select-compare':{let value=$('#compare-select')?.value;if(value&&!state.compare.includes(value))toggleCompare(value);else if(!value)toast('비교할 브랜드·분야를 선택해 주세요.');break}
  case 'clear-compare':state.compare=[];render();break;
  case 'settings':modal={type:'settings'};renderModal();break;
  case 'close-modal':closeModal();render();break;case 'overlay':closeModal();render();break;
  case 'disconnect':live.key='';live.cache.clear();live.categories=[];live.entities=[];live.rankings=null;live.status='세션 키를 지웠습니다.';render();break;
  case 'connect':connect();break;
  case 'live-search':searchLive($('#live-search')?.value);break;
  case 'live-category-search':{let val=$('#category-query')?.value.trim()||'';if(val.length===1){toast('분야 검색은 2글자 이상 입력하세요.');return}live.categoryFilter=val;loadCategories(val);break}
  case 'load-categories':live.categoryFilter='';loadCategories();break;
  case 'rank-category':getRanking(key);break;
  case 'live-detail':getOverview(id);break;
  case 'live-focus':live.focusKey=key;renderModal();break;
  case 'live-compare-add':if(live.compare.includes(id))live.compare=live.compare.filter(x=>x!==id);else if(live.compare.length<3)live.compare.push(id);else toast('최대 3개까지 비교할 수 있어요.');render();break;
  case 'live-compare-show':modal={type:'live-compare'};renderModal();break;
 }
}
document.addEventListener('click',e=>{handleAction(e);if(!e.target.closest('.search-shell')){let s=$('#suggestions');if(s)s.innerHTML=''}});
document.addEventListener('submit',e=>{
 e.preventDefault();
 if(e.target.id==='search-form')setQuery($('#search').value);
 if(['apparel-form','shoe-form','shoe-query-form','nutrition-form'].includes(e.target.id)){
  const section={'apparel-form':'apparel','shoe-form':'shoe','shoe-query-form':'shoe-query','nutrition-form':'nutrition'}[e.target.id];
  studioSubmit(section);render();if(section!=='nutrition'&&window.innerWidth<=780)document.querySelector('#fit-result')?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});return;
 }
 if(e.target.id==='custom-food-form'){let error=addCustomFood(e.target);if(error){toast(error);return;}closeModal();render();toast('직접 입력한 영양 라벨을 추가했어요.');return;}
 if(e.target.id==='live-search-form')searchLive($('#live-search').value);
 if(e.target.id==='live-category-form'){let val=$('#category-query').value.trim();if(val.length===1){toast('두 글자 이상 입력하세요.');return}live.categoryFilter=val;loadCategories(val)}
});
document.addEventListener('input',e=>{
 let el=e.target;
 if(el.dataset.studio&&el.tagName!=='SELECT'&&el.dataset.studio!=='custom'){
  const section=el.dataset.studio;const hadResult=section==='apparel'?studio.appResult:section==='shoe'?studio.shoeResult:studio.nutritionResult;
  studioInput(section,el.dataset.key,el.value);
  if((section==='apparel'||section==='shoe')&&hadResult&&el.dataset.key!=='query'){const output=$('#fit-result');if(output)output.innerHTML='<div class="result-placeholder"><h2>입력값이 변경되었어요.</h2><p>추천 버튼을 눌러 다시 계산하세요.</p></div>';}
  if(section==='nutrition'){const result=$('.nutrition-results');if(result){const temp=document.createElement('div');temp.innerHTML=renderNutrition();const fresh=temp.querySelector('.nutrition-results');if(fresh)result.replaceWith(fresh)}}
 }
 if(el.id==='search'){state.draft=el.value;updateSuggestions()}
 if(el.dataset.filter&&el.type==='range'){let k=el.dataset.filter,v=Number(el.value),out=el.closest('.filter-field')?.querySelector('[data-label]');if(out)out.textContent=v?(k==='rating'?v.toFixed(1)+' / 5':v+'점'):'상관없음'}
 if(el.dataset.weight!==undefined){state.weights[Number(el.dataset.weight)]=Number(el.value);for(let i=0;i<4;i++){$('#weight-label-'+i).textContent=weightPercent(i)+'%'}let r=rows.find(x=>x.name==='나이키'&&x.sub==='스포츠 의류');$('#weight-preview').textContent=(score(r,state.weights)??'—')+'점';put('weights',state.weights)}
 if(el.dataset.change==='live-min')$('#live-rank-label').textContent=el.value+'점 이상';
});
document.addEventListener('change',e=>{
 let el=e.target;
 if(el.dataset.studio&&el.dataset.studio!=='custom'&&el.tagName==='SELECT'){studioChange(el.dataset.studio,el.dataset.key,el.value);render();return;}
 if(el.dataset.filter)applyFilter(el.dataset.filter,Number(el.value));
 if(el.dataset.change==='sort'){state.sort=el.value;render()}
 if(el.dataset.change==='language'){live.lang=el.value;live.categories=[];live.rankings=null;live.entities=[];live.categoryFilter='';live.compare=[];live.status='지수가 변경되었습니다.';render();if(live.key||live.configured)loadCategories()}
 if(el.dataset.change==='live-min'){live.minRankScore=Number(el.value);render()}
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){if(modal){e.preventDefault();closeModal();render()}else if($('#suggestions'))$('#suggestions').innerHTML='';return;}
 if(e.key==='Tab'&&modal){
  const list=[...$('#modal-root').querySelectorAll('button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex="0"]')].filter(el=>el.getClientRects().length);
  if(!list.length)return;const first=list[0],last=list.at(-1);
  if(e.shiftKey&&(document.activeElement===first||!list.includes(document.activeElement))){e.preventDefault();last.focus();}
  else if(!e.shiftKey&&(document.activeElement===last||!list.includes(document.activeElement))){e.preventDefault();first.focus();}
 }
});
render();
fetch('/api/status').then(r=>r.json()).then(d=>{live.configured=!!d.configured;if(state.page==='live'&&!modal)render();}).catch(()=>{});
