import type { Box, MineJoint, MineStage } from './stages';
import { CHAPTER_SIZE, stageShotLimit } from './rank';
import { CELL, WORLD_H, WORLD_W } from '../config/constants';
import { clamp, lerp, Rng } from '../utils/rng';

export const CANYON_VARIANTS = 8;

export const CANYON_CHAPTERS = [
  ['광산 입구', '공용 연결부부터 양끝 다리까지', 'hanging-mine', '#efbe77'],
  ['쪼개진 채석장', '층층 발판, 짧은 절벽과 긴 다리', 'quarry', '#a9def2'],
  ['바람길 고가교', '바람을 타고 반대쪽 교각까지', 'windrift', '#e6c290'],
  ['산성 바깥벽', '성벽 뒤 고정쇠와 끊어진 외벽', 'sanseong', '#f5ba93'],
  ['화산 적재장', '뜨거운 틈 위에 매달린 적재대', 'baekdu', '#ff9e76'],
  ['도깨비 물목', '빈 공간과 엄폐물이 번갈아 나오는 협곡', 'forest', '#b4aefe'],
  ['구름 조선소', '큰 높이 차와 이중 고정쇠', 'cloud', '#a4d9f9'],
  ['저승 잔교', '저사각을 막는 바위와 양끝 다리', 'underworld', '#e8a7f4'],
  ['솔바람 계곡', '세 작업대가 이어지는 장거리 협곡', 'meadow', '#c2e48f'],
  ['폭풍의 심층부', '강풍·성벽·복합 지지 구조', 'windgate', '#f4cd88'],
] as const;

const LAYOUTS = [
  ['winch','ledge','bridge','fork','ledge','winch','bridge','fork','ledge','bridge'],
  ['fork','ledge','winch','bridge','steps','ledge','bridge','steps','fork','bridge'],
  ['bridge','steps','ledge','fork','bridge','winch','steps','fork','bridge','steps'],
  ['screen','bridge','ledge','screen','fork','bridge','steps','screen','ledge','screen'],
  ['steps','fork','bridge','screen','winch','steps','ledge','bridge','screen','fork'],
  ['fork','screen','steps','bridge','ledge','steps','winch','fork','screen','bridge'],
  ['crane','steps','bridge','screen','crane','fork','ledge','crane','steps','crane'],
  ['screen','bridge','steps','crane','ledge','screen','fork','crane','bridge','screen'],
  ['steps','crane','bridge','fork','screen','steps','ledge','crane','bridge','steps'],
  ['crane','screen','bridge','steps','crane','fork','screen','bridge','crane','screen'],
] as const;

type Layout = typeof LAYOUTS[number][number];
const MISSIONS: Record<Layout,readonly [string,string]> = {
  winch:['공용 도르래','가운데 연결부를 끊으면 작업대가 함께 떨어져요.'],
  ledge:['돌출 잔교','절벽과 발판 사이의 목재 연결부를 끊으세요.'],
  bridge:['양끝 고정 다리','다리 양쪽 연결부를 끊어야 가운데가 내려앉아요.'],
  fork:['갈라진 작업대','좌우 작업대가 어디에 연결돼 있는지 살펴보세요.'],
  steps:['계단식 채굴장','세 발판의 높이가 달라 같은 각도로는 맞히기 어려워요.'],
  screen:['성벽 너머','가운데 엄폐물을 넘겨 목재 연결부를 끊으세요.'],
  crane:['이중 기중기','끝 작업대의 두 지지대를 모두 끊으세요.'],
};
const SETTINGS: Record<Layout,string> = {
  winch:'hanging-mine', ledge:'quarry', bridge:'bridge', fork:'forest',
  steps:'meadow', screen:'sanseong', crane:'cloud',
};

const ROUTE_SHIFT = [0,-32,32,-60,54,-10,66,-46,18,78] as const;
const ROUTE_RISE = [0,30,-34,44,12,-48,36,-56,64,-16] as const;
const GUSTS = [0,0,1,-1,2,-2,3,-3,4,-4] as const;

// Alternatives share the same opening or multi-cut difficulty band.
const ALTERNATIVES: Record<Layout, readonly [Layout, Layout]> = {
  winch:['winch','fork'], fork:['fork','winch'],
  ledge:['ledge','bridge'], bridge:['bridge','ledge'],
  steps:['steps','screen'], screen:['screen','steps'],
  crane:['crane','steps'],
};

