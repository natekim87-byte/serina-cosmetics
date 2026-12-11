const $ = (s, r=document) => r.querySelector(s), $$ = (s, r=document) => [...r.querySelectorAll(s)];
const won = n => '₩' + n.toLocaleString('ko-KR');
const byId = Object.fromEntries(PRODUCTS.map(p => [p.id, p]));
const title = p => `${p.line} ${p.form}` + (p.size && p.form !== '세트' ? ` ${p.size}` : '');
const stars = r => '★'.repeat(Math.round(r)) + '☆'.repeat(5 - Math.round(r));
const store = { get(k, d){ try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }, set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)) } catch {} } };
let cart = store.get('serina-cart', {}), wish = new Set(store.get('serina-wish', []));

/* ---------- 쇼핑 그리드 ---------- */
const TABS = [['best','베스트'],['new','신제품'],['skincare','스킨케어'],['makeup','메이크업'],['suncare','선케어'],['bodyhair','바디·헤어'],['set','세트']];
let tab = 'best', expanded = false;
function list(){
  const all = PRODUCTS.filter(p => p.cat !== 'x');
  if (tab === 'best') return [...all].sort((a,b) => b.reviews - a.reviews);
  if (tab === 'new') return all.filter(p => p.new);
  return all.filter(p => p.cat === tab);
}
function card(p){
  return `<article class="card"><div class="pic">${p.new ? '<span class="tag new">NEW</span>' : (p.reviews > 4000 ? '<span class="tag">BEST</span>' : '')}
    <button class="heart ${wish.has(p.id) ? 'on' : ''}" data-heart="${p.id}" aria-label="찜하기">${wish.has(p.id) ? '♥' : '♡'}</button>${art(p)}
    <button class="add" data-add="${p.id}">장바구니 담기</button></div>
    <div class="br">${p.brand}</div><h4>${title(p)}</h4>
    <div class="meta"><span class="price">${won(p.price)}</span><span><span class="stars">${stars(p.rating)}</span> ${p.rating} (${p.reviews.toLocaleString()})</span></div></article>`;
}
function renderShop(){
  $('#tabs').innerHTML = TABS.map(([k,l]) => `<button class="tab ${k===tab?'on':''}" data-tab="${k}">${l}</button>`).join('');
  const items = list(), shown = expanded ? items : items.slice(0, 8);
  $('#grid').innerHTML = shown.map(card).join('');
  const m = $('#more'); m.hidden = items.length <= 8;
  m.firstElementChild.textContent = expanded ? '접기' : `전체 보기 (${items.length})`;
}

/* ---------- 장바구니 ---------- */
function renderCart(){
  const ids = Object.keys(cart), n = ids.reduce((s,i) => s + cart[i], 0), sum = ids.reduce((s,i) => s + cart[i] * byId[i].price, 0);
  const b = $('#cartCount'); b.textContent = n; b.hidden = !n;
  $('#cartList').innerHTML = ids.length ? ids.map(i => { const p = byId[i]; return `<li><div style="width:64px">${art(p)}</div><div><b>${title(p)}</b><br><span style="color:var(--mute)">${p.brand} · ${cart[i]}개</span><br>${won(p.price * cart[i])}</div><button data-rm="${i}">삭제</button></li>`; }).join('') : '<div class="empty">장바구니가 비어 있어요.</div>';
  $('#cartSum').textContent = won(sum);
  $('#cartFree').textContent = sum === 0 ? '30,000원 이상 구매 시 무료배송' : sum >= 30000 ? '무료배송 혜택이 적용됩니다' : `${won(30000 - sum)} 더 담으면 무료배송`;
  store.set('serina-cart', cart);
}
function addToCart(id){ cart[id] = (cart[id] || 0) + 1; renderCart(); openCart(); }
const openCart = () => { $('#drawer').classList.add('on'); $('#scrim').classList.add('on'); };
const closeCart = () => { $('#drawer').classList.remove('on'); $('#scrim').classList.remove('on'); };

