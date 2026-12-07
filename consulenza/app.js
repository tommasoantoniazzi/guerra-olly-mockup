(function(){
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const C=window.GLClock; const NOW=()=>C.t; // ms
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const E={io:t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2, out:t=>1-Math.pow(1-t,3), back:t=>{const c1=1.70158,c3=c1+1;return 1+c3*Math.pow(t-1,3)+c1*Math.pow(t-1,2)}, lin:t=>t};
const isMob=()=>window.innerWidth<=760;
document.documentElement.classList.add('live');

/* ---------- motore tween deterministico ---------- */
const tws=[];
function tween(dur,fn,ease=E.io){const o={t0:NOW(),dur,fn,ease};tws.push(o);fn(0);return o}
C.sub(()=>{for(let i=tws.length-1;i>=0;i--){const o=tws[i];const k=clamp((NOW()-o.t0)/o.dur,0,1);o.fn(o.ease(k));if(k>=1)tws.splice(i,1);}});
const Q=[];let T=0;
function at(dt,fn){T+=dt;let i=Q.length;while(i>0&&Q[i-1].t>T)i--;Q.splice(i,0,{t:T,fn})}
function after(dt){T+=dt}
C.sub(()=>{while(Q.length&&Q[0].t<=NOW()){const q=Q.shift();q.fn();}});
function resetQ(){Q.length=0;T=NOW();}
const show=(el,dur=380,dy=10,sc=.98)=>{el.style.opacity=0;tween(dur,k=>{el.style.opacity=k;el.style.transform=`translateY(${(1-k)*dy}px) scale(${sc+(1-sc)*k})`},E.out)};

/* ---------- mascotte ---------- */
const hero=makeMascot($('#m-hero'),{ceil:-250,pool:true,cableFade:false,seed:11,glowR:210});
const agent=makeMascot($('#m-agent'),{ceil:-260,cableFade:true,seed:23});
const dock=makeMascot($('#m-dock'),{ceil:-260,cableFade:true,seed:5});
const endm=makeMascot($('#m-end'),{ceil:-330,cableFade:true,seed:3,pool:false});
// avatar statico per i messaggi (stessa sagoma)
function avatarSVG(){
  const d=agent.el.cable.getAttribute('d');
  return `<svg viewBox="-112 -168 224 272"><path d="${d}" fill="#c8102e"/><ellipse rx="100" ry="98.5" fill="#c8102e"/><path d="M-22 -22V8M22 -22V8" stroke="#fff" stroke-width="14" stroke-linecap="round"/></svg>`;
}
const AV=avatarSVG();
$('#mini-top').innerHTML=AV;

/* ---------- cursore demo ---------- */
const cur=$('#cur'); let cx=innerWidth*.8, cy=innerHeight*1.1, curOn=false, curTarget=null;
function placeCur(){cur.style.transform=`translate(${cx}px,${cy}px)`}
function moveTo(sel,dur=900,ox=0,oy=0){at(0,()=>{const el=typeof sel==='string'?$(sel):(typeof sel==='function'?sel():sel);const sx=cx,sy=cy;tween(dur,k=>{const r=el.getBoundingClientRect();const tx=r.left+r.width/2+ox,ty=r.top+r.height/2+oy;cx=sx+(tx-sx)*k;cy=sy+(ty-sy)*k+Math.sin(k*Math.PI)*-18;placeCur();},E.io)}); after(dur);}
function tap(fn){at(0,()=>{const rp=$('.rip',cur);tween(420,k=>{rp.style.opacity=(1-k);rp.style.transform=`scale(${.4+k*1.2})`},E.out);const d=$('.dot',cur);tween(220,k=>{d.style.transform=`scale(${1-.25*Math.sin(k*Math.PI)})`});fn&&fn();});}
function curShow(v,dur=300){at(0,()=>{tween(dur,k=>{cur.style.opacity=v?k:1-k})})}
C.renderers.push(placeCur);
const curPt=()=>({x:cx,y:cy});

/* ---------- scorrimento ---------- */
let scy=0;
function scrollToY(fy,dur=1400){at(0,()=>{const sy=scrollY;const ty=clamp(typeof fy==='function'?fy():fy,0,document.documentElement.scrollHeight-innerHeight);tween(dur,k=>{scrollTo(0,sy+(ty-sy)*k)},E.io)});after(dur)}
const topOf=(sel,off=0)=>()=>{const r=$(sel).getBoundingClientRect();return r.top+scrollY-off};

/* ---------- chat ---------- */
const tin=$('#tin'), thread=$('#thread'); let tOff=0;
C.sub((dt)=>{const H=tin.offsetHeight, V=thread.clientHeight-32; const tgt=Math.max(0,H-V); tOff+=(tgt-tOff)*Math.min(1,dt*7); tin.style.transform=`translateY(${-tOff}px)`;});
function agentMsg(text,cps=46){ // ritorna durata
  const dur=text.length/cps*1000;
  at(0,()=>{agent.setState('speak');status('Sta scrivendo');
    const m=document.createElement('div');m.className='msg';m.innerHTML=`<div class="av">${AV}</div><div class="b"><span class="tx"></span><span class="caret"></span></div>`;tin.appendChild(m);show(m,300,8);
    const tx=$('.tx',m), car=$('.caret',m); let lastW=0;
    tween(dur,k=>{const n=Math.round(text.length*k);tx.textContent=text.slice(0,n);const w=text.slice(0,n).split(' ').length;if(w!==lastW){lastW=w;agent.poke('syll',.55);agent.talk=1;if(heroTalk)hero.poke('syll',.4)} if(k>=1)car.remove();},E.lin);
  });
  after(dur);
  at(250,()=>{agent.setState('idle');status('Online')});
}
let heroTalk=false;
function chips(list,id){at(0,()=>{const c=document.createElement('div');c.className='chips';c.id=id;c.innerHTML=list.map((t,i)=>`<button class="chip" data-i="${i}">${t}</button>`).join('');tin.appendChild(c);$$('.chip',c).forEach((b,i)=>{b.style.opacity=0;tween(300+i*90,k=>{b.style.opacity=k>i*.25?(k-i*.25)/(1-i*.25):0;},E.lin)})});}
function userMsg(text){at(0,()=>{const m=document.createElement('div');m.className='msg me';m.innerHTML=`<div class="b">${text}</div>`;tin.appendChild(m);show(m,300,10);agent.poke('nod',.8)});}
function status(t){$('#status span').textContent=t}
function brief(k,v){at(0,()=>{const li=$(`#brief li[data-k="${k}"]`);const b=$('b',li);b.textContent=v;li.classList.add('ok');tween(500,q=>{li.style.background=`rgba(200,16,46,${.08*(1-q)})`},E.out);const n=$$('#brief li.ok').length;$('#brief-n').textContent=`${n} di 7`;});}
const inp=$('#inp');
function typeIn(text,cps=19){const dur=text.length/cps*1000;at(0,()=>{inp.classList.add('focus');agent.setState('listen');status('In ascolto');agent.gaze(()=>{const r=inp.getBoundingClientRect();return{x:r.left+Math.min(r.width-20,20+ (inp.textContent.length*7.6)),y:r.top+r.height/2}});
  let lw=0;tween(dur,k=>{const n=Math.round(text.length*k);inp.innerHTML=`<span>${text.slice(0,n)}</span><span class="caret" style="display:inline-block;width:1.5px;height:1.1em;background:#111;margin-left:1px"></span>`; const w=text.slice(0,n).split(' ').length; if(w!==lw){lw=w; if(w%4===0) agent.poke('nod',.35);} if(inp.scrollWidth>inp.clientWidth){inp.scrollLeft=inp.scrollWidth}},E.lin)});after(dur);}
function clearInp(){inp.classList.remove('focus');inp.innerHTML='<span class="ph">Descrivi la stanza…</span>'}

/* ---------- prodotti (dati reali da guerralampadari.it) ---------- */
const P=[
 {n:1,img:'img/island.jpg',name:'Sospensione Island – Nero',meta:'Ø 60 cm · LED 48W · 4.080 lm · 3000K · dimmerabile',why:'Sopra il tavolo da 6. La spirale diffonde una luce morbida e uniforme; con il cavo da 1,5 m la porti a circa 75 cm dal piano.',p:'€175,00',c:'€210,00',q:'× 1',lm:'4.080 lm'},
 {n:2,img:'img/nora.jpg',name:'Piantana Nora LED',meta:'H 178 cm · LED 33W · 2.650 lm · 3000K · dimmerabile',why:'Accanto al divano: l’anello manda luce calda verso l’alto e verso il basso. Abbassata col dimmer è la luce della sera.',p:'€196,00',c:'€235,00',q:'× 1',lm:'2.650 lm'},
 {n:3,img:'img/hula.jpg',name:'Applique Hula Hoop – Nero',meta:'LED 7W · 630 lm · 3000K · anello girevole',why:'Due ai lati della TV: l’anello disegna un cerchio di luce sul muro. È il tocco d’atmosfera.',p:'€124,00',c:'€148,00',q:'× 2',lm:'2 × 630 lm'},
 {n:4,img:'img/stein.jpg',name:'Applique esterno Stein – Bianco 17 cm',meta:'LED 12W · 1.080 lm · IP65 · due fasci sul muro',why:'Sul terrazzo, ai lati della portafinestra: luce su e giù sulla facciata, resiste alla pioggia.',p:'€70,00',c:'€84,00',q:'× 2',lm:'2 × 1.080 lm'}
];
$('#prods').innerHTML=P.map(o=>`<div class="prod" data-n="${o.n}"><span class="num">${o.n}</span><img src="${o.img}" alt="${o.name}"><div><h3>${o.name}</h3><div class="meta">${o.meta}</div><p>${o.why}</p></div><div class="pr"><b>${o.p}</b><s>${o.c}</s><small>${o.lm}</small><span class="q">${o.q}</span></div></div>`).join('');
const plan=$('#plan'); plan.style.display='none';

/* ---------- foto di esempio (schizzo, non una foto vera) ---------- */
const SKETCH=`<svg viewBox="0 0 500 330"><rect width="500" height="330" fill="#f3efe9"/><g fill="none" stroke="#8d8378" stroke-width="2" stroke-linejoin="round"><path d="M0 0L110 70H390L500 0M110 70V255L0 330M390 70V255L500 330M110 255H390"/><path d="M420 88L478 52V300L420 262Z" fill="#e6eef2"/><path d="M449 70V281"/><rect x="150" y="190" width="200" height="62" rx="8" fill="#e2dbd2"/><rect x="150" y="172" width="200" height="26" rx="8" fill="#ebe5dd"/><path d="M180 110h80v52h-80z" fill="#fff"/><path d="M290 252l-20 40h120l20-40"/></g><text x="16" y="28" font-family="Barlow,sans-serif" font-size="15" font-weight="700" fill="#6b6b6b" letter-spacing="1.5">FOTO DI ESEMPIO</text></svg>`;

function dockSay(t,hold=3200){at(0,()=>{const b=$('#dock-bub');b.textContent=t;tween(320,k=>{b.style.opacity=k;b.style.transform=`scale(${.9+.1*k})`},E.out);});at(hold,()=>{const b=$('#dock-bub');tween(300,k=>{b.style.opacity=1-k},E.out)});T-=hold;}
/* ---------- script della demo ---------- */
let rec=false;
function heroIntro(){
  at(400,()=>{hero.setState('happy');});
  at(500,()=>{const b=$('#hero-bub');show(b,520,14,.9);});
  at(1300,()=>{hero.setState('idle');});
}
function conversation(){
  // greeting
  at(200,()=>{agent.setState('happy')}); after(500);
  agentMsg('Ciao! Sono Lume, il consulente luce di Guerra Lampadari. Raccontami la stanza: misure, altezza del soffitto e che atmosfera cerchi.');
  chips(['Soggiorno','Cucina','Camera','Esterno'],'c0');
  after(600);
  if(rec){ moveTo('#inp',900,-60,0); tap(()=>{}); }
  after(250);
  const req='Soggiorno 25 m², soffitto 2,70 m, stile moderno, voglio luce calda e d’atmosfera';
  typeIn(req,isMob()?21:20);
  after(300);
  if(rec){ moveTo('#send',500); tap(); }
  at(120,()=>{clearInp();$('#c0')&&($('#c0').style.display='none');agent.gaze(null);});
  userMsg(req);
  brief('stanza','Soggiorno'); after(260); brief('mq','25 m²'); after(260); brief('h','2,70 m'); after(260); brief('stile','Moderno'); after(260); brief('luce','Calda, d’atmosfera');
  after(500);
  if(rec){ moveTo('#att',800); at(0,()=>{$('#att').classList.add('hl')}); tap(); }
  at(300,()=>{$('#att').classList.remove('hl');const m=document.createElement('div');m.className='msg me';m.innerHTML=`<div class="photo">${SKETCH}<small><span>soggiorno.jpg</span><span class="demo-tag">demo</span></small></div>`;tin.appendChild(m);show(m,420,14,.94);agent.setState('listen');status('Guarda la foto');agent.gaze(()=>{const r=m.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2}})});
  after(1500);
  at(0,()=>{agent.gaze(null);agent.setState('think');status('Sta pensando')}); after(1300);
  agentMsg('Grazie! Nella foto vedo il divano sulla parete lunga e una portafinestra a destra. Due domande veloci. C’è anche il tavolo da pranzo nel soggiorno?');
  chips(['Sì, tavolo da 6','Sì, tavolo da 4','No, solo divano'],'c1');
  after(900);
  if(rec){ moveTo(()=>$('#c1 .chip'),900); }
  else after(900);
  if(rec) tap(()=>{const c=$('#c1 .chip');c.classList.add('sel');$$('#c1 .chip').forEach((x,i)=>{if(i)x.classList.add('dim')})});
  else at(0,()=>{const c=$('#c1 .chip');c.classList.add('sel');$$('#c1 .chip').forEach((x,i)=>{if(i)x.classList.add('dim')})});
  after(380); userMsg('Sì, tavolo da 6'); brief('tavolo','Sì, 6 posti');
  at(500,()=>{agent.setState('think');status('Sta pensando')}); after(700);
  agentMsg('Perfetto. E la portafinestra dà su un terrazzo? Se vuoi illumino anche quello, con lampade da esterno IP65.');
  chips(['Sì, terrazzo','No, solo interno'],'c2');
  after(800);
  if(rec){ moveTo(()=>$('#c2 .chip'),800); tap(()=>{$('#c2 .chip').classList.add('sel');$$('#c2 .chip')[1].classList.add('dim')}); }
  else at(900,()=>{$('#c2 .chip').classList.add('sel');$$('#c2 .chip')[1].classList.add('dim')});
  after(380); userMsg('Sì, terrazzo'); brief('esterno','Terrazzo');
  // pensiero
  at(450,()=>{agent.setState('think');status('Sta pensando');
    const m=document.createElement('div');m.className='msg';m.id='thinkmsg';m.innerHTML=`<div class="av">${AV}</div><div class="b think"><div><i></i>Calcolo la luce per 25 m² e 2,70 m</div><div><i></i>Cerco nel catalogo: 3000K, dimmerabili, stile moderno</div><div><i></i>Controllo prezzi e disponibilità</div></div>`;tin.appendChild(m);show(m,300,8);
  });
  [0,1,2].forEach(i=>{at(i?900:250,()=>{const d=$$('#thinkmsg .think div')[i];tween(300,k=>{d.style.opacity=k},E.out);}); at(650,()=>{$$('#thinkmsg .think div')[i].classList.add('done')});});
  after(500);
  at(0,()=>{agent.setState('happy');status('Pronto');}); after(600);
  agentMsg('Ecco il tuo piano luce: sospensione sul tavolo, piantana vicino al divano, due applique sulla parete della TV e due sul terrazzo. Tutto a 3000K, luce calda.',50);
  at(0,()=>{const m=$$('#tin .msg:not(.me)').pop();const a=document.createElement('div');a.className='see';a.innerHTML='Vedi il piano luce ↓';$('.b',m).appendChild(a);show(a,300,6)});
  after(500);
  if(rec){ moveTo(()=>$$('.see').pop(),800); tap(); }
  // rivela piano
  at(200,()=>{plan.style.display='block';plan.style.opacity=1;});
  scrollToY(topOf('#plan',isMob()?6:20),1500);
  at(0,()=>{tween(500,k=>{const d=$('#dock');d.style.opacity=k;d.style.transform=`translateY(${(1-k)*30}px)`},E.out);dock.setState('happy');});
  dockSay('Il piano è pronto. Ti mostro dove va ogni lampada.',2600);
  // luce che si accende: prodotti 1..4
  [1,2,3,4].forEach(n=>{at(n===1?200:1150,()=>{const pr=$(`.prod[data-n="${n}"]`);$$('.prod').forEach(x=>x.classList.remove('hl'));pr.classList.add('hl');
      tween(900,k=>{$$(`#pianta .p${n}`).forEach(c=>c.setAttribute('opacity',k));$(`#pianta .m${n}`).setAttribute('opacity',Math.min(1,k*2.2));},E.out);
      if(isMob()&&n>1){} });
    if(isMob()&&n===2) scrollToY(topOf('#prods',10),1000);
  });
  after(1000);
  at(0,()=>{$$('.prod').forEach(x=>x.classList.remove('hl'))});
  scrollToY(()=>topOf('.totbar',isMob()?120:innerHeight-330)(),1200);
  after(300);
  if(rec){ moveTo('#addall',900); tap(); }
  at(150,()=>{const b=$('#addall');$('span',b).textContent='✓ 6 lampade aggiunte';b.style.background='#111';
    const n=$('#cartn');n.textContent='6';tween(600,k=>{n.style.transform=`scale(${E.back(k)})`},E.lin);
    const t=$('#toast');tween(450,k=>{t.style.opacity=k;t.style.transform=`translateY(${(1-k)*-14}px)`},E.out);
    dock.setState('happy');});
  dockSay('Fatto! Vuoi vederle accese in showroom?',2600);
  at(2200,()=>{const t=$('#toast');tween(400,k=>{t.style.opacity=1-k},E.out);dock.setState('idle')});
  after(200);
  if(rec){ moveTo('#book-btn',900); tap(); } else after(300);
  at(150,()=>{const bk=$('#book');const h=bk.scrollHeight;tween(700,k=>{bk.style.height=(h*k)+'px'},E.io);});
  after(800);
  scrollToY(()=>topOf('#book',isMob()?140:innerHeight-300)(),900);
  if(rec){ moveTo('#slot-sab',800); tap(()=>{$$('.slot').forEach(s=>s.classList.remove('sel'));$('#slot-sab').classList.add('sel')}); } else at(600,()=>$('#slot-sab').classList.add('sel'));
  after(600);
  if(rec){ moveTo('#confirm',700); tap(); }
  at(200,()=>{tween(400,k=>{$('#okmsg').style.opacity=k});$('#confirm').textContent='✓ Confermato';$('#confirm').style.background='#111';dock.setState('happy');dock.poke('spin');});
  dockSay('Ci vediamo sabato alle 10:00 in Via Mattei!',2300);
  after(2400);
  at(0,()=>dock.setState('idle'));
}
function ending(){
  curShow(false,300);
  at(400,()=>{const e=$('#end');tween(700,k=>{e.style.opacity=k},E.io);endm.setState('happy');});
  at(1500,()=>{endm.setState('idle')});
  at(1800,()=>{endm.poke('spin')});
  after(3000);
}
window.__rec=function(){
  rec=true; C.live=false; resetQ();
  cur.classList.toggle('touch',isMob());
  cx=innerWidth*(isMob()?.7:.82); cy=innerHeight*(isMob()?.75:.8); placeCur();
  hero.gaze(curPt);
  after(300); heroIntro();
  after(900); curShow(true,400);
  moveTo('#cta-start',isMob()?1100:1500);
  at(200,()=>{hero.poke('nod');});
  tap(()=>{hero.setState('happy')});
  after(400);
  scrollToY(isMob()?topOf('.app',8):topOf('#consult',24),1500);
  at(0,()=>{hero.setState('idle');agent.gaze(curPt)});
  conversation();
  after(400);
  ending();
  window.__dur=T; return T;
};
// modalità live (link di anteprima): intro + clic su "Inizia la consulenza" avvia la demo automatica
heroIntro(); hero.gaze(null);
let started=false;
$('#cta-start').addEventListener('click',()=>{if(started||rec)return;started=true;resetQ();scrollToY(topOf('#consult',24),1200);conversation();});
$('#addall').addEventListener('click',()=>{});
})();
