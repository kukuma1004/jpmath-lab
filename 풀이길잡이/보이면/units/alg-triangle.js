import {make,R,E,lerp,seg,abs,sqrt,clamp,max,min,cos,sin,PI} from '../lib.js';
export const ideas=[['slide','원 위에서 민다'],['hinge','두 변을 벌렸다 오므린다'],['area','넓이로 잰다']];
const D=PI/180,AE=Math.atan2(4,3)/D,TH=Math.acos(1/8)/D,mid=(a,b,t=.5)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)],ln=(T,a,b,o)=>T.s(...a,...b,o),tri=(T,P,o={})=>T.poly(P,{fill:'soft',w:'main',close:true,...o});
// 변 가운데에 길이를 쓴다. s는 바깥으로 띄우는 만큼
const len=(T,a,b,t,s,o={})=>{const A=T.M(...a),B=T.M(...b),h=Math.hypot(B[0]-A[0],B[1]-A[1]),m=[(A[0]+B[0])/2,(A[1]+B[1])/2];T.px(t,m[0]-(B[1]-A[1])/h*s*T.k,m[1]+(B[0]-A[0])/h*s*T.k,{size:26,...o})};
const ang=(T,v,r,a,b,o={})=>T.arc(v[0],v[1],r,a,b,{fill:'fill',c:'hot',...o});
const hinge=(id,t,{a,b,A0,A1,view,la,lb,lc,end,mark=.9})=>make('hinge',id,t,view,p=>{const u=lerp(A0,A1,p)*D;return[b*cos(u),b*sin(u)]},(T,p,q)=>{const u=lerp(A0,A1,p)*D,B=[a,0],C=[b*cos(u),b*sin(u)],g=E(q);tri(T,[[0,0],B,C],{w:null});ang(T,[0,0],mark,0,u);T.arc(0,0,b,max(0,u-.35),u+.35,{c:'hot',dash:[4,6],al:.7});ln(T,[0,0],B,{w:'hero'});ln(T,[0,0],C,{w:'hero'});ln(T,B,C,{c:'alt',w:'hero'});T.dot(0,0).dot(...B);len(T,[0,0],B,la,18);len(T,[0,0],C,lb,-17);end(T,{p,q,g,u,B,C})},{eq:true});
export default [
make('slide','tri-sine-law',['지름까지 밀면 직각',R`외접원의 넓이가 $25\pi$, $\sin A=\dfrac35$`,'변 $BC$의 길이는?','A를 지름의 끝까지 밀어 보자',
  '원 위에서 밀어도 각 A는 그대로다. 지름 끝까지 가면 직각삼각형이라 바로 읽힌다.',R`10\times\tfrac35=`,'6',
  [R`반지름이 $5$이므로 $\overline{BC}=2R\sin A$`,R`$=2\times5\times\dfrac35=6$`]],
  [-5.8,5.8,-5.7,5.7],p=>{const a=lerp(100,AE,p)*D;return[5*cos(a),5*sin(a)]},(T,p,q)=>{const a=lerp(100,AE,p)*D,A=[5*cos(a),5*sin(a)],B=[-3,-4],C=[3,-4],g=E(q),b1=Math.atan2(B[1]-A[1],B[0]-A[0]),c1=Math.atan2(C[1]-A[1],C[0]-A[0]);T.circ(0,0,5,{w:'aux'});tri(T,[A,B,C],{w:null});let s=b1,e=c1;if(e<s)[s,e]=[e,s];if(e-s>PI)[s,e]=[e,s+2*PI];ang(T,A,1.5,s,e);ln(T,A,B,{w:'main'});ln(T,A,C,{w:'main'});ln(T,B,C,{c:'hot',w:'hero'});T.dot(...B).dot(...C).n('B',-3,-4,{dx:-14,dy:14}).n('C',3,-4,{dx:14,dy:14});if(g>0){T.dot(0,0,{al:g});T.s(3,-4+.7*g,2.3*1+0*g,-4+.7*g,{w:'aux',al:g}).s(2.3,-4+.7,2.3,-4,{w:'aux',al:g});len(T,A,B,'10',-20,{a:g})}},{eq:true}),
hinge('tri-ratio',['비만 알아도 각이 나온다',R`$\sin A:\sin B:\sin C=3:5:7$`,'가장 큰 각은 몇 도?','두 변을 벌려 보자',
  '변의 비도 3 : 5 : 7이다. 3과 5를 벌려서 맞은편이 딱 7이 될 때의 각을 구하면 된다.',R`\cos C=\frac{9+25-49}{2\cdot3\cdot5}=-\tfrac12,`,R`120^\circ`,
  [R`$\cos C=\dfrac{3^2+5^2-7^2}{2\cdot3\cdot5}=-\dfrac12$`,R`$C=\dfrac23\pi$`]],{a:5,b:3,A0:62,A1:120,view:[-2.5,5.8,-1,4],la:'5',lb:'3',mark:.75,end(T,{B,C,g,u}){const d=Math.hypot(B[0]-C[0],B[1]-C[1]);len(T,C,B,abs(d-7)<.02?'7':d.toFixed(1),-20,{c:'alt'});T.pulse(0,0,g)}}),
hinge('tri-cos-law',['두 변과 사이의 각',R`$\overline{AB}=8,\ \overline{AC}=5,\ A=60^\circ$`,R`$\overline{BC}$는?`,'60도까지 오므려 보자',
  '벌린 각이 정해지면 맞은편도 정해진다. 직각일 때보다 가까우니 그만큼 덜어 낸다.',R`\sqrt{64+25-40}=`,'7',
  [R`$\overline{BC}^2=8^2+5^2-2\cdot8\cdot5\cos60^\circ$`,R`$=89-40=49$ 이므로 $\overline{BC}=7$`]],{a:8,b:5,A0:112,A1:60,view:[-2.4,9,-1.3,6.3],la:'8',lb:'5',mark:1.3,end(T,{B,C,g}){T.drop(C[0],C[1],0,{al:g});len(T,C,B,'7',-20,{c:'hot',a:g,size:30})}}),
hinge('tri-cos-angle',['세 변이면 각이 나온다','세 변의 길이가 4, 5, 6',R`가장 큰 각의 $\cos$은?`,'맞은편이 6이 되게 오므려 보자',
  '직각이면 맞은편은 6보다 조금 길다. 조금만 오므리면 되니 코사인은 작은 양수다.',R`\frac{16+25-36}{2\cdot4\cdot5}=`,R`\tfrac18`,
  [R`가장 긴 변 $6$의 맞은편 각을 $\theta$라 하면`,R`$\cos\theta=\dfrac{4^2+5^2-6^2}{2\cdot4\cdot5}=\dfrac5{40}=\dfrac18$`]],{a:5,b:4,A0:118,A1:TH,view:[-2.3,6,-1,4.8],la:'5',lb:'4',mark:.8,end(T,{B,C}){const d=Math.hypot(B[0]-C[0],B[1]-C[1]);len(T,C,B,abs(d-6)<.02?'6':d.toFixed(1),-20,{c:'alt'})}}),
make('hinge','tri-cyclic',['대각선 하나를 두 번 잰다',R`원에 내접, $\overline{AB}=5,$ $\overline{BC}=2,$ $\overline{CD}=3,$ $\overline{DA}=3$`,R`$\overline{BD}^2$은?`,'A의 각을 오므려 보자',
  '마주 보는 두 각을 더하면 180도. A를 오므리면 C는 벌어진다. 양쪽에서 잰 BD가 같아지는 건 $\cos A=\tfrac12$일 때다.',R`34-30\cdot\tfrac12=`,'19',
  [R`$\overline{BD}^2=34-30\cos A=13+12\cos A$ 에서 $\cos A=\dfrac12$`,R`$\overline{BD}^2=34-15=19$`]],
  [-1.2,6.6,-2.7,4.2],p=>{const a=lerp(96,60,p)*D;return[3*cos(a),3*sin(a)]},(T,p,q)=>{const a=lerp(96,60,p)*D,A=[0,0],B=[5,0],Dp=[3*cos(a),3*sin(a)],bd=Math.hypot(5-Dp[0],Dp[1]),cd=sqrt(13+12*cos(a)),ux=(Dp[0]-5)/bd,uy=Dp[1]/bd,E1=[5+ux*cd,uy*cd],x=(4+cd*cd-9)/(2*cd),h=sqrt(max(0,4-x*x)),C=[5+ux*x+uy*h,uy*x-ux*h],g=E(q);tri(T,[A,B,Dp],{w:null});tri(T,[B,C,E1],{fill:'side',w:null,fa:.75});ang(T,A,.7,0,a);ln(T,A,B,{w:'hero'});ln(T,A,Dp,{w:'hero'});ln(T,B,C,{w:'hero'});ln(T,C,E1,{w:'hero'});ln(T,B,Dp,{c:'hot',w:'main'});ln(T,B,E1,{c:'alt',w:'main',dash:[6,6]});T.dot(...A).dot(...B).dot(...C).dot(...E1,{c:'alt'});T.n('A',0,0,{dx:-14,dy:12}).n('B',5,0,{dx:14,dy:14}).n('C',...C,{dx:16,dy:-6});len(T,A,B,'5',17,{size:23});len(T,A,Dp,'3',-16,{size:23});len(T,B,C,'2',15,{size:23});len(T,C,E1,'3',15,{size:23});T.pulse(...Dp,q)},{eq:true}),
make('area','tri-area',['밑변을 두고 옆으로 민다',R`$\overline{CA}=6,\ \overline{CB}=10,\ \cos C=-\dfrac45$`,'삼각형의 넓이는?','A를 옆으로 밀어 보자',
  '밑변과 나란히 밀면 넓이는 그대로다. 높이는 6의 5분의 3, 직각으로 세우면 바로 보인다.',R`\tfrac12\cdot10\cdot\left(6\cdot\tfrac35\right)=`,'18',
  [R`$\sin C=\dfrac35$`,R`$\dfrac12\cdot6\cdot10\cdot\dfrac35=18$`]],
  [-6,11,-2.4,6],p=>[-4.8*(1-p),3.6],(T,p,q)=>{const A=[-4.8*(1-p),3.6],g=E(q);T.s(-6.6,3.6,11.6,3.6,{w:'aux',dash:[5,6],al:.6}).s(-6.6,0,11.6,0,{w:'aux',al:.4});tri(T,[[-4.8,3.6],[0,0],[10,0]],{fill:null,w:'aux',al:p>0?.45:0});tri(T,[A,[0,0],[10,0]],{fill:'fill',w:'hero'});len(T,[-4.8,3.6],[0,0],'6',18,{a:1-p*.6});len(T,[0,0],[10,0],'10',18);T.vspan(0,0,3.6,'3.6',g,{dx:-14,tx:-24}).n('C',0,0,{dx:0,dy:18,a:1-g}).n('B',10,0,{dx:12,dy:14})},{eq:true}),
make('area','tri-area-R',['안쪽 원과 바깥쪽 원','세 변의 길이가 5, 5, 6','외접원과 내접원의 반지름을 더하면?','안쪽 원을 키워 보자',
  '안쪽 원의 중심에서 셋으로 쪼개면 높이가 모두 $r$이다. 넓이 12에서 거꾸로 구한다.',R`\tfrac{12}8+\tfrac{5\cdot5\cdot6}{4\cdot12}=`,R`\tfrac{37}8`,
  [R`높이 $4$, 넓이 $12$. $r=\dfrac{12}8=\dfrac32$`,R`$R=\dfrac{5\cdot5\cdot6}{4\cdot12}=\dfrac{25}8$. 합은 $\dfrac{37}8$`]],
  [-3.7,3.7,-2.7,4.6],p=>{const r=lerp(.35,1.5,p);return[0,2*r]},(T,p,q)=>{const r=lerp(.35,1.5,p),A=[0,4],B=[-3,0],C=[3,0],g=E(q),O=[0,r];tri(T,[A,B,C],{w:null});tri(T,[O,B,C],{fill:'side',w:null,fa:.8});T.circ(0,r,r,{c:'hot',fill:'fill',fa:.75});for(const P of[A,B,C])ln(T,O,P,{w:'aux',al:.6});tri(T,[A,B,C],{fill:null,w:'hero'});T.dot(...O,{s:'aux'});len(T,B,A,'5',-17);len(T,A,C,'5',-17);len(T,B,C,'6',18,{a:1-g*.0});T.vspan(0,0,1.5,'r',g,{dx:0,tx:13,size:22});if(g>0)T.arc(0,.875,3.125,PI/2,PI/2+2*PI*g,{c:'alt',w:'main'})},{eq:true}),
make('area','tri-bisector',['넓이를 둘로 나눈다',R`$\overline{AB}=3,\ \overline{AC}=6,\ A=120^\circ$`,R`각 $A$를 반으로 나누는 $\overline{AD}$는?`,'D를 밀어 각을 반으로 나눠 보자',
  '큰 삼각형은 작은 삼각형 둘을 합친 것이다. 셋 다 sin 값이 같아서 지워진다.',R`3\cdot6=3l+6l,\quad l=`,'2',
  [R`$\dfrac12\cdot3\cdot6\sin120^\circ=\dfrac12\cdot3l\sin60^\circ+\dfrac12\cdot6l\sin60^\circ$`,R`$18=9l$ 이므로 $l=2$`]],
  [-2.6,6.9,-1.2,3.7],p=>{const t=lerp(.62,2/3,0),u=lerp(.25,2/3,p);return[lerp(6,BX[0],u),lerp(0,BX[1],u)]},(T,p,q)=>{const u=lerp(.25,2/3,p),P=[lerp(6,BX[0],u),lerp(0,BX[1],u)],g=E(q),t=Math.atan2(P[1],P[0]);tri(T,[[0,0],[6,0],P],{fill:'fill',w:null,fa:.8});tri(T,[[0,0],P,BX],{fill:'side',w:null,fa:.8});T.arc(0,0,.75,0,t,{c:'hot',w:'main'}).arc(0,0,.95,t,120*D,{c:'alt',w:'main'});tri(T,[[0,0],[6,0],BX],{fill:null,w:'hero'});ln(T,[0,0],P,{w:'main'});len(T,[0,0],[6,0],'6',18);len(T,[0,0],BX,'3',-17);T.n('A',0,0,{dx:-10,dy:16}).n('60°',.75*cos(30*D),.75*sin(30*D),{dx:22,size:19,a:g,c:'hot'}).n('60°',.95*cos(90*D),.95,{dy:-14,dx:-6,size:19,a:g,c:'alt'}).pulse(...P,q)},{eq:true}),
];
const BX=[3*cos(120*D),3*sin(120*D)];
