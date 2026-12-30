import {groups,rows,defaultWeights} from './data.js';
export const normalize=s=>String(s??'').toLowerCase().replace(/[^a-z0-9가-힣ㄱ-ㅎㅏ-ㅣ]/g,'');
const CHO='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
export const initials=s=>[...s].map(c=>{let code=c.charCodeAt(0)-44032;return code>=0&&code<11172?CHO[Math.floor(code/588)]:c}).join('');
export function distance(a,b){
 let r=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){let n=[i];for(let j=1;j<=b.length;j++)n[j]=Math.min(n[j-1]+1,r[j]+1,r[j-1]+(a[i-1]===b[j-1]?0:1));r=n;}return r[b.length];
}
export function similarity(t,v){
 t=normalize(t);v=normalize(v);if(!t||!v)return 0;if(t===v)return 100;
 if(/^[ㄱ-ㅎ]+$/.test(t)&&initials(v).includes(t))return 95;
 if(t.length>=2&&v.includes(t))return 75;
 if(v.length>=2&&t.includes(v))return 55;
 if(t.length>=3&&v.length>=3){let d=distance(t,v);if(d<=Math.max(1,Math.floor(t.length*.24)))return 63-d;}
 const a=t.normalize('NFD'),b=v.normalize('NFD');
 if(t.length>=2&&v.length>=2&&Math.abs(a.length-b.length)<=3&&distance(a,b)<=Math.max(1,Math.floor(a.length*.18)))return 58;
 return 0;
}
const synonyms={
 '러닝화':['러닝','런닝화','러닝슈즈','런닝','마라톤','달리기','쿠션','발편한','운동화','running'],
 '스니커즈':['운동화','스니커','스니커스','데일리 신발','신발','스포츠화','sneakers'],
 '등산화':['등산','트레킹','아웃도어','하이킹','트레일'],
 '구두':['정장 신발','신발','로퍼','드레스 슈즈'],
 '캐주얼 의류':['옷','티셔츠','데일리','캐주얼','바지','재킷','잠바','점퍼','셔츠','의류','패션'],
 '스포츠 의류':['운동복','운동 옷','헬스복','트레이닝','요가','레깅스','스포츠웨어'],
 '아웃도어 의류':['등산복','잠바','점퍼','아웃도어','등산','패딩'],
 'SPA 의류':['가성비 옷','저렴한 옷','기본템','티셔츠','바지'],
 '스킨케어':['보습','건성','건조','민감','크림','세럼','수분크림','토너','로션','스킨','기초','수분','피부','화장품'],
 '선크림':['썬크림','선블록','썬블록','자외선','sunscreen','민감','화장품'],
 '메이크업':['쿠션','파운데이션','화장','색조','아이섀도','화장품'],
 '립 제품':['립스틱','틴트','립밤','입술','립글로스','화장품'],
 '백팩':['책가방','배낭','가방'],'핸드백':['가방','숄더백','토트백'],'여행용 가방':['캐리어','여행가방','여행','짐'],
 '명품 가방':['명품','가방','백'],'명품 액세서리':['명품','지갑','쥬얼리'],'명품 의류':['명품','옷'],
 '샴푸':['머리','두피','탈모','비듬'],'헤어케어':['트리트먼트','헤어','손상','드라이기'],'바디워시':['바디','샤워','비누'],
 '스마트폰':['휴대전화','휴대폰','핸드폰','폰','스맛폰','모바일'],'노트북':['랩탑','컴퓨터','맥북'],'태블릿':['패드','아이패드','탭'],'이어폰':['헤드폰','버즈','에어팟'],
 '청소기':['로봇청소기','무선청소기','청소'],'TV':['티비','텔레비전','티브이'],'냉장고':['냉동고'],'세탁기':['빨래'],
 '라면':['즉석라면','라멘','컵라면'],'과자':['스낵','쿠키'],'커피':['카페','아메리카노','라떼'],'음료':['콜라','주스','음료수'],
 '운동용품':['운동','헬스','피트니스','스포츠'],'운동기구':['헬스','피트니스','덤벨','홈트'],'스포츠 액세서리':['운동','스포츠','액세서리'],
 'SUV':['에스유브이','차','자동차'],'전기차':['EV','전기 자동차','차','자동차'],'세단':['자동차','차','승용차']
};
const patternNum='([0-9][0-9,.]*)';
export const emptyFilters=()=>({score:0,rating:0,sales:0,price:0,ai:0});
export function parseQuery(input){
 let q=input.trim(), out={};
 const take=(r,key,convert)=>{q=q.replace(r,(...a)=>{out[key]=convert(a);return ' '})};
 const num=s=>Number(s.replace(/,/g,''));
 take(/([0-9][0-9,.]*)\s*(만\s*원|천\s*원|원)\s*(?:이하|미만|까지|안쪽)?/gi,'price',a=>Math.round(num(a[1])*(a[2].startsWith('만')?10000:a[2].startsWith('천')?1000:1)));
 take(/(?:소비자\s*)?(?:평점|별점|리뷰점수)(?:이|은|는)?\s*([0-9](?:\.[0-9]+)?)\s*(?:점)?\s*(?:이상|넘는|초과)?/gi,'rating',a=>Math.min(5,num(a[1])));
 take(/(?:판매량|판매)(?:이|은|는)?\s*([0-9][0-9,.]*)\s*(만|천)?\s*(?:개|건)?\s*(?:이상|초과)?/gi,'sales',a=>Math.round(num(a[1])*(a[2]==='만'?10000:a[2]==='천'?1000:1)));
 take(/([0-9][0-9,.]*)\s*(만|천)?\s*개\s*(?:이상|초과)/gi,'sales',a=>Math.round(num(a[1])*(a[2]==='만'?10000:a[2]==='천'?1000:1)));
 take(/(?:AI|추천)\s*(?:추천도|점수)?(?:가|이|는|은)?\s*([0-9]{1,3})\s*점?\s*(?:이상|초과)?/gi,'ai',a=>Math.min(100,num(a[1])));
 take(/(?:종합\s*점수\s*)?([0-9]{1,3})\s*점\s*(?:이상|넘는|초과)/gi,'score',a=>Math.min(100,num(a[1])));
 const words=q.toLowerCase().replace(/추천해\s*줘|찾아\s*줘|알려\s*줘|브랜드|제품|상품|찾기|추천|원한다|원해|정도|그리고|이면서|하면서|이상인|이상|이하인|이하|이고|인기\s*있는|인기|높은|좋은|괜찮은|이런|같은|있을까|해줘|중에서|평점|판매량|소비자|가격|종합|점수|원하는|검색/g,' ').trim().split(/[\s,·]+/).filter(s=>normalize(s).length>0);
 return {filters:out,words};
}
export function searchRelevance(row,words){
 if(!words.length)return 0;
 const group=groups.find(g=>g.id===row.group), names=[row.name,row.en,...row.aliases.split(' ')], tags=[row.sub,group?.name,...(synonyms[row.sub]||[])].filter(Boolean);
 let sum=0,miss=0;
 for(const word of words){
  const bestName=Math.max(0,...names.map(v=>similarity(word,v)));
  const bestTag=Math.max(0,...tags.map(v=>similarity(word,v)));
  if(!bestName&&!bestTag){miss++;continue;}
  sum+=Math.max(bestName*1.25,bestTag);
 }
 return sum===0?-1:sum-miss*25;
}
export const saleScore=(row,all=rows)=>{
 const relevant=all.filter(r=>r.sub===row.sub&&Number.isFinite(r.sales)).map(r=>r.sales);
 return Number.isFinite(row.sales)&&relevant.length?Math.round(100*row.sales/Math.max(...relevant)):null;
};
export function score(row,weights=defaultWeights,all=rows){
 const val=[row.ai,row.rating==null?null:row.rating*20,saleScore(row,all),row.value];
 if(val.some((v,i)=>weights[i]>0&&!Number.isFinite(v))) return null;
 let sum=weights.reduce((a,b)=>a+b,0);
 return sum?Math.round(val.reduce((s,v,i)=>s+(v||0)*weights[i],0)/sum*10)/10:null;
}
export function filterRows(all,state){
 const parsed=parseQuery(state.q||'');
 const words=parsed.words;
 const f={...emptyFilters(),...state.filters,...parsed.filters};
 return all.map(row=>({...row,score:score(row,state.weights,all),relevance:searchRelevance(row,words)})).filter(row=>
  (!state.brandId||row.brandId===state.brandId)&&(!state.group||state.group==='all'||row.group===state.group)&&(!state.sub||state.sub===row.sub)&&(!words.length||row.relevance>0)&&
  (!f.score||(row.score!==null&&row.score>=f.score))&&(!f.rating||(row.rating!==null&&row.rating>=f.rating))&&(!f.sales||(row.sales!==null&&row.sales>=f.sales))&&(!f.price||(row.price!==null&&row.price<=f.price))&&(!f.ai||(row.ai!==null&&row.ai>=f.ai))
 ).sort((a,b)=>{
  if(state.sort==='relevance'&&words.length&&a.relevance!==b.relevance)return b.relevance-a.relevance;
  if(state.sort==='rating')return (b.rating??-1)-(a.rating??-1);
  if(state.sort==='sales')return (b.sales??-1)-(a.sales??-1);
  if(state.sort==='price')return (a.price??Infinity)-(b.price??Infinity);
  if(state.sort==='ai')return (b.ai??-1)-(a.ai??-1);
  return (b.score??-1)-(a.score??-1);
 });
}