export function canyonStage(number: number, variant = 0): MineStage {
  const chapter=Math.floor((number-1)/CHAPTER_SIZE), index=(number-1)%CHAPTER_SIZE;
  const plannedLayout = LAYOUTS[chapter]![index]!;
  const layout = variant && !(chapter < 4 && plannedLayout === 'screen')
    ? ALTERNATIVES[plannedLayout][(variant - 1) % 2]! : plannedLayout;
  const background = chapter < 2 || (index + variant) % 3 === 1 ? SETTINGS[layout] : CANYON_CHAPTERS[chapter]![2];
  const [layoutName,brief]=MISSIONS[layout];
  const dx=ROUTE_SHIFT[index]!, yShift=ROUTE_RISE[index]!;
  const gunY = layout === 'steps' || layout === 'crane' ? 580 + yShift : 642 + Math.round(yShift/4)*2;
  const gunX = layout === 'ledge' ? 430 : variant && (layout === 'crane' || layout === 'screen') ? 426 : layout === 'crane' ? 408 : 364;
  const core:Box[]=[],rock:Box[]=[],wood:Box[]=[],joints:MineJoint[]=[];
  const spawns=[{x:gunX,y:gunY}];
  const wind = Math.max(-8,Math.min(8,[0,0,2,1,-3,2,-2,-3,4,-4][chapter]! + (chapter===0 ? Math.sign(GUSTS[index]!) : GUSTS[index]!)));
  const joint = (x0:number,y0:number,x1:number,y1:number,seat:number|null,label?:string) => {
    joints.push({x0,y0,x1,y1,seat,label});
  };
  const deck = (x:number,y:number,width=190,spawnOffset=0) => {
    wood.push([x-width/2,y,x+width/2,y+24]); spawns.push({x:x+spawnOffset,y}); return spawns.length-1;
  };
  const hanger = (x:number,top:number,bottom:number,cut:number,seat:number|null,width=32) => {
    wood.push([x-width/2,top,x+width/2,bottom+6]);
    joint(x-width/2,cut-18,x+width/2,cut+18,seat);
  };
  const outcrop = (x:number,top:number,width:number,bottom=1030) => {
    core.push([x-width/2,top+72,x+width/2,bottom],[x-width*.34,top+24,x+width*.34,top+78]);
    rock.push([x-width*.26,top,x+width*.26,top+45]);
  };
  const crown = (x:number,y:number,width:number) => {
    core.push([x-width/2,40,x+width/2,y-44],[x-width*.37,y-44,x+width*.37,y+10]);
    rock.push([x-width*.45,y-50,x+width*.45,y-29]);
  };
  const shelf = (x:number,y:number,side:1|-1=1) => {
    const rootX=x+side*252;
    outcrop(rootX,y-42,130);
    const seat=deck(x,y,232);
    const far=x+side*208, near=x+side*84, cut=x+side*150;
    wood.push([Math.min(far,near),y,Math.max(far,near),y+24]);
    joint(cut-22,y,cut+22,y+24,seat,'절벽 연결부');
  };
  const platform = (x:number,y:number,top:number,cut:number,width=190) => {
    crown(x-48,top,174);
    const seat=deck(x,y,width);
    hanger(x-48,top,y,cut,seat);
  };

  if (layout === 'winch') {
    const x=1254+dx,y=752+yShift;
    crown(x,378,270);
    hanger(x,370,528,476,null,42+2*Math.floor(index/3));
    wood.push([x-286,518,x+310,548]);
    for (const [offset,delta] of [[-200,0],[218,60]] as const) {
      const seat=deck(x+offset+44,y+delta,186,variant ? 16 : 0);
      hanger(x+offset,540,y+delta,626+delta/2,seat,30);
    }
  } else if (layout === 'bridge') {
    const x=1290+dx,y=734+yShift;
    outcrop(x-485,y-30,126);
    outcrop(x+485,y-34,126);
    wood.push([x-448,y,x+448,y+24]);
    for (const offset of [-190,204]) spawns.push({x:x+offset,y});
    joint(x-435,y,x-375,y+24,null,'왼쪽 교각');
    joint(x+375,y,x+435,y+24,null,'오른쪽 교각');
  } else if (layout === 'ledge') {
    shelf(898+dx,720+yShift);
    shelf(1560+dx,818-yShift,-1);
  } else if (layout === 'fork') {
    const x=1280+dx,y=690+yShift;
    crown(x,354,242);
    hanger(x,346,498,444,null,52);
    wood.push([x-324,482,x+342,506]);
    const first=deck(x-268,y,194,variant ? 32 : 0);
    const second=deck(x+252,Math.max(760,y+96),242,variant ? -28 : 0);
    hanger(x-290,498,y,588,first);
    hanger(x+286,498,Math.max(760,y+96),650,second);
  } else if (layout === 'steps') {
    platform(910+dx,622+yShift,296,489);
    platform(1298+dx,766-yShift,384,624);
    shelf(1696+dx,838+Math.round(yShift/2),1);
  } else if (layout === 'screen') {
    outcrop(variant ? 752 : 704,489+Math.round(yShift/2)+(variant ? 56 : 0),92);
    platform(1050+dx,740+yShift,variant ? 244 : 297,594);
    if (chapter >= 4) platform(1440+dx,802-yShift,variant ? 252 : 358,635);
    const finalShelf = chapter >= 4 ? 1790 : 1568;
    shelf(finalShelf + dx - (variant ? 74 : 0),848+Math.round(yShift/2),1);
  } else {
    shelf(956+dx,718+yShift);
    const x=1548+dx-(variant ? 54 : 0),y=788-yShift, top=292;
    crown(x-38,top,264);
    const seat=deck(x,y,234,54);
    hanger(x-78,top,y,variant ? 564 : 610,seat,30);
    hanger(x-4,top,y,variant ? 649 : 622,seat,30);
    if (chapter>=7) shelf(1850+dx-(variant ? 42 : 0),876,1);
  }
  const stage = {number,chapter,name:layoutName,brief,background,shots:stageShotLimit(number),wind,
    spawns,joints,wood,core,rock,ringOutY:1000};
  return variant ? varyTerrain(stage, variant) : stage;
}

