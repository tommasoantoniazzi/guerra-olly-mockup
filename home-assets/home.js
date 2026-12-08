(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const D=window.HOME_DATA||{products:{}};const eur=n=>'€'+n.toFixed(2).replace('.',',');
const mob=matchMedia('(max-width:860px)');
/* header */
const hd=$('[data-hd]');let ly=0;
function onS(){const y=scrollY;if(hd){hd.classList.toggle('scrolled',y>40);hd.classList.toggle('hide',y>ly&&y>500&&!document.body.classList.contains('menu-open')&&!hd.matches(':hover'));}ly=y;}
addEventListener('scroll',onS,{passive:true});onS();
/* mega */
$$('[data-mega]').forEach(li=>{const p=li.querySelector('.mega');let t;
 li.addEventListener('mouseenter',()=>{clearTimeout(t);$$('[data-mega].open').forEach(o=>o!==li&&o.classList.remove('open'));li.classList.add('open');hd&&hd.classList.add('mega-on')});
 li.addEventListener('mouseleave',()=>{t=setTimeout(()=>{li.classList.remove('open');if(!$('[data-mega].open'))hd&&hd.classList.remove('mega-on')},120)});
 li.querySelector('a').addEventListener('focus',()=>li.classList.add('open'));});
/* burger */
$$('[data-burger]').forEach(b=>b.addEventListener('click',()=>document.body.classList.toggle('menu-open')));
$$('[data-acc]').forEach(b=>b.addEventListener('click',()=>b.parentElement.classList.toggle('open')));
/* split words */
$$('[data-split]').forEach(el=>{let i=0;const walk=n=>{[...n.childNodes].forEach(c=>{if(c.nodeType===3){const f=document.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(w=>{if(!w)return;if(/^\s+$/.test(w)){f.appendChild(document.createTextNode(w));return;}const s=document.createElement('span');s.className='w';const ii=document.createElement('span');ii.textContent=w;ii.style.transitionDelay=(i++*55)+'ms';s.appendChild(ii);f.appendChild(s)});c.replaceWith(f)}else if(c.nodeType===1&&c.tagName!=='BR')walk(c)})};walk(el)});
/* reveal */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px',threshold:.08});
$$('[data-rv],[data-split]').forEach(e=>io.observe(e));
/* counters */
const co=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;co.unobserve(e.target);const el=e.target,to=parseFloat(el.dataset.count),dec=(el.dataset.count.split('.')[1]||'').length,t0=performance.now(),dur=1600,fmt=v=>dec?v.toFixed(dec).replace('.',','):Math.round(v).toLocaleString('it-IT');
 const f=t=>{let k=Math.min(1,(t-t0)/dur);k=1-Math.pow(1-k,3);el.textContent=fmt(to*k);if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}),{threshold:.4});
$$('[data-count]').forEach(e=>co.observe(e));
/* scroll-linked: parallax, hscroll, progress */
const par=$$('[data-par]'),hs=$$('[data-hscroll]'),prog=$$('[data-prog]');
function sizeH(){hs.forEach(s=>{const tr=s.querySelector('.htrack');if(!tr)return;if(mob.matches&&!s.hasAttribute('data-hs-mobile')){s.style.height='';tr.style.transform='';return;}const ex=tr.scrollWidth-innerWidth;s.style.height=(innerHeight+Math.max(0,ex))+'px';s._ex=ex})}
function tick(){const h=innerHeight;
 par.forEach(e=>{const r=e.getBoundingClientRect();if(r.bottom<-200||r.top>h+200)return;const sp=parseFloat(e.dataset.par)||.15;e.style.transform=`translate3d(0,${((r.top+r.height/2)-h/2)*-sp}px,0)`});
 hs.forEach(s=>{if(!s._ex||(mob.matches&&!s.hasAttribute('data-hs-mobile')))return;const r=s.getBoundingClientRect();const k=Math.min(1,Math.max(0,-r.top/(r.height-h)));s.querySelector('.htrack').style.transform=`translate3d(${-k*s._ex}px,0,0)`;s.style.setProperty('--k',k)});
 prog.forEach(s=>{const r=s.getBoundingClientRect();const k=Math.min(1,Math.max(0,(h-r.top)/(h+r.height)));s.style.setProperty('--p',k.toFixed(4))});
 requestAnimationFrame(tick)}
addEventListener('resize',sizeH);addEventListener('load',sizeH);sizeH();requestAnimationFrame(tick);
/* hover swap lists */
$$('[data-swap]').forEach(w=>{const imgs=$$('[data-swap-img]',w);const items=$$('[data-swap-to]',w);
 const set=i=>{items.forEach((x,j)=>x.classList.toggle('on',j==i));imgs.forEach((x,j)=>x.classList.toggle('on',j==i))};
 items.forEach((it,i)=>{it.addEventListener('mouseenter',()=>set(i));it.addEventListener('focus',()=>set(i));it.addEventListener('click',e=>{if(mob.matches&&!it.classList.contains('on')){e.preventDefault();set(i)}})});});
