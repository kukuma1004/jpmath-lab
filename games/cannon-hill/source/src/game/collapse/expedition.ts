import type { Box, MineJoint, MineStage } from './stages';
import { CHAPTER_SIZE, stageShotLimit } from './rank';

export const EXPEDITION_CHAPTERS = [
  ['갈대 나루', '짧은 잔교와 끊어진 물길', 'meadow', '#d7db89'],
  ['백석 채석장', '엇갈린 절벽과 채굴층', 'quarry', '#b4d9ec'],
  ['단풍 수로', '물길을 건너는 고가 수로', 'bridge', '#f3c78c'],
  ['외성 방어선', '성벽의 틈과 낮은 포대', 'sanseong', '#edd0a1'],
  ['화산 배수로', '불길 사이로 솟은 방벽', 'baekdu', '#f4a480'],
  ['도깨비 고개', '가려진 발판과 굽은 협곡', 'forest', '#b1b7f3'],
  ['구름 수리소', '천장에 달린 두 층의 작업대', 'cloud', '#abd8f0'],
  ['저승 강어귀', '낮은 돌섬과 깊은 낙하', 'underworld', '#d4a4e5'],
  ['바람 받는 능선', '멀리 떨어진 연결부와 옆바람', 'windrift', '#edc592'],
  ['폭풍 성채', '이중 고정과 긴 사거리', 'windgate', '#efd37e'],
] as const;

const CHALLENGES = {
  jetty:['쌍나루 잔교','두 잔교는 서로 반대편 바위에 붙어 있어요.','meadow'],
  crossing:['엇갈린 수로','두 다리는 높이와 매달린 방향이 달라요.','bridge'],
  quarry:['계단 채굴층','한 층씩 내려가며 절벽에서 빠져나온 연결부를 노리세요.','quarry'],
  tripod:['세발 기중기','가운데 기중기의 연결부를 끊어 양쪽을 떨어뜨리세요.','hanging-mine'],
  gorge:['깊은 협곡','높은 절벽 끝과 낮은 강변 사이 간격을 가늠하세요.','windrift'],
  window:['바위 창문','위아래로 갈라진 돌벽 사이에 사격할 틈이 있어요.','sanseong'],
  fins:['톱니 성벽','낮은 돌기둥을 넘겨 성벽 뒤 발판을 끊으세요.','sanseong'],
  chimney:['굴뚝 사이','방벽 둘 사이에 매달린 발판부터 무너뜨릴 수 있어요.','baekdu'],
  tiers:['겹 작업대','위아래 발판이 공용 지지대를 써요.','cloud'],
  lock:['배수갑문','첫 발판 밑에는 한 번 더 끊을 수 있는 받침이 있어요.','underworld'],
  split:['쌍굴 협곡','두 바위 지붕 밑에 독립 작업대가 매달려 있어요.','forest'],
  dock:['이중 부두','높은 발판에는 목재 지지대가 두 개 연결돼 있어요.','cloud'],
  aqueduct:['긴 용마루','긴 다리의 왼쪽과 오른쪽 고정점을 모두 끊으세요.','bridge'],
  bastion:['이중 성채','첫 성벽을 넘긴 뒤 두 개의 고정점을 끊으세요.','windgate'],
} as const;

type Layout = keyof typeof CHALLENGES;
const LAYOUTS: readonly (readonly Layout[])[] = [
  ['jetty','tripod','gorge','crossing','split','jetty','window','gorge','tripod','crossing'],
  ['quarry','split','jetty','fins','gorge','crossing','quarry','window','tripod','aqueduct'],
  ['aqueduct','crossing','tripod','chimney','jetty','tiers','gorge','quarry','crossing','aqueduct'],
  ['window','fins','split','gorge','crossing','chimney','window','quarry','split','fins'],
  ['chimney','lock','fins','quarry','tiers','window','crossing','split','aqueduct','chimney'],
  ['split','gorge','tiers','lock','window','jetty','chimney','quarry','crossing','split'],
  ['tiers','dock','crossing','quarry','window','bastion','split','dock','tiers','aqueduct'],
  ['lock','chimney','gorge','dock','quarry','fins','lock','tiers','crossing','bastion'],
  ['gorge','aqueduct','bastion','jetty','lock','chimney','dock','window','tiers','aqueduct'],
  ['bastion','dock','quarry','fins','chimney','tiers','lock','bastion','aqueduct','bastion'],
];

