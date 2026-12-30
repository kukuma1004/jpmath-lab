// 액자 모음. 작품마다 색(pal), 한 바퀴 길이(T), 처음 보이는 시각(at), 그리는 함수(draw)가 있다
import {kit,PAL} from './kit.js';
import first from './m-first.js';
import diff from './m-diff.js';
import sum from './m-sum.js';
import conic from './m-conic.js';
import space from './m-space.js';
const ART={...first,...diff,...sum,...conic,...space};
export const ROOMS=[['이어짐과 다가감',['e-13-c','e-12-c','a-09-c','a-02-c','a-07-c','a-03-c']],['접선이 닿는 곳',['e-06-c','e-03-c','a-01-c','e-10-c','a-08-c','e-14-c']],['곡선의 생김새',['a-04-c','e-07-c','e-11-c','e-05-c','a-11-c']],['쌓고 되돌리기',['e-01-c','e-02-c','a-05-c','a-06-c','e-04-c','a-10-c','e-09-c']],['거리로 그린 곡선',['e-02-g','a-10-g','e-08-g','a-03-g','e-04-g','e-03-g','a-11-g']],['자르고 돌리기',['a-09-g','e-07-g','e-10-g','e-11-g','e-12-g','a-02-g','a-06-g']],['공간의 가장 짧은 길',['e-01-g','e-05-g','a-04-g','a-08-g','e-13-g']],['그림자가 말하는 것',['a-05-g','a-01-g','a-07-g','e-06-g','e-14-g']],['세상에 대 보기',['e-08-c','e-09-e']]];
export const ORDER=ROOMS.flatMap(r=>r[1]);
// 작은 그림으로 걸릴 때 보여 줄 순간(없으면 at)
const FACE={'a-01-c':6.4,'e-01-c':4.2,'a-10-g':3.1,'a-07-g':3,'e-07-g':7.6,'e-13-g':5.2,'a-03-g':5.6,'e-10-c':6.6,'e-04-c':7.7,'e-03-g':6.2,'e-12-g':5.2,'a-08-c':1.2,'e-10-g':1.6,'e-11-g':2.2,'e-02-c':5.3,'e-09-c':4.2,'e-02-g':5,'a-06-c':3.2,'a-09-g':4.3,'e-06-c':3,'e-07-c':2,'a-03-c':2.6};
export const PIECES=ORDER.filter(id=>ART[id]).map(id=>({id,...ART[id],face:FACE[id]??ART[id].at,room:PAL[ART[id].pal].room,draw:(g,t,W,H)=>{g.save();ART[id].draw(kit(g,W,H,ART[id].pal),((t%ART[id].T)+ART[id].T)%ART[id].T);g.restore();g.globalAlpha=1}}));
