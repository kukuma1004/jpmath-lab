// 전시실. 어두운 벽에 큰 액자가 한 점씩 걸려 있고, 옆으로 걸으면 다음 액자가 다가온다.
import {PIECES} from './motion.js';
const {min,max,abs,sin,PI,round}=Math,rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)).join();
// 액자가 놓일 자리. inset은 해설이 열려 가려지는 만큼
export function layout(W,H,inset={b:0,r:0}){
  const phone=W<760,w=W-inset.r,top=phone?14:26,foot=phone?132:128,h=max(150,H-top-(inset.b||foot)-(inset.b?14:0)),edge=max(6,min(W,H)*(phone?.018:.016)),side=phone?12:26;
  const aw=min(w-side*2-edge*2,(h-edge*2)*1.62),ah=min(h-edge*2,aw*(phone?1.62:1.3));
  return{phone,edge,x:(w-aw)/2,y:top+edge+(h-edge*2-ah)/2*(phone?.35:.5),w:aw,h:ah,gap:aw+edge*2+(phone?W*.34:W*.13)}}
export function drawStage(g,{W,H,p,inset,clock}){
  const L=layout(W,H,inset),e=L.edge,walk=abs(sin(PI*p)),s=1-.12*walk,cx=(W-(inset?.r??0))/2,floor=L.y+L.h+e+max(16,H*.03),hy=floor+(H-floor)*.18*walk;
  g.globalAlpha=1;g.fillStyle='#1c1a1a';g.fillRect(0,0,W,H);
  const near=PIECES.map((q,i)=>({q,i,d:i-p})).filter(o=>abs(o.d)<1.6).sort((a,b)=>abs(b.d)-abs(a.d));
  const at=d=>{const x=cx+d*L.gap*s;return{x:x-L.w*s/2,y:floor-(floor-L.y)*s,w:L.w*s,h:L.h*s,e:e*s}};
  // 벽에 번지는 조명. 작품의 색이 방을 물들인다
  for(const{q,d}of near){const r=at(d),X=r.x+r.w/2,Y=r.y+r.h*.42,R=max(r.w,r.h)*1.05,a=max(0,1-abs(d)*.7),c=rgb(q.room),k=g.createRadialGradient(X,Y,min(r.w,r.h)*.3,X,Y,R);k.addColorStop(0,`rgba(${c},${.62*a})`);k.addColorStop(.55,`rgba(${c},${.20*a})`);k.addColorStop(1,`rgba(${c},0)`);g.fillStyle=k;g.fillRect(0,0,W,floor)}
  // 바닥
  const f=g.createLinearGradient(0,floor,0,H);f.addColorStop(0,'#141213');f.addColorStop(1,'#1d1a1a');g.fillStyle=f;g.fillRect(0,floor,W,H-floor);
  for(const{q,i,d}of near){const r=at(d);if(r.x>W+20||r.x+r.w<-20)continue;
    // 액자 그림자
    for(let k=9;k>0;k--){const o=k*r.w*.006;g.fillStyle='rgba(0,0,0,.055)';g.fillRect(r.x-r.e-o*.6,r.y-r.e+o*.6,r.w+r.e*2+o*1.2,r.h+r.e*2+o*1.5)}
    // 틀: 얇은 검은 금속, 위 모서리만 빛을 받는다
    g.fillStyle='#0c0b0c';g.fillRect(r.x-r.e,r.y-r.e,r.w+r.e*2,r.h+r.e*2);g.fillStyle='rgba(255,244,224,.34)';g.fillRect(r.x-r.e,r.y-r.e,r.w+r.e*2,max(1,r.e*.13));g.fillStyle='rgba(255,244,224,.10)';g.fillRect(r.x-r.e,r.y-r.e,max(1,r.e*.13),r.h+r.e*2);
    g.save();g.beginPath();g.rect(r.x,r.y,r.w,r.h);g.clip();g.translate(r.x,r.y);q.draw(g,clock(i),r.w,r.h);g.restore();
    g.globalAlpha=1;const b=max(3,r.e*.7),sh=g.createLinearGradient(0,r.y,0,r.y+b*2);sh.addColorStop(0,'rgba(0,0,0,.34)');sh.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=sh;g.fillRect(r.x,r.y,r.w,b*2);
    if(abs(d)>.02){g.fillStyle=`rgba(14,12,13,${min(.62,abs(d)*.62)})`;g.fillRect(r.x-r.e,r.y-r.e,r.w+r.e*2,r.h+r.e*2)}
    // 바닥에 비친 빛
    const X=r.x+r.w/2,k=g.createRadialGradient(0,0,0,0,0,1),c=rgb(q.room),a=max(0,1-abs(d)*.8);k.addColorStop(0,`rgba(${c},${.50*a})`);k.addColorStop(1,`rgba(${c},0)`);g.save();g.beginPath();g.rect(0,floor,W,H-floor);g.clip();g.translate(X,floor);g.scale(r.w*.72,max(40,(H-floor)*.8));g.fillStyle=k;g.beginPath();g.arc(0,0,1,0,PI*2);g.fill();g.restore()}
  return L}
