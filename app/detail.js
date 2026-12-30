import {rows,groups} from './data.js';
import {score,saleScore} from './logic.js';
import {foods,nutrient} from './personal.js';

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>n==null?'—':Number(n).toLocaleString('ko-KR',{maximumFractionDigits:1});
const money=n=>n==null?'미공개':fmt(n)+'원';
const round=n=>Math.round(n*10)/10;
const signed=n=>n==null?'—':(n>0?'+':'')+fmt(n);
const mean=a=>a.length?round(a.reduce((x,y)=>x+y,0)/a.length):null;
const rank=(value,list)=>value==null?null:1+list.filter(x=>x!=null&&x>value).length;
const metricSpecs=[['ai','AI 추천도','점',r=>r.ai,100],['rating','평균 평점','/5',r=>r.rating,5],['sales','30일 판매량','개',r=>r.sales],['price','대표 가격','원',r=>r.price],['value','가격 경쟁력','점',r=>r.value,100]];
export function analyzeDetail(row,weights,all=rows){
 const peers=all.filter(x=>x.sub===row.sub),total=score(row,weights,all);
 const scores=peers.map(x=>score(x,weights,all));
 const ranked=peers.map(r=>({row:r,score:score(r,weights,all),rank:rank(score(r,weights,all),scores)})).sort((a,b)=>(b.score??-1)-(a.score??-1)||a.row.name.localeCompare(b.row.name,'ko'));
 const vals=[row.ai,row.rating*20,saleScore(row,all),row.value];
 const weightSum=weights.reduce((a,b)=>a+b,0);
 const components=['AI 추천도','소비자 평점 환산','분야 내 판매 실적','가격 경쟁력'].map((label,i)=>({label,value:vals[i],weight:weightSum?weights[i]/weightSum*100:0,contribution:weightSum?vals[i]*weights[i]/weightSum:null}));
 const metrics=metricSpecs.map(([key,label,unit,get,max])=>{const value=get(row),list=peers.map(get).filter(Number.isFinite),rawAvg=mean(list),avg=key==='price'||key==='sales'?Math.round(rawAvg):rawAvg;return {key,label,unit,value,avg,diff:avg==null?null:round(value-avg),max:max??Math.max(1,...list),rank:key==='price'?null:rank(value,list)}});
 return {total,peers,rank:rank(total,scores),avg:mean(scores.filter(Number.isFinite)),ranked,components,metrics,others:all.filter(x=>x.brandId===row.brandId).map(x=>({row:x,score:score(x,weights,all)})).sort((a,b)=>(b.score??-1)-(a.score??-1))};
}
const checklists={
 clothes:[['사이즈·핏','제품 실측표의 가슴·허리·엉덩이 치수, 기장, 선호 핏을 비교하세요.'],['원단·관리','소재 혼용률, 신축성, 세탁 방법과 수축 여부를 확인하세요.'],['구매 조건','교환 가능 기간, 반품 배송비, 착용 후 반품 조건을 확인하세요.']],
 shoes:[['발 길이·발볼','실제 발 길이와 발볼, 모델별 사이즈 및 와이드 옵션을 확인하세요.'],['사용 목적','러닝·일상·등산 등 목적에 맞는 모델의 무게, 바닥 접지, 쿠션 구조를 비교하세요.'],['착화·반품','발가락 공간, 뒤꿈치 고정감과 착화 후 교환 가능 여부를 확인하세요.']],
 beauty:[['제품 라벨','전성분, 사용 방법, 개봉 후 사용기간을 확인하세요.'],['피부와 사용감','향, 제형, 개인적으로 피하고 싶은 성분이 있는지 확인하세요.'],['제품 단위','동일 제품의 용량, 옵션, 정상가와 실제 판매가를 비교하세요.']],
 bag:[['크기·수납','가방 실측 크기, 수납칸, 노트북 등 넣을 물품의 치수를 확인하세요.'],['소재·무게','본체 무게, 소재, 지퍼나 스트랩 구조를 확인하세요.'],['교환·수리','보증·수리 정책과 정품 구매처를 확인하세요.']],
 luxury:[['정품 확인','공식 판매처, 구매 증빙, 제품 번호를 확인하세요.'],['제품 상태','소재·세부 규격·수선 정책을 모델별로 비교하세요.'],['거래 조건','보증과 반품 정책, 표시 가격과 실제 결제 비용을 확인하세요.']],
 body:[['용량·성분','성분표와 라벨의 사용 목적, 사용 방법을 확인하세요.'],['제품 사용감','제형, 향, 개인 선호와 맞는지 소량으로 확인하세요.'],['단위 가격','같은 용량 기준으로 가격을 비교하세요.']],
 tech:[['기본 사양','모델명, 저장공간, 호환성, 배터리 또는 사용시간 등 공식 사양을 확인하세요.'],['지원·수리','업데이트 지원, 보증 범위와 공식 서비스센터를 확인하세요.'],['실구매 가격','구성품, 추가 액세서리 비용과 판매처 조건을 비교하세요.']],
 home:[['설치 조건','제품 실측 크기, 설치 공간, 전압과 설치비를 확인하세요.'],['기능·비용','소비전력, 정격 용량, 유지·소모품 비용을 공식 사양에서 확인하세요.'],['보증','배송·설치·수리 및 부품 보증 조건을 확인하세요.']],
 food:[['영양성분표','동일 제공량 또는 100g/100mL 기준으로 단백질·탄수화물·지방을 비교하세요.'],['원재료·알레르기','원재료와 알레르기 표시, 유통기한 및 보관 방법을 확인하세요.'],['단위 가격','용량 및 개수를 확인해 동일한 단위 기준으로 가격을 비교하세요.']],
 sport:[['목적·규격','사용 목적과 공식 규격, 소재, 크기 조절 여부를 확인하세요.'],['사용 조건','공식 사용 안내, 내구성과 안전 관련 표기를 확인하세요.'],['교환·보증','구성품, 소모품과 교환 또는 보증 조건을 확인하세요.']],
 car:[['차종·트림','차종과 트림별 공식 사양, 옵션 및 실제 가격을 확인하세요.'],['보유 비용','연료 또는 충전, 보험, 정비와 보증 조건을 비교하세요.'],['직접 확인','공식 시승에서 공간, 조작성과 편의 기능을 확인하세요.']]
};
const btn=(label,act,attrs='',cl='')=>'<button type="button" class="btn '+cl+'" data-act="'+act+'" '+attrs+'>'+esc(label)+'</button>';
const mark=r=>'<span class="brand-mark detail-mark" style="background:'+esc(r.color)+'">'+esc(r.en.replace(/[^a-zA-Z0-9가-힣]/g,'').slice(0,2).toUpperCase())+'</span>';
const groupName=r=>groups.find(g=>g.id===r.group)?.name||r.group;
const meter=(v,max,cls='')=>'<div class="detail-meter '+cls+'" aria-hidden="true"><i style="--width:'+Math.min(100,Math.max(0,(v??0)/Math.max(1,max)*100))+'%"></i></div>';
const panel=(title,body,cls='')=>'<section class="detail-section '+cls+'"><h3>'+esc(title)+'</h3>'+body+'</section>';
const badge=t=>'<span class="detail-kicker">'+esc(t)+'</span>';

