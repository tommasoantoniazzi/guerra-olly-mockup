/* Shared logic for the Box mockups (no real orders) */
(function(){
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const eur=n=>'€'+n.toFixed(2).replace('.',',');
const state={size:'Piccola 29 cm',price:64,old:77,sku:'LAP808',qty:1,cart:[]};
/* size selector */
function setSize(b){
  $$('[data-size]').forEach(x=>{const on=x.dataset.size===b.dataset.size;x.classList.toggle('is-on',on);x.setAttribute('aria-pressed',on)});
  state.size=b.dataset.label;state.price=+b.dataset.price;state.old=+b.dataset.old;state.sku=b.dataset.sku;
  const map={price:eur(state.price),old:eur(state.old),save:'–'+eur(state.old-state.price),sku:state.sku,w:b.dataset.w,lm:b.dataset.lm,len:b.dataset.len,label:b.dataset.label,rate:eur(state.price/3)};
  Object.entries(map).forEach(([k,v])=>$$('[data-v-'+k+']').forEach(e=>e.textContent=v));
  document.documentElement.dataset.size=b.dataset.size;
}
$$('[data-size]').forEach(b=>b.addEventListener('click',()=>setSize(b)));
/* qty */
$$('[data-qty]').forEach(q=>{const i=$('input',q);$$('button',q).forEach(b=>b.addEventListener('click',()=>{i.value=Math.max(1,Math.min(20,(+i.value||1)+(b.dataset.d==='+'?1:-1)));state.qty=+i.value;}));i.addEventListener('change',()=>state.qty=Math.max(1,+i.value||1));});
/* cart drawer */
const drawer=$('#cart');
function render(){
  if(!drawer)return;const list=$('[data-lines]',drawer);list.innerHTML='';let tot=0,n=0;
  state.cart.forEach((l,ix)=>{tot+=l.price*l.qty;n+=l.qty;const d=document.createElement('div');d.className='cl';
    d.innerHTML=`<img src="${l.img}" alt=""><div><b>Applique Box – Bianco</b><span>${l.size} · ${l.sku}</span><div class="cq"><button data-i="${ix}" data-d="-" aria-label="Meno">–</button><em>${l.qty}</em><button data-i="${ix}" data-d="+" aria-label="Più">+</button></div></div><strong>${eur(l.price*l.qty)}</strong>`;list.appendChild(d);});
  if(!state.cart.length)list.innerHTML='<p class="empty">Il carrello è vuoto.</p>';
  $$('[data-total]').forEach(e=>e.textContent=eur(tot));$$('[data-count]').forEach(e=>{e.textContent=n;e.classList.toggle('on',n>0)});
  const left=Math.max(0,99-tot),bar=$('[data-ship-bar]',drawer),msg=$('[data-ship-msg]',drawer);
  if(bar)bar.style.width=Math.min(100,tot/99*100)+'%';
  if(msg)msg.innerHTML=left>0?`Ti mancano <b>${eur(left)}</b> per la spedizione gratuita (sopra €99)`:'<b>Spedizione gratuita</b> sbloccata';
  $$('.cq button',list).forEach(b=>b.addEventListener('click',()=>{const l=state.cart[+b.dataset.i];l.qty+=b.dataset.d==='+'?1:-1;if(l.qty<1)state.cart.splice(+b.dataset.i,1);render();}));
}
function open(){if(!drawer)return;drawer.classList.add('on');document.body.classList.add('cart-open');}
function close(){if(!drawer)return;drawer.classList.remove('on');document.body.classList.remove('cart-open');}
$$('[data-add]').forEach(b=>b.addEventListener('click',()=>{
  const img=b.dataset.img||($('[data-cart-img]')||{}).getAttribute?.('src')||'../box-assets/img/studio.jpg';
  const ex=state.cart.find(l=>l.sku===state.sku);if(ex)ex.qty+=state.qty;else state.cart.push({size:state.size,sku:state.sku,price:state.price,qty:state.qty,img});
  b.classList.add('done');const t=b.innerHTML;b.innerHTML='Aggiunto ✓';setTimeout(()=>{b.innerHTML=t;b.classList.remove('done')},1400);
  render();setTimeout(open,350);}));
$$('[data-open-cart]').forEach(b=>b.addEventListener('click',open));
$$('[data-close-cart]').forEach(b=>b.addEventListener('click',close));
document.addEventListener('keydown',e=>{if(e.key==='Escape')close();});
$$('[data-checkout]').forEach(b=>b.addEventListener('click',()=>{const n=$('[data-demo-note]');if(n){n.classList.add('on');}}));
render();
/* before/after: drag or scroll-linked */
$$('[data-ba]').forEach(root=>{
  const st=$('.ba-stage',root)||root;let pos=+(root.dataset.start||50),drag=false,anim;
  const set=p=>{pos=Math.max(0,Math.min(100,p));root.style.setProperty('--pos',pos+'%');root.style.setProperty('--k',(pos/100).toFixed(3));if(root.dataset.kTarget){const t=document.querySelector(root.dataset.kTarget);if(t)t.style.setProperty('--k',(pos/100).toFixed(3));}root.classList.toggle('is-lit',pos>55);};
  const fx=e=>{const r=st.getBoundingClientRect();return (e.clientX-r.left)/r.width*100};
  if(root.dataset.ba!=='scroll'){
    st.addEventListener('pointerdown',e=>{drag=true;cancelAnimationFrame(anim);st.setPointerCapture(e.pointerId);set(fx(e));root.classList.add('is-drag')});
    st.addEventListener('pointermove',e=>{if(drag)set(fx(e))});
    const end=()=>{drag=false;root.classList.remove('is-drag')};st.addEventListener('pointerup',end);st.addEventListener('pointercancel',end);
    st.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')set(pos-5);if(e.key==='ArrowRight')set(pos+5)});
  }
  const to=t=>{cancelAnimationFrame(anim);const s=pos,t0=performance.now(),d=1000;(function f(n){const k=Math.min(1,(n-t0)/d),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;set(s+(t-s)*e);if(k<1)anim=requestAnimationFrame(f)})(t0)};
  $$('[data-ba-set]',root.closest('[data-ba-wrap]')||root).forEach(b=>b.addEventListener('click',()=>to(+b.dataset.baSet)));
  root._to=to;set(pos);
  if(root.dataset.ba==='scroll'){const sec=root.closest('[data-ba-track]')||root;
    const upd=()=>{const r=sec.getBoundingClientRect(),h=innerHeight;const k=sec.dataset.baTrack==='sticky'?(-r.top+40)/(r.height-h*1.15):(h*0.75-r.top)/(r.height-h*0.5);set(Math.max(0,Math.min(1,k))*100);sec.style.setProperty('--k',Math.max(0,Math.min(1,k)).toFixed(3))};
    addEventListener('scroll',upd,{passive:true});upd();}
  else if(root.dataset.intro!==undefined&&'IntersectionObserver' in window){const io=new IntersectionObserver(en=>{if(en[0].isIntersecting){io.disconnect();setTimeout(()=>{set(pos);to(100);setTimeout(()=>to(+(root.dataset.start||50)),1400)},400)}},{threshold:.5});io.observe(root);}
});
/* light switch (whole section) */
$$('[data-switch]').forEach(b=>b.addEventListener('click',()=>{const t=document.querySelector(b.dataset.switch);const on=!t.classList.contains('lit');t.classList.toggle('lit',on);b.setAttribute('aria-pressed',on);$$('[data-switch-label]').forEach(e=>e.textContent=on?'Accesa':'Spenta');}));
/* sticky bar */
const box=$('[data-buybox]');
if(box&&'IntersectionObserver' in window){new IntersectionObserver(en=>{document.body.classList.toggle('show-sticky',!en[0].isIntersecting&&en[0].boundingClientRect.top<0)},{threshold:0}).observe(box);}
/* reveal + draw */
if('IntersectionObserver' in window){const io=new IntersectionObserver(en=>en.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.15,rootMargin:'0px 0px -6% 0px'});$$('.rv,.draw').forEach(e=>io.observe(e));}else $$('.rv,.draw').forEach(e=>e.classList.add('in'));
/* gentle parallax */
const par=$$('[data-par]');if(par.length&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const f=()=>{par.forEach(el=>{const r=el.parentElement.getBoundingClientRect();const k=(r.top+r.height/2-innerHeight/2)/innerHeight;el.style.transform=`translate3d(0,${(k*(+el.dataset.par||40)).toFixed(1)}px,0) scale(1.08)`})};addEventListener('scroll',f,{passive:true});f();}
/* thumbs → main image */
$$('[data-thumb]').forEach(t=>t.addEventListener('click',()=>{const m=$(t.dataset.target||'[data-main]');if(!m)return;m.style.opacity=.2;setTimeout(()=>{m.src=t.dataset.thumb;m.style.opacity=1},150);$$('[data-thumb]').forEach(x=>x.classList.toggle('is-on',x===t));const c=$('[data-main-cap]');if(c&&t.dataset.cap)c.textContent=t.dataset.cap;}));
})();
