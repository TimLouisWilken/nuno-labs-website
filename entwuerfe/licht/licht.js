(()=>{
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target)}}),{threshold:.15});
document.querySelectorAll('.rv').forEach(e=>io.observe(e));
const nav=document.querySelector('.nav');addEventListener('scroll',()=>nav.classList.toggle('solid',scrollY>40),{passive:true});

// Scroll-Szene: Sonne und Wolken hinter senkrechtem Riffelglas
const sc=document.querySelector('.scroll');if(!sc)return;
if(location.search.includes('ohne')){sc.style.display='none';document.querySelectorAll('.rv').forEach(e=>e.classList.add('on'));return} // nur für Bildschirmfotos der unteren Abschnitte
const cv=sc.querySelector('canvas'),ctx=cv.getContext('2d');
const off=document.createElement('canvas'),octx=off.getContext('2d'),tmp=document.createElement('canvas'),tctx=tmp.getContext('2d');
const S=[[0,8,8,10],[.16,58,10,4],[.34,168,30,6],[.55,255,82,24],[.76,255,150,36],[.92,255,214,150],[1,255,240,220]];
const LUT=new Uint8ClampedArray(768);
for(let i=0;i<256;i++){const v=i/255;let k=0;while(k<S.length-2&&v>S[k+1][0])k++;const a=S[k],b=S[k+1],f=Math.min(1,Math.max(0,(v-a[0])/(b[0]-a[0])));for(let c=0;c<3;c++)LUT[i*3+c]=a[c+1]+(b[c+1]-a[c+1])*f}
const sst=k=>k<=0?0:k>=1?1:k*k*(3-2*k);
const BL=[[-.95,.12,.55],[-.35,-.18,.72],[.3,-.02,.8],[.95,.14,.5],[0,.22,.85]];
const CL=[{t0:14,dy:-1.75,s:1},{t0:40,dy:.1,s:1.35},{t0:62,dy:1.9,s:.95},{t0:100,dy:-.12,s:1.15},{t0:140,dy:.3,s:1.3}];
const SP=.2,TMAX=112,PMAX=41.6;
let W,H,R,sx,sy,sw,nx,ny,Q,img,pat,dpr,mob;
const tags=CL.map((c,i)=>{const e=document.createElement('span');e.className='tag mono';sc.querySelector('.scene').appendChild(e);return e});
const bars=[...sc.querySelectorAll('.bars i')],mw=sc.querySelector('.mw');
const NP=7;bars.forEach((b,i)=>{const k=i-NP;b.style.setProperty('--s',(k>0?16+k*13:14)+'px');b.style.setProperty('--o',k>0?Math.max(.72,1-k*.04):k<0?.82:1);b.style.setProperty('--f',(k>0?k*.55:0)+'px');if(k===0)b.classList.add('now')});
function size(){dpr=Math.min(2,devicePixelRatio||1);const r=cv.getBoundingClientRect();mob=r.width<820;
 W=cv.width=Math.round(r.width*dpr);H=cv.height=Math.round(r.height*dpr);
 R=mob?W*.2:Math.min(W,H)*.17;sx=mob?W*.5:W*.7;sy=mob?H*.2:H*.42;
 sw=Math.round((mob?18:30)*dpr);nx=Math.ceil(W/sw);Q=Math.round(3*dpr);ny=Math.ceil(H/Q);
 off.width=nx;off.height=ny;tmp.width=nx;tmp.height=H;img=octx.createImageData(nx,ny);
 const p=document.createElement('canvas');p.width=sw;p.height=1;const g=p.getContext('2d'),gr=g.createLinearGradient(0,0,sw,0);
 gr.addColorStop(0,'rgba(8,8,10,0)');gr.addColorStop(.5,'rgba(8,8,10,.16)');gr.addColorStop(1,'rgba(8,8,10,.46)');g.fillStyle=gr;g.fillRect(0,0,sw,1);
 pat=ctx.createPattern(p,'repeat');render()}
