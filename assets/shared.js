(function(){
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const SCENES={
 cortile:{off:'../assets/img/r_cortile_off.jpg',on:'../assets/img/r_cortile_on.jpg',cap:'Cortile con intonaco a calce, sole radente. Render Guerra Lampadari – Olly Antracite.',pos:'50% 50%'},
 villa:{off:'../assets/img/r_villa_off.jpg',on:'../assets/img/r_villa_on.jpg',cap:'Ingresso di una villa all\u2019ora blu, due Olly Bianco ai lati del portone. Render Guerra Lampadari.',pos:'50% 40%'}
};
/* ---------- before/after slider ---------- */
$$('[data-slider]').forEach(root=>{
  const stage=$('.cs-stage',root), off=$('.cs-off',root), on=$('.cs-on',root), cap=$('[data-cap]',root);
  const lblOff=$('.cs-lbl-off',root), lblOn=$('.cs-lbl-on',root);
  let pos=50, drag=false, anim=null;
  function set(p){pos=Math.max(0,Math.min(100,p));root.style.setProperty('--pos',pos+'%');stage.setAttribute('aria-valuenow',Math.round(pos));
    if(lblOff) lblOff.style.opacity=pos<18?0:1; if(lblOn) lblOn.style.opacity=pos>82?0:1;}
  function fromEvent(e){const r=stage.getBoundingClientRect();return (e.clientX-r.left)/r.width*100;}
  stage.addEventListener('pointerdown',e=>{drag=true;cancelAnimationFrame(anim);root.classList.add('is-drag');stage.setPointerCapture(e.pointerId);set(fromEvent(e));});
  stage.addEventListener('pointermove',e=>{if(drag)set(fromEvent(e));});
  const end=()=>{drag=false;root.classList.remove('is-drag');};
  stage.addEventListener('pointerup',end);stage.addEventListener('pointercancel',end);
  stage.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')set(pos-5);if(e.key==='ArrowRight')set(pos+5);});
  $$('[data-set]',root).forEach(b=>b.addEventListener('click',()=>animateTo(+b.dataset.set)));
  function animateTo(t){cancelAnimationFrame(anim);const s=pos,t0=performance.now(),d=900;
    (function f(n){const k=Math.min(1,(n-t0)/d),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;set(s+(t-s)*e);if(k<1)anim=requestAnimationFrame(f);})(t0);}
  $$('[data-scene]',root).forEach(b=>b.addEventListener('click',()=>{
    const sc=SCENES[b.dataset.scene];$$('[data-scene]',root).forEach(x=>x.classList.toggle('is-on',x===b));
    off.src=sc.off;on.src=sc.on;off.style.objectPosition=on.style.objectPosition=sc.pos;if(cap)cap.textContent=sc.cap;}));
  set(50);
  // intro sweep when first visible
  if('IntersectionObserver' in window){const io=new IntersectionObserver(en=>{if(en[0].isIntersecting&&!root.dataset.played){root.dataset.played=1;
    setTimeout(()=>{if(!drag){set(8);setTimeout(()=>animateTo(92),200);setTimeout(()=>animateTo(50),1500);}},350);io.disconnect();}},{threshold:.6});io.observe(root);}
});
/* ---------- sticky buy bar ---------- */
const box=$('[data-buybox]');
if(box&&'IntersectionObserver' in window){new IntersectionObserver(en=>{document.body.classList.toggle('show-sticky',!en[0].isIntersecting&&en[0].boundingClientRect.top<0);},{threshold:0}).observe(box);}
/* ---------- power pills ---------- */
$$('[data-power]').forEach(b=>b.addEventListener('click',()=>{
  $$('[data-power]').forEach(x=>x.classList.toggle('is-on',x===b));
  $$('[data-v-price]').forEach(e=>e.textContent=b.dataset.price);
  $$('[data-v-old]').forEach(e=>e.textContent=b.dataset.old);
  $$('[data-v-save]').forEach(e=>e.textContent=b.dataset.save);
  $$('[data-v-lm]').forEach(e=>e.textContent=b.dataset.lm);
  $$('[data-v-w]').forEach(e=>e.textContent=b.dataset.w);
  $$('[data-v-rate]').forEach(e=>e.textContent=b.dataset.rate);
}));
/* ---------- swatches ---------- */
$$('[data-swatch]').forEach(b=>b.addEventListener('click',()=>{
  $$('[data-swatch]').forEach(x=>{x.classList.toggle('is-on',x===b);x.setAttribute('aria-pressed',x===b);});
  $$('[data-v-color]').forEach(e=>e.textContent=b.dataset.name);
  const tp=$('[data-thumb="photo"]');if(tp)tp.click();const img=$('[data-mainimg]');if(img&&b.dataset.img){img.classList.add('fade');setTimeout(()=>{img.src=b.dataset.img;img.classList.remove('fade');},160);}
  $$('[data-v-sku]').forEach(e=>e.textContent=b.dataset.sku||'');
}));
/* ---------- qty ---------- */
$$('[data-qty]').forEach(q=>{const inp=$('input',q);$$('button',q).forEach(b=>b.addEventListener('click',()=>{inp.value=Math.max(1,(+inp.value||1)+(b.dataset.d==='+'?1:-1));}));});
/* ---------- gallery thumbs ---------- */
$$('[data-thumb]').forEach(t=>t.addEventListener('click',()=>{
  const mode=t.dataset.thumb;const tg=$('[data-tag]:not([data-thumb])');if(tg&&t.dataset.tag)tg.textContent=t.dataset.tag;$$('[data-thumb]').forEach(x=>x.classList.toggle('is-on',x===t));
  const main=$('[data-mainimg]'),sl=$('[data-gslider]');
  if(mode==='slider'){main.style.display='none';sl.style.display='block';const c=$('[data-maincap]');if(c)c.textContent='Trascina il cursore: stessa parete, luce spenta e accesa. Render Guerra Lampadari.';}
  else{sl.style.display='none';main.style.display='block';main.src=t.dataset.src;const c=$('[data-maincap]');if(c)c.textContent=t.dataset.cap||'';}
}));
/* ---------- toast ---------- */
$$('[data-cart]').forEach(b=>b.addEventListener('click',()=>{const t=$('#toast');t.classList.add('on');setTimeout(()=>t.classList.remove('on'),2200);}));
/* ---------- reveal ---------- */
if('IntersectionObserver' in window){const io=new IntersectionObserver(en=>en.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{threshold:.12});$$('.rv').forEach(e=>io.observe(e));}else $$('.rv').forEach(e=>e.classList.add('in'));
})();
