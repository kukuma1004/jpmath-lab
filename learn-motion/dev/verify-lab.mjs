// 실험실 22개의 식과 셈을 다른 방법으로 다시 계산해 맞춰 본다: node learn-motion/dev/verify-lab.mjs
import assert from 'node:assert/strict';
import A,{sinT,tanT,frac} from '../lab-algebra.js';import S,{C,nPr,permAt,combAt,Phi0} from '../lab-statistics.js';
const near=(a,b,e=1e-9)=>assert.ok(Math.abs(a-b)<=e,`${a} ≠ ${b}`),L=Object.fromEntries([...A,...S].map(s=>[s.id,s])),read=(id,v)=>L[id].read(v).join(' ; '),tail=s=>+s.match(/(?:=|\\approx) ?(-?[\d.]+)$/)[1];
// 식을 수로 바꾼다
const val=s=>{s=s.replace(/\\d?frac(\d)(\d)/g,'($1/$2)').replace(/\\sqrt(\d)/g,'Math.sqrt($1)').replace(/\\sqrt\{?(\d+)\}?/g,'Math.sqrt($1)');for(let i=0;i<3;i++)s=s.replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g,'(($1)/($2))');return Function('return '+s)()};
assert.equal(A.length,12);assert.equal(S.length,10);
for(let d=-360;d<=720;d+=15){near(val(sinT(d)),Math.sin(d*Math.PI/180));const t=tanT(d);((d%180)+180)%180==90?assert.equal(t,null):near(val(t),Math.tan(d*Math.PI/180))}
for(const[p,q]of[[6,4],[-3,8],[0,5],[5,1],[.75,1],[-1.5,1]])near(val(frac(p,q)),p/q);
for(let a=2;a<6;a++)for(let m=-4;m<5;m++)for(let n=-4;n<5;n++)near(Math.log(a**m*a**n)/Math.log(a),+read('exponent',{a,m,n}).match(/\{(-?\d+)\}$/)[1]);
for(let x=1;x<11;x++)for(let y=1;y<11;y++)for(const a of[2,3,10])near(tail(read('logarithm',{x,y,a})),Math.log(x*y)/Math.log(a),.0006);
for(const a of[2,3,4,5,6])for(const b of[2,3,4,5,6])for(let C=30;C<=135;C+=15){const B=[b*Math.cos(C*Math.PI/180),b*Math.sin(C*Math.PI/180)],c=Math.hypot(a-B[0],B[1]),s=(a*B[1])/2,[u,v]=L.cosine_law.read({a,b,C});near(tail(u),c*c,.0051);near(tail(v),a*b*c/(2*s),.0051)}
for(let a=-3;a<7;a++)for(let d=-3;d<4;d++)for(let n=1;n<9;n++){let v=a;for(let i=1;i<n;i++)v+=d;assert.equal(tail(read('arithmetic',{a,d,n})),v)}
for(let a=1;a<5;a++)for(const r of[-2,-1,-.5,.5,1,1.5,2])for(let n=1;n<8;n++){let v=a;for(let i=1;i<n;i++)v*=r;near(val(read('geometric',{a,r,n}).split('=').pop()),v)}
for(let a=1;a<7;a++)for(let d=0;d<4;d++)for(let n=2;n<11;n++){let s=0;for(let i=0;i<n;i++)s+=a+i*d;assert.equal(tail(read('series',{a,d,n,s:0})),s)}
for(let n=1;n<9;n++){let s=0;for(let i=0;i<=n;i++)s+=2*i+1;assert.equal(s,(n+1)**2)}
// 순열, 조합, 중복조합은 빠짐없이 늘어놓아 센다
for(let n=3;n<8;n++)for(let r=1;r<=Math.min(4,n);r++){const p=new Set,c=new Set;for(let i=0;i<nPr(n,r);i++){const x=permAt(n,r,i);assert.equal(new Set(x).size,r);p.add(x.join())}let all=0;const go=(k,u)=>{if(k==r)return void all++;for(let v=0;v<n;v++)if(!(u>>v&1))go(k+1,u|1<<v)};go(0,0);assert.equal(p.size,all);assert.equal(all,nPr(n,r));for(let i=0;i<C(n,r);i++){const x=combAt(n,r,i);assert.ok(x.every((v,j)=>v<n&&(!j||v>x[j-1])));c.add(x.join())}assert.equal(c.size,new Set([...p].map(s=>s.split(',').sort().join())).size)}
for(let n=2;n<5;n++)for(let r=2;r<7;r++){let m=0;const go=(k,s)=>{if(k==n-1)return void m++;for(let v=0;v<=s;v++)go(k+1,s-v)};go(0,r);assert.equal(m,tail(read('repetition',{n,r})))}
for(let a=2;a<7;a++)for(let b=2;b<8;b++){let m=0;for(let i=1;i<31;i++)m+=i%a==0||i%b==0;const s=read('probability',{a,b});near(val(s.split('=')[1]),m/30);near(val(s.split('=').pop()),m/30)}
for(let p=10;p<100;p+=10)for(let u=10;u<100;u+=10)for(let v=10;v<100;v+=10){let ab=0,b=0;for(let i=0;i<100;i++)for(let j=0;j<100;j++){const a=i<p,k=j<(a?u:v);b+=k;ab+=a&&k}near(tail(read('conditional',{p,u,v,c:'B'})),ab/b,.0051);near(tail(read('conditional',{p,u,v,c:'A'})),u/100);near(tail(read('conditional',{p,u,v,c:'n'})),b/1e4,1e-9)}
for(let t=4;t<13;t++)for(let g=1;g<t;g++){const c={A:[0,0],N:[0,0]};for(let i=0;i<t;i++)for(let j=0;j<t;j++)if(i!=j){const k=i<g?'A':'N';c[k][1]++;c[k][0]+=j<g}const f=[...read('independence',{t,g,c:'x'}).matchAll(/\\frac\{(\d+)\}\{(\d+)\}/g)].map(m=>m[1]/m[2]);near(f[0],c.A[0]/c.A[1]);near(f[1],c.N[0]/c.N[1])}
for(let n=4;n<31;n++)for(let i=1;i<10;i++){const p=i/10;let e=0,q=0,w=0;for(let k=0;k<=n;k++){const m=C(n,k)*p**k*(1-p)**(n-k);w+=m;e+=k*m;q+=k*k*m}near(w,1);const[a,b]=L.binomial.read({n,p,s:0});near(tail(a),e,.006);near(tail(b),q-e*e,.0006)}
for(const[z,p]of[[.5,.1915],[1,.3413],[1.5,.4332],[1.96,.475],[2,.4772],[2.58,.4951],[3,.4987]])near(Phi0(z),p,.00006);
near(2*Phi0(1.64),.9,.002);near(2*Phi0(1.96),.95,.0002);near(2*Phi0(2.58),.99,.0002);
// 신뢰구간이 μ를 담는 비율
for(const[l,p]of[[90,.899],[95,.95],[99,.99]]){let h=0;const N=2000;for(let s=0;s<N;s++)h+=+L.confidence.read({n:16,l,s})[1].match(/중 (\d+)개/)[1];near(h/N/20,p,.006)}
console.log('실험실 22개의 셈: 모두 맞음');