// The route table is shared by every player and only changes between stages.
const SITES = [
  [0, 0, 0], [32, -28, 22], [-40, 34, -22], [18, 18, 58], [-24, -30, 40],
  [50, 46, -8], [12, -46, -32], [-46, 22, 24], [44, -16, 66], [64, 32, 44],
] as const;
const WINDS = [0, 1, -2, 3, -4, 4, -5, 6, -6, 7] as const;
const SECTOR_RELIEF = [
  [0,0], [-18,-12], [24,-14], [-12,-20], [18,8],
  [-24,14], [6,-24], [0,20], [32,-7], [12,5],
] as const;

export function expeditionStage(number: number): MineStage {
  const chapter = Math.floor((number - 1) / CHAPTER_SIZE);
  const index = (number - 1) % CHAPTER_SIZE;
  const layout = LAYOUTS[chapter]![index]!;
  const [name, brief, nativeBackground] = CHALLENGES[layout];
  const background = index % 2 ? nativeBackground : EXPEDITION_CHAPTERS[chapter]![2];
  const [shift, rise, reach] = SITES[(index + chapter * 3) % SITES.length]!;
  const wind = Math.round(WINDS[chapter]! * [0,.7,1,-.7,.9,-1,.6,-.8,.8,1][index]!);
  const launchX = 365 + reach;
  const launchY = 637 + Math.round(rise / 4) * 2;
  const spawns = [{x:launchX, y:launchY}];
  const wood: Box[] = [], core: Box[] = [], rock: Box[] = [];
  const joints: MineJoint[] = [];

  const mark = (box:Box, seat:number|null, label?:string) => {
    const [x0,y0,x1,y1] = box;
    joints.push({x0,y0,x1,y1,seat,label});
  };
  const pier = (x:number, y:number, width:number, bottom=1085) => {
    const half = width / 2;
    core.push([x-half,y+68,x+half,bottom],[x-half*.74,y+27,x+half*.74,y+78]);
    rock.push([x-half*.68,y,x+half*.68,y+42]);
  };
  const roof = (x:number, y:number, width:number) => {
    const half = width / 2;
    core.push([x-half,24,x+half,y-44],[x-half*.65,y-44,x+half*.65,y+10]);
    rock.push([x-half*.93,y-51,x+half*.93,y-35]);
  };
  const platform = (left:number,right:number,y:number,x=(left+right)/2) => {
    wood.push([left,y,right,y+24]);
    spawns.push({x,y});
    return spawns.length - 1;
  };
  const hanger = (x:number, top:number, bottom:number, cut:number, seat:number|null, width=30, label?:string) => {
    wood.push([x-width/2,top,x+width/2,bottom+6]);
    mark([x-width/2,cut-18,x+width/2,cut+18],seat,label);
  };
  const suspended = (x:number, y:number, top:number, cut:number) => {
    roof(x-64,top,164);
    const seat=platform(x-103,x+99,y);
    hanger(x-64,top,y,cut,seat);
    return seat;
  };
  const shelf = (x:number, y:number, side:1|-1, gap=0, width=190) => {
    const root=x+side*(244+gap);
    pier(root,y-58,128);
    const seat=platform(x-width/2,x+width/2,y);
    const close=x+side*(width/2-14), far=root-side*38;
    wood.push([Math.min(close,far),y,Math.max(close,far),y+24]);
    const cut=(close+far)/2;
    mark([cut-22,y,cut+22,y+24],seat,'잔교 연결부');
    return seat;
  };
  const bar = (left:number,right:number,y:number) => wood.push([left,y,right,y+24]);
  const [sectorShift,sectorRise] = SECTOR_RELIEF[chapter]!;
  const x = 1260 + shift + sectorShift;
  const lower = 805 + rise + sectorRise;

  switch (layout) {
    case 'jetty':
      shelf(x-274,lower-98,1,16); shelf(x+319,lower+20,-1,-12,220);
      break;
    case 'crossing':
      shelf(x-340,lower-140,1,22,164); shelf(x+332,lower+16,-1,15,276);
      break;
    case 'quarry':
      shelf(x-375,lower-156,1,-32,174);
      suspended(x+48,lower-32,302,574);
      shelf(x+432,lower+42,1,-16,188);
      break;
    case 'tripod': {
      roof(x,367,242);
      hanger(x,359,518,458,null,44,'공용 고정쇠');
      bar(x-264,x+294,508);
      const a=platform(x-276,x-92,lower-97,x-146);
      const b=platform(x+126,x+392,lower+24,x+269);
      hanger(x-244,527,lower-97,594,a);
      hanger(x+191,527,lower+24,632,b);
      break;
    }
    case 'gorge':
      shelf(x-280,lower-164,-1,-60,184);
      shelf(x+397,lower+45,1,18,198);
      break;
    case 'window':
      pier(744,737+rise/3,132);
      roof(744,368+rise/3,154);
      suspended(x-150,lower-72,287,579);
      shelf(x+389,lower+14,1,-32,228);
      break;
    case 'fins':
      pier(750,569+rise/3,88);
      pier(907,667+rise/3,94);
      suspended(x+18,lower-74,260,564);
      shelf(x+394,lower+28,1,-40,212);
      break;
    case 'chimney':
      pier(717,585,98);
      suspended(x-238,lower-70,275,560);
      pier(x+17,639+rise/2,124);
      suspended(x+278,lower+22,312,629);
      break;
    case 'tiers': {
      roof(x-129,320,229);
      hanger(x-129,314,lower+26,431,null,44,'층간 공용 지지대');
      platform(x-386,x-105,lower-188,x-252);
      platform(x-154,x+199,lower+20,x+66);
      if (chapter >= 5) shelf(x+461,lower+36,1,-20,192);
      break;
    }
    case 'lock': {
      const near=x-236, recovery=923;
      const seat=suspended(near,lower-75,270,559);
      pier(near+249,recovery-44,128);
      bar(near-109,near+206,recovery);
      mark([near+137,recovery,near+184,recovery+24],seat,'아래 받침');
      shelf(x+360,lower+26,1,-34,194);
      break;
    }
    case 'split':
      suspended(x-261,lower-108,335,522);
      suspended(x+235,lower+20,269,622);
      break;
    case 'dock':
    case 'bastion': {
      if (layout === 'bastion') pier(739,552+rise/2,104);
      const near=x+114;
      shelf(x-267,lower-103,1,-50,182);
      roof(near-6,285,229);
      const seat=platform(near-113,near+172,lower+10,near+100);
      hanger(near-73,281,lower+10,554,seat,28,'앞 고정쇠');
      hanger(near+24,281,lower+10,650,seat,28,'뒤 고정쇠');
      if (chapter >= 7) shelf(x+465,lower+56,1,-28,194);
      break;
    }
    case 'aqueduct': {
      const half=445+Math.round(reach/2), y=lower-57;
      pier(x-half-42,y-40,137);
      pier(x+half+42,y-35,137);
      bar(x-half-8,x+half+8,y);
      spawns.push({x:x-half*.51,y},{x:x+half*.48,y});
      mark([x-half+10,y,x-half+67,y+24],null,'서쪽 교각');
      mark([x+half-67,y,x+half-10,y+24],null,'동쪽 교각');
      break;
    }
  }
  return {number,chapter,name,brief,background,shots:stageShotLimit(number),wind,
    spawns,joints,wood,core,rock,ringOutY:1010,
    launchPad:{flat:265,edge:482+Math.max(0,reach/2),foot:946}};
}