/* cursor preview */
const cp=$('[data-cursor]');if(cp){$$('[data-cur-img]').forEach(a=>{a.addEventListener('mouseenter',()=>{cp.querySelector('img').src=a.dataset.curImg;cp.classList.add('on')});a.addEventListener('mouseleave',()=>cp.classList.remove('on'))});addEventListener('mousemove',e=>{cp.style.transform=`translate3d(${e.clientX}px,${e.clientY}px,0)`},{passive:true});}
/* tabs */
$$('[data-tabs]').forEach(w=>{const bs=$$('[data-tab]',w),ps=$$('[data-panel]',w);bs.forEach(b=>b.addEventListener('click',()=>{bs.forEach(x=>x.classList.toggle('on',x===b));ps.forEach(p=>p.classList.toggle('on',p.dataset.panel===b.dataset.tab))}))});
/* lights */
$$('[data-lights]').forEach(b=>b.addEventListener('click',()=>{const t=b.closest('[data-lights-scope]')||document.documentElement;const on=!t.classList.contains('lit');t.classList.toggle('lit',on);$$('[data-lights]',t).forEach(x=>x.setAttribute('aria-pressed',on))}));
/* drag compare */
$$('[data-cmp]').forEach(w=>{const set=x=>{const r=w.getBoundingClientRect();w.style.setProperty('--pos',Math.min(100,Math.max(0,(x-r.left)/r.width*100))+'%')};let dn=false;
 w.addEventListener('pointerdown',e=>{dn=true;w.setPointerCapture(e.pointerId);set(e.clientX)});w.addEventListener('pointermove',e=>{if(dn)set(e.clientX)});w.addEventListener('pointerup',()=>dn=false);
 const io2=new IntersectionObserver(es=>{if(es[0].isIntersecting){io2.disconnect();let t0=performance.now();const f=t=>{const k=Math.min(1,(t-t0)/1800);w.style.setProperty('--pos',(50+40*Math.sin(k*Math.PI*2)*(1-k))+'%');if(k<1&&!dn)requestAnimationFrame(f)};requestAnimationFrame(f)}},{threshold:.5});io2.observe(w)});
/* cart */
const cart=[];const drawer=$('#cart'),qa=$('#qa');
function render(){const n=cart.reduce((a,l)=>a+l.q,0),sub=cart.reduce((a,l)=>a+l.q*l.p,0);$$('[data-cart-count]').forEach(e=>{e.textContent=n;e.dataset.n=n});
 if(!drawer)return;const L=$('.lines',drawer);L.innerHTML=cart.length?cart.map((l,i)=>`<div class="ln"><img src="${l.img}" alt=""><div><b>${l.name}</b><span>${l.v}</span><div class="lq"><button data-dq="${i}" aria-label="meno">−</button><em>${l.q}</em><button data-iq="${i}" aria-label="più">+</button></div></div><strong>${eur(l.p*l.q)}</strong></div>`).join(''):'<p class="empty">Il carrello è vuoto.</p>';
 $('[data-sub]',drawer).textContent=eur(sub);const left=99-sub;$('[data-ship]',drawer).innerHTML=left>0?`Ti mancano <b>${eur(left)}</b> per la spedizione gratuita`:'<b>Spedizione gratuita</b> sbloccata';$('.bar i',drawer).style.width=Math.min(100,sub/99*100)+'%';
 $$('[data-dq]',drawer).forEach(b=>b.onclick=()=>{const l=cart[b.dataset.dq];l.q--;if(!l.q)cart.splice(b.dataset.dq,1);render()});$$('[data-iq]',drawer).forEach(b=>b.onclick=()=>{cart[b.dataset.iq].q++;render()})}
const openC=()=>{closeQ();drawer&&drawer.classList.add('on');document.body.classList.add('lock')},closeC=()=>{drawer&&drawer.classList.remove('on');document.body.classList.remove('lock')};
function closeQ(){qa&&qa.classList.remove('on')}
$$('[data-open-cart]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();openC()}));$$('[data-close]').forEach(b=>b.addEventListener('click',()=>{closeC();closeQ();document.body.classList.remove('lock')}));
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeC();closeQ();document.body.classList.remove('lock','menu-open')}});
let cur=null,sel=0;
function openQ(id){const p=D.products[id];if(!p||!qa)return;cur=p;sel=0;$('[data-qa-img]',qa).src=p.img;$('[data-qa-name]',qa).textContent=p.full;$('[data-qa-rate]',qa).textContent=`★ ${p.rating} · ${p.count} recensioni`;
 $('[data-qa-opts]',qa).innerHTML=p.variants.map((v,i)=>`<button class="${i?'':'on'}" data-vi="${i}"><span>${v[0]}</span><b>${eur(v[1])}</b><s>${eur(v[2])}</s></button>`).join('');
 $$('[data-vi]',qa).forEach(b=>b.onclick=()=>{sel=+b.dataset.vi;$$('[data-vi]',qa).forEach(x=>x.classList.toggle('on',x===b));upd()});upd();$('[data-qa-link]',qa).href=p.link;qa.classList.add('on');document.body.classList.add('lock')}
function upd(){const v=cur.variants[sel];$('[data-qa-price]',qa).textContent=eur(v[1]);$('[data-qa-old]',qa).textContent=eur(v[2])}
$$('[data-qa]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();openQ(b.dataset.qa)}));
$$('[data-qa-add]').forEach(b=>b.addEventListener('click',()=>{const v=cur.variants[sel];const ex=cart.find(l=>l.name===cur.full&&l.v===v[0]);if(ex)ex.q++;else cart.push({name:cur.full,v:v[0],p:v[1],q:1,img:cur.img});render();b.classList.add('ok');setTimeout(()=>b.classList.remove('ok'),900);setTimeout(openC,350)}));
$$('[data-checkout]').forEach(b=>b.addEventListener('click',()=>$('[data-demo]').classList.add('on')));
render();
/* marquee duplicate */
$$('[data-marquee]').forEach(m=>{const t=m.firstElementChild;m.appendChild(t.cloneNode(true)).setAttribute('aria-hidden','true')});
/* videos: play when visible */
const vo=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;if(e.isIntersecting){v.play().catch(()=>{})}else v.pause()}),{threshold:.1});$$('video[data-auto]').forEach(v=>vo.observe(v));
})();
