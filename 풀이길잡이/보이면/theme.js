// 색. 바탕은 조용하게, 진한 색은 손잡이, 길이, 답에만 쓴다. 넓은 면은 같은 빛깔을 옅게(fill), 곁의 면은 더 옅게(side)
import {PAL} from './kit.js';
import {PAL as SITE} from '../../learn-motion/kit.js';
const INK='#22302f',HOT='#c63d14',BLUE='#2f6f8f';
const calm=(bg,soft,pale='#ffffff')=>({bg,line:INK,hot:HOT,fill:'#f0a27d',side:'#97bccd',alt:BLUE,soft,pale,deep:INK,lift:0});
// 단원 안에서 발상이 바뀔 때마다 바탕도 하나씩 바뀐다
export const TINT=['#e6eff5 #c8dbe7','#e8f0e4 #cfdfc8','#f6efe3 #e9dcc6','#f7eadf #ecd3bf','#edeaf5 #d6cfe8','#e3f0ed #c4dfd9','#f6f0d9 #e6dbb0'].map(s=>s.split(' '));
TINT.forEach((t,i)=>PAL['t'+i]=calm(...t));
// 목록의 작은 그림은 바탕보다 밝은 종이에, 면이 많으니 한 단계 옅은 강조색으로
for(const[k,bg,soft,pale,wall]of[['algebra','#fdfbf1','#e6dbb0','#cdbb7a','#f6f0d9'],['calculus','#fffaf5','#ecd3bf','#cfa585','#f7eadf'],['statistics','#faf9fe','#d6cfe8','#b1a4d2','#edeaf5']])SITE['c-'+k]=PAL['c-'+k]={...calm(bg,soft,pale),hot:'#df7a52',wall};
export const palOf=s=>'t'+(s.tint??0);
export const vars=(e,P)=>{for(const[k,v]of[['bg',P.wall??P.bg],['ink',P.line],['hot',HOT],['soft',P.soft],['on','#fff']])e.style.setProperty('--'+k,v)};