/* ---------- 루틴 추천 ---------- */
const CONCERNS = [['hydra','수분','💧','히알루론'],['calm','진정','🌿','시카'],['bright','브라이트닝','🍊','비타C'],['firm','탄력','✨','콜라겐'],['barrier','장벽','🛡','세라마이드'],['trouble','트러블','🌱','어성초']];
let concern = 'calm';
function pick(line, form){ return PRODUCTS.find(p => p.brand === '세린아 더마' && p.line.startsWith(line) && p.form === form); }
function renderRoutine(){
  $('#rchips').innerHTML = CONCERNS.map(([k,l,e]) => `<button class="chip ${k===concern?'on':''}" data-concern="${k}"><i>${e}</i><b>${l}</b></button>`).join('');
  const line = CONCERNS.find(c => c[0] === concern)[3];
  const items = [pick(line,'토너'), pick(line,'세럼') || pick(line,'앰플'), pick(line,'크림'), PRODUCTS.find(p => p.line.startsWith('데일리') && p.form === '선크림')].filter(Boolean);
  const names = ['토너','세럼','크림','선크림'];
  $('#steps').innerHTML = items.map((p,i) => `<div class="step"><span class="n">0${i+1}</span>${art(p)}<small>${names[i]}</small><b>${p.line} ${p.form}</b><small>${won(p.price)}</small></div>`).join('');
  const sum = items.reduce((s,p) => s + p.price, 0);
  $('#rtotal').innerHTML = `<div><small style="color:var(--mute)">루틴 4종 합계</small><br><b>${won(sum)}</b></div><button class="btn btn-dark" id="addRoutine">루틴 전체 담기</button>`;
  $('#addRoutine').onclick = () => { items.forEach(p => cart[p.id] = (cart[p.id]||0) + 1); renderCart(); openCart(); };
}

/* ---------- 이벤트 ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-tab],[data-add],[data-heart],[data-rm],[data-concern],#more button,#cartBtn,#closeCart,#scrim,.burger,.mnav a');
  if (!t) return;
  if (t.dataset.tab){ tab = t.dataset.tab; expanded = false; renderShop(); }
  else if (t.dataset.add) addToCart(t.dataset.add);
  else if (t.dataset.heart){ const i = t.dataset.heart; wish.has(i) ? wish.delete(i) : wish.add(i); store.set('serina-wish', [...wish]); t.classList.toggle('on'); t.textContent = wish.has(i) ? '♥' : '♡'; }
  else if (t.dataset.rm){ delete cart[t.dataset.rm]; renderCart(); }
  else if (t.dataset.concern){ concern = t.dataset.concern; renderRoutine(); }
  else if (t.matches('#more button')){ expanded = !expanded; renderShop(); }
  else if (t.id === 'cartBtn') openCart();
  else if (t.id === 'closeCart' || t.id === 'scrim') closeCart();
  else if (t.matches('.burger')) $('#mnav').classList.toggle('on');
  else if (t.matches('.mnav a')) $('#mnav').classList.remove('on');
});
$('#newsForm').addEventListener('submit', e => { e.preventDefault(); $('#newsOk').textContent = '구독해 주셔서 감사합니다. (데모 사이트라 실제 발송은 되지 않아요)'; e.target.reset(); });
$$('[data-art]').forEach(el => { const p = byId[el.dataset.art]; if (p) el.innerHTML = art(p); });
$$('.hero-art').forEach(el => { const p = byId[el.dataset.sku]; el.innerHTML = art(p); });
renderShop(); renderCart(); renderRoutine();
const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 }) : null;
const reveal = () => $$('.head,.bcard,.card:not(.rv),.chip,.step,.ing,.rev,.story .cols>*,.stats,.total').forEach(el => { if (el.classList.contains('rv')) return; el.classList.add('rv'); io ? io.observe(el) : el.classList.add('in'); });
reveal(); new MutationObserver(reveal).observe($('#grid'), { childList: true });
