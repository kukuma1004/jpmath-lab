import type { Box, MineJoint, MineStage } from './stages';
import { CHAPTER_SIZE, stageShotLimit } from './rank';
import { ATLAS_CHAPTERS, ATLAS_PLANS } from './atlasPlans';

const WIND = [0,1,2,-3,3,-4,4,-5,6,-7] as const;
const GUST = [0,1,-1,.5,-.8,.8,-.5,.8,-1,1] as const;
const HEIGHTS = [
  [710,806,862], [788,710,822], [668,800,740], [735,815,758], [675,740,838],
  [790,718,845], [722,858,790], [644,760,851], [755,697,825], [690,828,744],
] as const;

export function atlasStage(number: number): MineStage {
  const chapter = Math.floor((number-1)/CHAPTER_SIZE), index = (number-1)%CHAPTER_SIZE;
  const [name, layout, screen] = ATLAS_PLANS[chapter]![index]!;
  const background = ATLAS_CHAPTERS[chapter]![2];
  const surface = chapter >= 6 ? 'orbital' : chapter >= 3 ? 'industrial' : undefined;
  const wind = Math.round(WIND[chapter]! * GUST[index]!);
  const launchHeight = 621 + ((index * 3 + chapter * 5) % 7) * 8;
  const launchX = layout.length >= 3 ? 425 : 355 + (index % 4) * 15;
  const spawns = [{x:launchX,y:launchHeight}];
  const wood:Box[] = [], core:Box[] = [], rock:Box[] = [];
  const joints:MineJoint[] = [];
  const label = (seat:number, text:string) => `${seat}번 ${text}`;
  const hints:string[] = [];

  const pier = (x:number, y:number, half:number) => {
    core.push([x-half,y+48,x+half,1074],[x-half+6,y+16,x+half-6,y+56]);
    rock.push([x-half+8,y,x+half-8,y+30]);
  };
  const roof = (x:number, y:number, half:number) => {
    core.push([x-half,24,x+half,y-35],[x-half+11,y-35,x+half-11,y+10]);
    rock.push([x-half-5,y-47,x+half+5,y-34]);
  };
  const deck = (left:number,right:number,y:number,position?:number) => {
    wood.push([left,y,right,y+24]);
    if (position !== undefined) spawns.push({x:position,y});
    return spawns.length-1;
  };
  const joint = (x0:number,y0:number,x1:number,y1:number,seat:number|null,name?:string) => {
    joints.push({x0,y0,x1,y1,seat,label:name});
  };
  const cable = (x:number,top:number,end:number,cut:number,seat:number|null,name?:string,width=30) => {
    const a=x-width/2,b=x+width/2;
    wood.push([a,top,b,end+6]);
    joint(a,cut-19,b,cut+19,seat,name);
  };
  const side = (x:number,y:number,direction:1|-1,seat:number,tag:string) => {
    const root=x+direction*167;
    pier(root,y-50,46);
    const a=x+direction*58,b=root-direction*27;
    deck(Math.min(a,b),Math.max(a,b),y);
    const cut=x+direction*94;
    joint(cut-18,y,cut+18,y+24,seat,tag);
  };
  const singleHang = (x:number,y:number,cut:number,tag?:string) => {
    const arm=x-52,top=278;
    roof(arm,top,69);
    const seat=deck(x-79,x+88,y,x+8);
    cable(arm,top,y,cut,seat,tag && label(seat,tag));
    return seat;
  };

  switch (screen) {
    case 'ridge': pier(716,555,52); break;
    case 'window': pier(727,717,49); roof(727,346,62); break;
    case 'fins': pier(665,603,28); pier(782,573,44); break;
    case 'roof': roof(748,462,80); break;
    case 'steps': pier(643,687,42); pier(770,604,35); break;
    case 'trench': roof(657,331,49); pier(789,693,51); break;
  }

  const centers = layout.length === 1 ? [1130] : layout.length === 2 ? [1030,1580] : [954,1348,1748];
  const heights = HEIGHTS[(index+chapter*2)%HEIGHTS.length]!;
  for (const [slot,kind] of Array.from(layout).entries()) {
    const x=centers[slot]!,y=heights[slot]!;
    switch (kind) {
      case 'L':
      case 'R': {
        const seat=deck(x-79,x+79,y,x);
        side(x,y,kind==='L'?-1:1,seat,label(seat,'옆 연결부'));
        break;
      }
      case 'H':
        singleHang(x,y,544+slot*22);
        break;
      case 'D': {
        roof(x-28,266,89);
        const seat=deck(x-108,x+118,y,x+76);
        cable(x-86,262,y,528+slot*15,seat,label(seat,'앞 고정쇠'));
        cable(x+8,262,y,613+slot*12,seat,label(seat,'뒤 고정쇠'));
        hints.push('이중 고정쇠');
        break;
      }
      case 'B': {
        pier(x-153,y-35,52);
        pier(x+153,y-38,52);
        const seat=deck(x-136,x+136,y,x+5);
        joint(x-99,y,x-61,y+24,seat,label(seat,'앞 교각'));
        joint(x+61,y,x+99,y+24,seat,label(seat,'뒤 교각'));
        hints.push('양끝 교각');
        break;
      }
      case 'C': {
        const catchY=944;
        const seat=singleHang(x,y,547,'윗 지지대');
        deck(x-93,x+71,catchY);
        side(x,catchY,1,seat,label(seat,'아래 받침'));
        hints.push('낙하 받침');
        break;
      }
      case 'T': {
        const upper=y-98, lower=y+18;
        roof(x-10,320,86);
        cable(x-10,315,lower,470,null,'층간 지지대',39);
        deck(x-178,x+7,upper,x-104);
        deck(x-27,x+175,lower,x+88);
        hints.push('공용 지지대');
        break;
      }
      case 'G': {
        roof(x,338,96);
        cable(x,330,513,440,null,'공용 크레인 축',40);
        deck(x-172,x+166,504);
        const a=deck(x-182,x-37,y-64,x-87);
        const b=deck(x+28,x+177,y+38,x+147);
        cable(x-145,522,y-64,576,a);
        cable(x+83,522,y+38,620,b);
        hints.push('공용 크레인');
        break;
      }
      case 'J': {
        const seat=singleHang(x,y,558+slot*12,'천장 고정쇠');
        side(x,y,1,seat,label(seat,'측면 고정쇠'));
        hints.push('천장과 측면 고정쇠');
        break;
      }
      case 'K': {
        roof(x+50,279,67);
        cable(x+50,262,494,424,null,'상부 관절');
        deck(x-68,x+88,489);
        const seat=deck(x-110,x+96,y,x+38);
        cable(x-53,509,y,575,seat,label(seat,'하부 관절'));
        break;
      }
      case 'S': {
        const armY=y-172;
        pier(x+163,armY-46,44);
        deck(x-49,x+137,armY);
        const seat=deck(x-113,x+72,y,x-47);
        cable(x+33,armY+18,y,y-82,seat,label(seat,'매달림 축'));
        joint(x+69,armY,x+103,armY+24,seat,label(seat,'돌출 축'));
        break;
      }
    }
  }
  const brief=hints.length ? `${[...new Set(hints)].slice(0,2).join(' · ')} 절단 지점을 살펴보세요.`
    : screen === 'window' ? '위아래 방벽 사이의 틈을 지나 연결부를 맞히세요.'
    : screen === 'roof' ? '천장 아래로 포탄을 보내 연결부를 노리세요.'
    : '발판이 바위나 지붕에 닿는 연결부를 끊으세요.';
  return {number,chapter,name,brief,background,surface,structure:layout,shots:stageShotLimit(number),wind,
    spawns,joints,wood,core,rock,ringOutY:1025,launchPad:{flat:266,edge:485,foot:951}};
}