// Apply the same coordinate transforms to each seam, so resized timbers still
// touch their supports and the displayed cut marks agree with the collision grid.
function warp(anchors: readonly number[], offsets: readonly number[], position: number): number {
  const end = anchors.findIndex(anchor => anchor > position);
  if (end <= 0) return position;
  const start = end - 1;
  const displacement = lerp(offsets[start]!, offsets[end]!,
    (position - anchors[start]!) / (anchors[end]! - anchors[start]!));
  return Math.round((position + displacement) / CELL) * CELL;
}

function varyTerrain(stage: MineStage, variant: number): MineStage {
  const rng = new Rng(Math.imul(stage.number, 0x9e3779b1) ^ Math.imul(variant, 0x85ebca6b));
  const xAnchors = [0, 476, 950, 1480, 2020, WORLD_W];
  const xOffsets = [0, rng.int(-42,42), rng.int(-80,80), rng.int(-98,98), rng.int(-65,65), 0];
  const yAnchors = [0, 300, 515, 690, 875, 1000, WORLD_H];
  const yOffsets = [0, rng.int(-26,26), rng.int(-32,32), rng.int(-34,34), rng.int(-38,38), rng.int(-15,26), 0];
  const x = (value:number) => warp(xAnchors, xOffsets, value);
  const y = (value:number) => warp(yAnchors, yOffsets, value);
  const box = ([left,top,right,bottom]:Box):Box => [x(left),y(top),x(right),y(bottom)];
  const spawns = stage.spawns.map((spawn, index) => ({
    x:x(spawn.x + (index ? rng.int(-12,12) : rng.int(-33,22))),
    y:y(spawn.y) + (index ? 0 : CELL * rng.int(-11,11)),
  }));
  return {...stage, variant, spawns,
    wind:clamp(stage.wind + rng.int(-1,1), -8, 8),
    core:stage.core.map(box), rock:stage.rock.map(box), wood:stage.wood.map(box),
    joints:stage.joints.map(joint => ({...joint, x0:x(joint.x0), x1:x(joint.x1), y0:y(joint.y0), y1:y(joint.y1)})),
    launchPad:{flat:x(282), edge:x(476), foot:y(900)},
    ringOutY:y(stage.ringOutY),
  };
}
