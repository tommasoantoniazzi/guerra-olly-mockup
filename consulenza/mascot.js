/* Lume — mascotte di Guerra Lampadari.
   Sagoma identica al marchio (palla + cavo dritto + cavo allentato), ricavata misurando il logo ufficiale.
   Animazione procedurale in SVG: molle, sguardo 3D sulla sfera, squash & stretch, espressioni che si trasformano. */
(function(){
const NS='http://www.w3.org/2000/svg';
const RED='#c8102e';
/* --- orologio unico: live = rAF reale, record = passi controllati dal registratore --- */
const Clock={t:0,list:[],live:true};
window.GLClock=Clock;
function sub(fn){Clock.list.push(fn)}
function advance(ms){ // passi da 4ms per molle stabili
  let left=ms; while(left>0){const d=Math.min(4,left); left-=d; Clock.t+=d; for(const f of Clock.list) f(d/1000,Clock.t/1000);}
}
Clock.advance=advance; Clock.sub=sub;
let last=null;
function loop(ts){ if(Clock.live){ if(last!==null){advance(Math.min(50,ts-last));} last=ts; } else last=null; if(Clock.onFrame) Clock.onFrame(); requestAnimationFrame(loop);}
requestAnimationFrame(loop);
window.__step=function(ms){Clock.live=false; advance(ms); if(Clock.onFrame) Clock.onFrame(); return Clock.t;};

/* PRNG deterministico */
function rng(seed){let s=seed>>>0;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}

class Sp{constructor(v,k=140,d=16){this.x=v;this.v=0;this.tgt=v;this.k=k;this.d=d}
  step(dt){const a=this.k*(this.tgt-this.x)-this.d*this.v;this.v+=a*dt;this.x+=this.v*dt;}}

const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;

/* geometria del logo in unità palla (r=100). Misure dal file ufficiale 13.-Icona-logo-Guerra-Selection (850px):
   palla 453x446 px -> rx 100, ry 98.5; cavo dritto largo 28 px; curve fittate con errore < 0.2 unità */
const BRY=98.5;
const G={
  L0:[-30.68,-217.66], L1:[-29.99,-175.4], L2:[-12.25,-160.36], L3:[-6.84,-154.53], // curva alta a sinistra
  LS:[-6.40,-97.1],  // cavo dritto, bordo sinistro, fino alla palla
  RJ:[17.0,-96.25],  // attacco del cavo allentato sulla palla
  R2a:[25.5,-104.06], R2b:[47.02,-118.64], PK:[44.81,-133.33], R1b:[41.35,-146.56], R1a:[22.99,-148.09], R0:[6.4,-160.26],
  RT:[5.96,-217.66]
};

/* espressioni: ogni occhio = 3 punti (inizio, controllo, fine) di una curva quadratica, coordinate sulla "faccia" */
const EX={
  neutral:[[[-21,-19],[-21,-6],[-21,7]],[[0,-6],[0,-6],[0,-6]],[[21,-19],[21,-6],[21,7]]],
  wide:[[[-22,-23],[-22,-6],[-22,11]],[[0,-6],[0,-6],[0,-6]],[[22,-23],[22,-6],[22,11]]],
  happy:[[[-31,-2],[-21,-22],[-11,-2]],[[0,-8],[0,-8],[0,-8]],[[11,-2],[21,-22],[31,-2]]],
  dots:[[[-24,-6],[-24,-6],[-24,-6]],[[0,-6],[0,-6],[0,-6]],[[24,-6],[24,-6],[24,-6]]],
  soft:[[[-21,-13],[-21,-6],[-21,1]],[[0,-6],[0,-6],[0,-6]],[[21,-13],[21,-6],[21,1]]]
};

let UID=0;
class Mascot{
  constructor(host,o={}){
    this.o=Object.assign({ceil:-430,eyes:true,seed:7,scale:1,glowR:190,cableFade:true,pool:false,showFace:true},o);
    this.r=rng(this.o.seed); const id='m'+(UID++); this.id=id;
    const c=this.o.ceil;
    const svg=document.createElementNS(NS,'svg');
    const vbTop=c, vbH=(o.pool?340:150)-c;
    svg.setAttribute('viewBox',`-190 ${vbTop} 380 ${vbH}`); svg.setAttribute('class','mascot-svg'); svg.setAttribute('aria-hidden','true');
    svg.innerHTML=`<defs>
      <radialGradient id="${id}g" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ff9a6a" stop-opacity=".62"/><stop offset=".3" stop-color="#ff7a55" stop-opacity=".30"/><stop offset=".62" stop-color="#ff8a66" stop-opacity=".09"/><stop offset="1" stop-color="#ff8a66" stop-opacity="0"/></radialGradient>
      <radialGradient id="${id}s" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="#fff" stop-opacity=".20"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset=".8" stop-color="#3a0008" stop-opacity="0"/><stop offset="1" stop-color="#3a0008" stop-opacity=".28"/></radialGradient>
      <radialGradient id="${id}p" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd8a8" stop-opacity=".75"/><stop offset=".5" stop-color="#ffcf96" stop-opacity=".22"/><stop offset="1" stop-color="#ffcf96" stop-opacity="0"/></radialGradient>
      <linearGradient id="${id}f" gradientUnits="userSpaceOnUse" x1="0" y1="${c}" x2="0" y2="${c+140}"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity="1"/></linearGradient>
      <mask id="${id}m" maskUnits="userSpaceOnUse" x="-400" y="${c-10}" width="800" height="1200"><rect x="-400" y="${c-10}" width="800" height="1200" fill="url(#${id}f)"/></mask>
      <clipPath id="${id}c"><ellipse cx="0" cy="0" rx="100" ry="${BRY}"/></clipPath>
    </defs>
    ${o.pool?`<ellipse class="pool" cx="0" cy="300" rx="170" ry="26" fill="url(#${id}p)"/>`:''}
    <circle class="glow" cx="0" cy="0" r="${this.o.glowR}" fill="url(#${id}g)"/>
    <path class="cable" fill="${RED}" ${this.o.cableFade?`mask="url(#${id}m)"`:''}/>
    <g class="body"><g class="sq">
      <ellipse class="ball" cx="0" cy="0" rx="100" ry="${BRY}" fill="${RED}"/>
      <ellipse class="shade" cx="0" cy="0" rx="100" ry="${BRY}" fill="url(#${id}s)"/>
      <ellipse class="lit" cx="0" cy="0" rx="100" ry="${BRY}" fill="#ff4b3a" opacity="0"/>
      <g class="face" clip-path="url(#${id}c)"><path/><path/><path/></g>
    </g></g>`;
    host.appendChild(svg); this.svg=svg;
    this.el={glow:svg.querySelector('.glow'),cable:svg.querySelector('.cable'),body:svg.querySelector('.body'),sq:svg.querySelector('.sq'),shade:svg.querySelector('.shade'),lit:svg.querySelector('.lit'),eyes:[...svg.querySelectorAll('.face path')],pool:svg.querySelector('.pool')};
    this.el.eyes.forEach(p=>{p.setAttribute('fill','none');p.setAttribute('stroke','#fff');p.setAttribute('stroke-linecap','round');p.setAttribute('stroke-linejoin','round');p.setAttribute('stroke-width','10.5')});
    if(!this.o.showFace) svg.querySelector('.face').style.display='none';
    // canali a molla
    this.yaw=new Sp(0,90,13); this.pitch=new Sp(0,90,13); this.roll=new Sp(0,70,10);
    this.swing=new Sp(0,38,4.2);   // pendolo: poco smorzato
    this.dy=new Sp(0,120,11); this.sq=new Sp(1,260,13); this.glow=new Sp(.28,40,10); this.bulge=new Sp(1,60,5); this.lat=new Sp(0,50,4.5);
    this.eyeP=EX.neutral.map(e=>e.map(p=>[new Sp(p[0],420,26),new Sp(p[1],420,26)]));
    this.eyeW=new Sp(10.5,300,22);
    this.state='idle'; this.expr='neutral'; this.gazePt=null; this.gazeFn=null;
    this.nextBlink=1.2+this.r()*2; this.blinkT=-1; this.nextLook=1.5; this.lookYaw=0; this.lookPitch=0; this.spinT=-1; this.spinFrom=0; this.spinDur=1.1; this.spinTurns=1;
    this.talk=0; this.t0=0; this.idleSpinAt=9+this.r()*4; this.thinkPh=0;
    this.setExpr('neutral');
    sub((dt,t)=>this.step(dt,t));
  }
  setExpr(n){this.expr=n;const E=EX[n];this.eyeP.forEach((e,i)=>e.forEach((p,j)=>{p[0].tgt=E[i][j][0];p[1].tgt=E[i][j][1]}));}
  setState(s){
    this.state=s;
    if(s==='think'){this.setExpr('dots');}
    else if(s==='listen'){this.setExpr('wide');this.poke('nod',.5)}
    else if(s==='speak'){this.setExpr('neutral')}
    else if(s==='happy'){this.setExpr('happy');this.poke('bounce')}
    else this.setExpr('neutral');
  }
  gaze(fn){this.gazeFn=fn} // fn() -> {x,y} in px schermo, o null
  poke(kind,amt=1){
    if(kind==='bounce'){this.dy.v-=330*amt;this.sq.v+=4.2*amt;this.lat.v+=90*amt;this.bulge.v-=3*amt}
    if(kind==='nod'){this.pitch.v+=7*amt;this.dy.v+=40*amt}
    if(kind==='spin'){this.spinT=0;this.spinFrom=this.yaw.x;}
    if(kind==='tilt'){this.roll.v+=2*amt}
    if(kind==='syll'){this.dy.v-=34*amt;this.sq.v+=.55*amt;this.glow.v+=1.6*amt}
  }
  screenCenter(){const b=this.el.body.getBoundingClientRect();return{x:b.left+b.width/2,y:b.top+b.height/2,s:b.width/200}}
  step(dt,t){
    const S=this.state, r=this.r;
    // sguardo
    let ty=0,tp=0,troll=0,tsw=0;
    let gp=this.gazeFn?this.gazeFn():null;
    if(gp){const c=this._c||(this._c=this.screenCenter()); if(!this._ct||t-this._ct>.25){this._c=this.screenCenter();this._ct=t}
      const dx=(gp.x-this._c.x), dy=(gp.y-this._c.y); const n=Math.max(260,Math.hypot(dx,dy));
      ty=clamp(Math.atan2(dx,n*1.15),-.62,.62); tp=clamp(Math.atan2(dy,n*1.3),-.42,.42); tsw=ty*14; troll=ty*.10;
    } else {
      if(t>this.nextLook){ this.nextLook=t+1.6+r()*2.4; const a=r(); this.lookYaw=a<.3?0:(r()-.5)*.9; this.lookPitch=(r()-.6)*.45; }
      ty=this.lookYaw; tp=this.lookPitch; tsw=ty*10; troll=ty*.08;
      if(S==='idle' && t>this.idleSpinAt){ this.idleSpinAt=t+13+r()*6; this.poke('spin'); }
    }
    if(S==='listen'){ troll+= .16*(ty>=0?1:-1); tp+=.1; }
    if(S==='think'){ ty=Math.sin(t*1.3)*.22; tp=-.18+Math.sin(t*.9)*.05; tsw=Math.sin(t*1.1)*10; troll=Math.sin(t*1.3)*.05; }
    this.yaw.tgt=ty; this.pitch.tgt=tp; this.roll.tgt=troll; this.swing.tgt=tsw;
    // fluttuazione "viva"
    const bob=Math.sin(t*1.7)*5+Math.sin(t*.63)*2.5;
    this.dy.tgt=bob+(S==='think'?-6:0);
    // luce
    let g=.26+.04*Math.sin(t*1.1);
    if(S==='think') g=.42+.26*Math.sin(t*3.2);
    if(S==='speak') g=.78+.1*Math.sin(t*9)+this.talk*.15;
    if(S==='happy') g=.85;
    if(S==='listen') g=.36;
    this.glow.tgt=g;
    // espressione: puntini che "pensano"
    if(S==='think'){ this.thinkPh+=dt; const E=EX.dots; this.eyeP.forEach((e,i)=>{const yy=E[i][0][1]-Math.max(0,Math.sin(this.thinkPh*6.2-i*.95))*11; e.forEach(p=>{p[1].tgt=yy})}); }
    // ammiccamento
    if(t>this.nextBlink && this.blinkT<0 && S!=='think'){this.blinkT=0;this.nextBlink=t+2.2+r()*3.4; if(r()<.18) this.nextBlink=t+.32;}
    let lid=1; if(this.blinkT>=0){this.blinkT+=dt;const b=this.blinkT/.16; lid=b<.5?1-b*2*.92:.08+(b-.5)*2*.92; if(b>=1){this.blinkT=-1;lid=1}}
    this.lid=lid;
    // giro su se stesso
    if(this.spinT>=0){this.spinT+=dt; const k=clamp(this.spinT/this.spinDur,0,1); this.yaw.x=this.spinFrom+ease(k)*Math.PI*2*this.spinTurns; this.yaw.v=0; if(k>=1){this.spinT=-1;this.yaw.x-=Math.PI*2*this.spinTurns;}}
    // stretch dal moto verticale
    const vel=this.dy.v; this.sq.tgt=1+clamp(-vel*.0009,-.12,.14)*0; // la molla sq gestisce gli impulsi
    // passi
    if(this.spinT<0) this.yaw.step(dt);
    [this.pitch,this.roll,this.swing,this.dy,this.sq,this.glow,this.bulge,this.lat,this.eyeW].forEach(s=>s.step(dt));
    this.eyeP.forEach(e=>e.forEach(p=>{p[0].step(dt);p[1].step(dt)}));
    // cavo allentato: segue in ritardo il pendolo (moto secondario)
    this.lat.tgt=-this.swing.v*.10; this.bulge.tgt=1+clamp(-this.dy.x*.012,-.25,.25);
    this.talk*=Math.exp(-dt*6);
  }
  render(){
    const c=this.o.ceil, dx=this.swing.x, dy=this.dy.x;
    let s=this.sq.x; s=clamp(s,.8,1.25); const sy=1/Math.sqrt(s)*(1+(s-1)*0)/1, sx=Math.sqrt(s); // s>1 = schiacciata (più larga)
    // mappa: y in [c, -BRY] -> [c, dy - BRY*sy]; x += dx * w(y)
    const topNew=dy-BRY*sy;
    const map=(p,extra=0)=>{const w=(p[1]-c)/(-BRY-c); const y=c+(p[1]-c)*((topNew-c)/(-BRY-c)); return [p[0]+dx*w+extra, y];};
    const b=this.bulge.x, lat=this.lat.x;
    const bul=p=>[G.R0[0]+(p[0]-G.R0[0])*b, p[1]];
    const latW=(p)=>{const k=clamp((p[0]-G.R0[0])/38,0,1);return lat*k};
    const P=(p,useB)=>{const q=useB?bul(p):p; const m=map(q,useB?latW(q):0); return m[0].toFixed(2)+' '+m[1].toFixed(2)};
    const flexL=1+(b-1)*.4;
    const Lc=p=>[G.L3[0]+(p[0]-G.L3[0])*flexL,p[1]];
    const ext=this.o.cableFade?c-20:c-1500;
    const d=`M ${P([G.L0[0],ext])} L ${P(G.L0)} C ${P(Lc(G.L1))} ${P(Lc(G.L2))} ${P(G.L3)} L ${P([G.LS[0],-60])} L ${P([G.RJ[0],-60])} L ${P(G.RJ)} C ${P(G.R2a,1)} ${P(G.R2b,1)} ${P(G.PK,1)} C ${P(G.R1b,1)} ${P(G.R1a,1)} ${P(G.R0)} L ${P(G.RT)} L ${P([G.RT[0],ext])} Z`;
    this.el.cable.setAttribute('d',d);
    // la palla ruota leggermente seguendo il cavo (pendolo)
    const ang=Math.atan2(dx,(-BRY-c))*180/Math.PI;
    this.el.body.setAttribute('transform',`translate(${dx.toFixed(2)} ${dy.toFixed(2)}) rotate(${(-ang*0.6).toFixed(2)} 0 ${(-BRY).toFixed(1)})`);
    this.el.sq.setAttribute('transform',`translate(0 ${(-BRY*(1-sy)).toFixed(2)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)})`);
    // ombreggiatura che segue la rotazione 3D
    const yaw=this.yaw.x, pit=this.pitch.x;
    this.el.shade.setAttribute('transform',`translate(${(-Math.sin(yaw)*14).toFixed(2)} ${(-Math.sin(pit)*10).toFixed(2)})`);
    const g=clamp(this.glow.x,0,1.3);
    this.el.glow.setAttribute('opacity',g.toFixed(3)); this.el.glow.setAttribute('transform',`translate(${dx.toFixed(1)} ${dy.toFixed(1)}) scale(${(0.85+g*.25).toFixed(3)})`);
    this.el.lit.setAttribute('opacity',(clamp(g-.45,0,1)*.32).toFixed(3));
    if(this.el.pool){this.el.pool.setAttribute('opacity',(0.25+g*.75).toFixed(3));this.el.pool.setAttribute('transform',`translate(${(dx*1.2).toFixed(1)} 0) scale(${(0.9+g*.2).toFixed(3)} 1)`);}
    // occhi proiettati sulla sfera (wrap)
    const roll=this.roll.x*180/Math.PI;
    this.el.eyes.forEach((path,i)=>{
      const pts=this.eyeP[i].map(p=>[p[0].x,p[1].x]);
      // centro occhio
      const cx=(pts[0][0]+pts[2][0])/2, cy=(pts[0][1]+pts[2][1])/2;
      const lon=Math.asin(clamp(cx/100,-1,1))+yaw, lat2=Math.asin(clamp(cy/100,-1,1))+pit;
      const vis=Math.cos(lon)*Math.cos(lat2);
      const X=100*Math.sin(lon)*Math.cos(lat2), Y=100*Math.sin(lat2);
      const fx=Math.max(.05,Math.cos(lon)), fy=Math.max(.05,Math.cos(lat2));
      const q=pts.map(p=>[X+(p[0]-cx)*fx, Y+(p[1]-cy)*fy*(i===1?1:this.lid)]);
      path.setAttribute('d',`M ${q[0][0].toFixed(2)} ${q[0][1].toFixed(2)} Q ${q[1][0].toFixed(2)} ${q[1][1].toFixed(2)} ${q[2][0].toFixed(2)} ${q[2][1].toFixed(2)}`);
      let op=clamp((vis-.08)/.25,0,1);
      if(i===1){ op*= this.expr==='dots'?1:0; }
      path.setAttribute('opacity',op.toFixed(3));
      path.setAttribute('stroke-width',(this.eyeW.x*Math.max(.35,Math.sqrt(fx))).toFixed(2));
    });
    this.el.sq.querySelector('.face').setAttribute('transform',`rotate(${roll.toFixed(2)})`);
  }
}
window.Mascot=Mascot;
const all=[];window.__mascots=all;
const prevFrame=null;
Clock.renderers=[];
Clock.onFrame=function(){all.forEach(m=>m.render()); Clock.renderers.forEach(f=>f());};
const _M=Mascot; window.makeMascot=(h,o)=>{const m=new _M(h,o);all.push(m);m.render();return m};
})();