const place=t=>CL.map(c=>{const d=(c.t0-t)*SP*R;return{c,x:sx+d,y:sy+c.dy*R-d*.1,rr:c.s*R}});
function dens(x,y,L){let tot=0;for(const q of L){const ux=(x-q.x)/q.rr,uy=(y-q.y)/q.rr;if(ux*ux>4||uy*uy>2.2)continue;
 for(const b of BL){const ex=ux-b[0],ey=(uy-b[1])*1.3;tot+=Math.exp(-(ex*ex+ey*ey)/(b[2]*b[2]))}}return sst((tot-.35)/.6)}
function power(t){const L=place(t);let a=1-.9*dens(sx,sy,L);for(let k=0;k<8;k++){const w=k*Math.PI/4;a+=1-.9*dens(sx+.6*R*Math.cos(w),sy+.6*R*Math.sin(w),L)}return a/9}
let FL=[];
function draw(t,z){const L=place(t),d=img.data;let o=0;
 // Flimmern: jeder Glasstreifen verschiebt, weitet und dimmt die Sonne leicht und unregelmäßig
 for(let i=0;i<nx;i++)FL[i]=[.022*Math.sin(z*2.3+i*2.1)+.012*Math.sin(z*5.1+i*4.3),1+.022*Math.sin(z*1.7+i*1.3)+.012*Math.sin(z*4.4+i*3.1),.93+.07*Math.sin(z*3.1+i*1.7)*Math.sin(z*1.3+i*.6)];
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
  const fl=FL[i],x=(i+.5)*sw,y=(j+.5)*Q+R*(.06*Math.sin(i*1.9)+.03*Math.sin(i*.7+1)+fl[0]);
  const dd=Math.hypot(x-sx,y-sy)/(R*fl[1]),e=Math.max(dd-1,0),sun=sst((1.06-dd)/.16)*fl[2],c=dd<7?dens(x,y,L):0;
  let v=(sun*.97+(1-sun)*.3*Math.exp(-e*e/.5))*(1-.9*c)+c*(1-c)*2.2*Math.exp(-e/1.1)+c*.11;
  const q=(v>=1?255:v<=0?0:v*255|0)*3;d[o++]=LUT[q];d[o++]=LUT[q+1];d[o++]=LUT[q+2];d[o++]=255}
 octx.putImageData(img,0,0);tctx.imageSmoothingEnabled=true;tctx.drawImage(off,0,0,nx,ny,0,0,nx,H);
 ctx.imageSmoothingEnabled=false;ctx.drawImage(tmp,0,0,nx,H,0,0,nx*sw,H);ctx.fillStyle=pat;ctx.fillRect(0,0,W,H);
 L.forEach((q,i)=>{const el=tags[i],hit=Math.abs(q.c.dy)<1,vis=q.x<W+q.rr*.3&&q.x>sx-q.rr*(mob?.4:1.1);
  if(!vis){el.style.opacity=0;return}
  const eta=(q.c.t0-t)-(1.15*q.c.s+1)/SP;let s='zieht vorbei';
  if(hit)s=eta>0?`trifft die Sonne in ${String(Math.floor(eta)).padStart(2,'0')}:${String(Math.floor(eta%1*60)).padStart(2,'0')}`:'verdeckt die Sonne';
  el.textContent=`Wolke 0${i+1} · ${s}`;el.style.opacity=1;
  el.style.transform=`translate(${Math.max(8,Math.min((W-8)/dpr-el.offsetWidth,(q.x-q.rr*1.1)/dpr))}px,${(q.y-q.rr*.95)/dpr-22}px)`})}
const forced=new URLSearchParams(location.search).get('p');
function render(){if(!W)return;const r=sc.getBoundingClientRect();
 const p=forced!==null?+forced:Math.min(1,Math.max(0,-r.top/(r.height-innerHeight))),t=p*TMAX;
 const st=String(p<.3?0:p<.64?1:2);if(sc.dataset.stage!==st)sc.dataset.stage=st;draw(t,performance.now()/1000);
 bars.forEach((b,i)=>b.style.height=(8+86*power(t+(i-NP)*15))+'%');
 mw.textContent=(PMAX*power(t)).toFixed(1).replace('.',',')}
let vis=true,last=0;new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(sc);
if(matchMedia('(prefers-reduced-motion:reduce)').matches)addEventListener('scroll',render,{passive:true});
else(function loop(n){requestAnimationFrame(loop);if(vis&&n-last>30){last=n;render()}})(0);
addEventListener('resize',size);size();
})();