export function renderBrandDetail(row,weights){
 const a=analyzeDetail(row,weights),{total,rank:position,avg,peers,metrics,ranked,others,components}=a;
 const diff=total==null||avg==null?null:round(total-avg);
 const hero='<div class="detail-hero"><div class="detail-identity">'+mark(row)+'<div>'+badge(groupName(row)+' · '+row.sub)+'<h2>'+esc(row.name)+'</h2><p>'+esc(row.en)+' · '+esc(row.sub)+'</p></div></div><div class="detail-score-block"><div class="detail-large-score"><strong>'+fmt(total)+'</strong><span>/100</span></div><span>맞춤 종합 점수 · 시연용</span>'+meter(total,100,'score-meter')+'</div><div class="detail-hero-ranks"><div><span>분야 내 순위</span><strong>'+(position==null?'—':position+'위')+' <small>/ '+peers.length+'개</small></strong></div><div><span>분야 평균 대비</span><strong>'+signed(diff)+' <small>점</small></strong></div></div></div>';
 const metricCards=metrics.map(m=>'<div class="detail-metric"><span>'+m.label+'</span><strong>'+ (m.key==='price'?money(m.value):fmt(m.value)+'<small>'+m.unit+'</small>')+'</strong><div class="detail-mini-meta">'+(m.rank!==null?'분야 '+m.rank+'위':'시연용 가격')+'</div>'+meter(m.value,m.max)+'</div>').join('');
 const componentRows=components.map(c=>'<div class="detail-component"><div><strong>'+esc(c.label)+'</strong><span>비중 '+fmt(c.weight)+'%</span></div>'+meter(c.contribution,c.weight||100)+'<div><span>원점수 '+fmt(c.value)+'</span><b>'+fmt(c.contribution)+'점 반영</b></div></div>').join('');
 const compareRows=metrics.map(m=>'<div class="detail-benchmark-row"><div><strong>'+m.label+'</strong><span>분야 평균 '+fmt(m.avg)+m.unit+'</span></div><div class="benchmark-bars">'+meter(m.value,m.max)+meter(m.avg,m.max,'avg-meter')+'</div><div><strong>'+fmt(m.value)+m.unit+'</strong><span>차이 '+signed(m.diff)+m.unit+'</span></div></div>').join('');
 const rankRows=ranked.slice(0,5).concat(position>5?[ranked.find(x=>x.row.id===row.id)].filter(Boolean):[]).map(x=>'<button class="detail-rankrow '+(x.row.id===row.id?'current':'')+'" data-act="detail" data-id="'+esc(x.row.id)+'"><span class="rank-number">'+(x.rank??'—')+'</span>'+mark(x.row)+'<span class="rank-name"><strong>'+esc(x.row.name)+'</strong><small>'+esc(x.row.sub)+(x.row.id===row.id?' · 현재 보기':'')+'</small></span><span class="rank-score">'+fmt(x.score)+'점</span></button>').join('');
 const brandAvg=mean(others.map(x=>x.score).filter(Number.isFinite));
 const brandBest=others.find(x=>x.score!==null);
 const otherRows=others.map(x=>'<button class="detail-category-row '+(x.row.id===row.id?'current':'')+'" data-act="detail" data-id="'+esc(x.row.id)+'"><span><strong>'+esc(x.row.sub)+'</strong><small>'+esc(groupName(x.row))+(x.row.id===row.id?' · 현재 보기':'')+'</small></span><span>'+fmt(x.score)+'점'+meter(x.score,100)+'</span></button>').join('');
 return hero+'<div class="detail-source-note"><strong>시연용 정보</strong><span>브랜드와 제품 분야는 실제 명칭이며 점수, 평점, 판매량, 가격은 가상 데이터입니다. 아래 순위·평균·차이는 이 예시 데이터에서 계산했어요.</span></div><div class="detail-stat-layout">'+metricCards+'</div>'+
 '<div class="detail-dashboard">'+panel('분야 평균과 비교','<div class="detail-legend"><span><i></i> 선택 브랜드</span><span><i class="avg"></i> 분야 평균</span></div>'+compareRows)+panel('종합 점수의 계산 근거','<p class="detail-subtext">내 평가 비중을 적용해 항목별 기여 점수를 계산합니다.</p>'+componentRows+'<div class="detail-total"><span>합산 점수</span><strong>'+fmt(total)+'점</strong></div><p class="detail-subtext">판매 실적은 동일 분야의 최대 판매량에 대한 상대 비율입니다. 반올림으로 표시 항목 합계에 차이가 날 수 있어요.</p>'+btn('평가 비중 변경','weights','','small'))+
 panel(row.sub+' 분야 순위','<p class="detail-subtext">가중 종합 점수 기준 · '+peers.length+'개 브랜드</p>'+rankRows+'<p class="detail-subtext">동점은 같은 순위로 표시합니다. 실제 시장점유율이 아닙니다.</p>')+
 panel(row.name+'의 제품 분야','<p class="detail-subtext">분야별로 평가 점수가 다릅니다. 원하는 분야를 선택하세요.</p>'+otherRows+'<div class="detail-brand-summary"><div><span>평가 분야</span><strong>'+others.length+'개</strong></div><div><span>전체 분야 평균</span><strong>'+fmt(brandAvg)+'점</strong></div><div class="detail-brand-best"><span>가장 높은 분야</span><strong>'+(brandBest?esc(brandBest.row.sub)+' '+fmt(brandBest.score)+'점':'—')+'</strong></div></div><p class="detail-subtext">평가 분야 평균은 각 분야의 종합 점수를 단순 평균한 참고값입니다.</p>'+btn('전체 분야 탐색','brand','data-brand="'+esc(row.brandId)+'"','small'))+
 panel('구매 전 확인할 항목','<p class="detail-subtext">개별 제품의 정확한 사양·후기 등은 아직 수집하지 않았습니다. 상품 선택 시 다음 항목을 확인해 보세요.</p><div class="detail-checklist">'+(checklists[row.group]||[]).map(([title,body])=>'<div><span aria-hidden="true">✓</span><div><strong>'+esc(title)+'</strong><p>'+esc(body)+'</p></div></div>').join('')+'</div>','detail-wide')+
 panel('데이터 출처와 해석','<div class="detail-provenance"><div><h4>현재 정보</h4><p>평점·판매·대표 가격은 시연용 수치입니다. 실제 시간별 가격이나 리뷰 변화는 제공하지 않습니다.</p></div><div><h4>실제 GenRank 데이터</h4><p>GenRank API 연결 후 공식 AI 추천 순위를 조회할 수 있습니다. 평점과 판매량은 독립적인 출처가 필요합니다.</p>'+btn('실제 데이터로 이동','page','data-page="live"','small')+'</div></div>','detail-wide')+'</div>';
}
export function brandDetailActions(row,state){
 const tool=row.group==='shoes'||row.group==='clothes'?btn('사이즈 추천','studio-open','data-studio-page="fit" data-tab="'+(row.group==='shoes'?'shoe':'apparel')+'" data-brand="'+esc(row.brandId)+'"','active'):row.group==='food'?btn('영양성분 찾기','studio-open','data-studio-page="nutrition"','active'):'';
 return tool+btn(state.compare.includes(row.id)?'✓ 비교 중':'＋ 비교에 추가','compare-add','data-id="'+esc(row.id)+'" aria-pressed="'+state.compare.includes(row.id)+'"','')+btn(state.favorites.includes(row.id)?'♥ 저장됨':'♡ 관심 저장','favorite','data-id="'+esc(row.id)+'" aria-pressed="'+state.favorites.includes(row.id)+'"','')+btn('닫기','close-modal','','primary');
}
const foodMetrics=[['protein','단백질'],['carb','탄수화물'],['fat','지방'],['sugar','당류']];
export function renderFoodDetail(food,basis){
 const unit=food.unit==='g'?'100g':'100mL',normalized=food.unit==='g'?'g100':'ml100';
 const selectedBasis=basis==='serving'?'1회 제공량':unit+'당';
 return '<div class="detail-hero food-detail-hero"><div class="detail-identity"><span class="food-mark detail-mark">'+esc(food.brand.slice(0,2))+'</span><div>'+badge(food.category+' · '+food.region)+'<h2>'+esc(food.name)+'</h2><p>'+esc(food.brand)+'</p></div></div><div class="detail-score-block"><span>라벨의 1회 제공량</span><div class="detail-large-score"><strong>'+fmt(food.amount)+'</strong><span>'+esc(food.unit)+'</span></div></div></div>'+
 '<div class="detail-source-note"><strong>'+(food.custom?'직접 입력 · 미검증':'제조사 공개 영양정보')+'</strong><span>현재 비교 기준: '+selectedBasis+'. 식품별 제공량과 영양표 표시 기준이 다를 수 있습니다.</span></div>'+
 '<div class="detail-stat-layout food-detail-metrics">'+foodMetrics.map(([k,label])=>'<div class="detail-metric"><span>'+label+'</span><strong>'+fmt(nutrient(food,k,basis))+'<small>'+ (nutrient(food,k,basis)==null?'':'g')+'</small></strong><div class="detail-mini-meta">'+selectedBasis+'</div></div>').join('')+'</div>'+
 '<div class="detail-dashboard">'+panel('영양성분 상세표','<table class="food-label-table"><thead><tr><th>성분</th><th>1회 제공량</th><th>'+unit+'당</th></tr></thead><tbody>'+foodMetrics.map(([k,l])=>'<tr><th>'+l+'</th><td>'+fmt(food[k])+(food[k]==null?'':'g')+'</td><td>'+fmt(nutrient(food,k,normalized))+(food[k]==null?'':'g')+'</td></tr>').join('')+'</tbody></table><p class="detail-subtext">— 은 공개된 수치가 없다는 뜻이며 0g이 아닙니다. 환산값은 표시된 제공량을 기준으로 계산합니다.</p>')+
 panel('라벨 정보','<dl class="detail-definitions"><dt>브랜드</dt><dd>'+esc(food.brand)+'</dd><dt>식품 분류</dt><dd>'+esc(food.category)+'</dd><dt>판매 지역·형태</dt><dd>'+esc(food.region)+'</dd><dt>제공량</dt><dd>'+fmt(food.amount)+esc(food.unit)+'</dd><dt>출처</dt><dd>'+(food.custom?'사용자가 입력한 라벨':'제조사 공식 제품 정보')+'</dd></dl>'+(food.source?'<a class="btn primary" target="_blank" rel="noreferrer" href="'+esc(food.source)+'">제조사 원본 영양표</a>':'<p class="detail-subtext">실제 포장지와 비교해 수치를 확인하세요.</p>'))+
 panel('구매 전 확인할 항목','<div class="detail-checklist">'+checklists.food.map(([t,b])=>'<div><span aria-hidden="true">✓</span><div><strong>'+esc(t)+'</strong><p>'+esc(b)+'</p></div></div>').join('')+'</div><p class="detail-subtext">이 도구는 함량 비교용이며 개인별 식단 또는 섭취량을 권장하지 않습니다.</p>','detail-wide')+'</div>';
}
export function lookupFood(id,custom=[]){return [...foods,...custom].find(f=>f.id===id)}
