# BrandLens

[공개 웹 앱 / Live demo](https://brandlens-score-76fk9.bracedcup64.chatgpt.site)

한국어로 브랜드를 검색하고 제품 분야별 데이터를 비교하는 모바일 웹 앱입니다. 의류·신발 공식 치수표 기반 추천, 영양정보 검색, 다크 모드 및 접근성 개선을 포함합니다. GenRank API 실제 데이터 화면은 API 키 연결이 필요합니다.

## AI 도구 사용 범위
- 사용 도구: ChatGPT (코드 구현, UI 디자인, 자료 정리, 테스트 및 오류 수정 지원).
- 앱 아이디어, 기능 요구사항, 반복 수정 방향은 사용자가 제안했습니다.
- 추천 결과는 공식 자료 및 규칙 기반 계산이며 별도 생성형 AI 모델 호출이 아닙니다.

## GenRank API 사용 경로
- `GET /api/v2/categories` (카테고리 검색)
- `GET /api/v2/categories/{key}/rankings` (분야별 순위)
- `GET /api/v2/entities/search` (브랜드 검색)
- `GET /api/v2/entities/{id}/overview` (브랜드 개요와 순위 이력)

출처: [GenRank.com](https://www.genrank.com/data) · [공식 API 문서](https://www.genrank.com/data/api)

API 실연동은 유효한 API 키가 필요합니다. 데모 브랜드 점수, 평점, 판매량, 가격은 가상 수치이며 공식 순위와 구분됩니다. API 키는 서버 환경 변수로 주입하고 GitHub 저장소에는 넣지 않습니다.
Mobile-first, Korean-language brand/category discovery and comparison prototype.

## Run
- `npm run test` validates example data and search/filter/score logic.
- `npm run dev` runs the local preview.
- `npm run build` generates a Cloudflare Worker ES module in `dist/server/index.js`.

## Data
- Demo: 76 brand names and 187 fictional brand/category evaluation rows. Every synthetic score, price, review average, and sales figure is demo-only. The dataset is extensible in app/data.js.
- Live: official GenRank v2 API, via a server-only request relay to https://www.genrank.com/api/v2. Supports category list/search, category rankings, entity search (including API-supported fuzzy matching), entity overview and ranked category history. GenRank.com is attributed in the live UI.
- Use the server secret GENRANK_API_KEY or enter your own key for the current browser session. No key lives in source or localStorage. The server will prefer a configured secret. Do not share keys or commit them. The published app is publicly accessible. The API integration requires a valid key; the demo remains available without one.
- Live data is not mixed with synthetic reviews, pricing or sales. These require independently sourced and verified records and are marked unavailable. Composite live scores are withheld.
- Live relative position score is calculated from category rank and total (not GenRank raw score or consumer quality). Compare within the same category.

## Demo score
Weighted average of sample AI recommendation (35%), consumer star rating × 20 (30%), same-category sale volume normalized to the largest sample volume in that category (20%), and sample price competitiveness (15%). Weights are editable. Missing required data means no composite. Demo scores have no real-world evidentiary meaning.

Search uses deterministic Korean initials, edit-distance, brand aliases, category/intent synonyms and simple natural-language numeric conditions. Live entity search uses GenRank's search API; no LLM API is configured.

## Fit Studio and Nutrition Lab
- Theme switch (light and dark), remembered in localStorage; follows system preference on first visit. Responsive glass panels, gradients and reduced-motion support.
- Clothing: official size-chart comparisons for supported Nike, Adidas and H&M adult chart categories; use chest or hip measurements with optional waist, height and fit/feature notes. Weight is not used for size determination. Coverage, chart region and links are shown; product-specific sizing may differ.
- Shoes: official adult Nike, Adidas and New Balance length charts. A supported brand/size question can auto-populate a conversion. Measured foot length is preferred over a label-based estimate; brand/model fit is not guaranteed.
- Nutrition: 16 manufacturer-labeled product examples, including one with protein only. Source links and region are shown. Filter and sort by protein, carbohydrate and fat, per labeled serving or separate 100 g/100 mL comparisons. Missing values are never assumed to meet bounded criteria. User-added label values are not verified. Food comparison does not prescribe any diet or intake.
- Fit and nutrition recommendations are deterministic, not generative AI. Measurements, personal nutrition filters and user-added labels remain in page memory; no server submission or persistent saving.

## v3 detail and scroll
- Full-height responsive detail dialogs with permanently visible close control, separate scroll body, persistent footer actions, viewport resize handling, locked background, Escape and keyboard focus handling.
- Brand analytics derive ranks, peer means, differences and score contributions only from the fictional demonstration dataset. No fabricated historical trends. Nutrition detail shows the original serving and normalized values with official label sources.
- Unit tests cover every demo brand/category and every food detail template. Development-only /__mobile-qa renders the app in a 390px-wide viewport for browser QA; this endpoint is not bundled into production.
