// 제품 이미지: 3D로 렌더링한 PNG를 WebP로 줄인 파일(assets/img/SKUxxxx.webp). 렌더링 코드는 tools/render3d/ 에 있다.
const art = p => `<img src="assets/img/${p.id}.webp" alt="${p.brand} ${p.line} ${p.form}" width="800" height="1000" loading="lazy" decoding="async">`;
