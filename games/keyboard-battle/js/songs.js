// 곡마다 다른 라이벌, 무대 빛깔, 방해 순서
export const WORLDS={
  star:{foe:'별대장',win:'별대장 격파!',lose:'별대장이 이겼어요',shape:'star',kit:'drum',back:0,tag:'반짝이는 전자음악',
    lanes:['#19e3ff','#ff3f8e'],pads:['#ffc247','#ff4a3d','#a05bff','#ffc247'],accent:'#ffd45e',laser:['#22ffd5','#ff3f8e'],hot:'#ffc368',cool:[.03,.22,.42],pink:[.55,.05,.28],gold:[.95,.16,.03],
    haz:[{type:'fog',a:5,b:8},{type:'double',a:22,b:25},{type:'swap',a:33,b:35.7},{type:'fog',a:38,b:41}]},
  hwi:{foe:'탈광대',win:'탈광대 격파!',lose:'탈광대가 이겼어요',shape:'mask',kit:'samul',back:1,tag:'가야금, 태평소, 사물 한판',
    lanes:['#ee8a1e','#ff3b2f'],pads:['#ffd04a','#ff7a35','#ff2e3c','#ffb347'],accent:'#ffcf5a',laser:['#ffb52e','#3f7dff'],hot:'#ff9a48',cool:[.05,.10,.44],pink:[.55,.05,.05],gold:[.95,.22,.02],
    haz:[{type:'fog',a:4,b:7},{type:'fog',a:13,b:16},{type:'double',a:20,b:23},{type:'swap',a:30,b:33},{type:'fog',a:37,b:40}]},
  san:{foe:'산왕',win:'산왕 격파!',lose:'산왕이 이겼어요',shape:'troll',kit:'drum',back:2,tag:'클래식을 거칠게, 점점 빠르게',
    lanes:['#3dff9a','#b06bff'],pads:['#d9ff5a','#2fffa0','#ff7a2a','#d9ff5a'],accent:'#7dffb0',laser:['#3dff9a','#ff7a2a'],hot:'#ffa64d',cool:[.02,.30,.20],pink:[.26,.07,.50],gold:[.95,.20,.02],
    haz:[{type:'fog',a:5,b:8},{type:'swap',a:9,b:11.7},{type:'fog',a:14,b:17},{type:'double',a:24,b:27},{type:'swap',a:33,b:35.7},{type:'fog',a:38,b:41}]}};
// 빠르기가 변하는 곡에서 초를 마디로 바꾼다
export function barAt(song,t){const B=song.bars,n=B.length-1;let lo=0,hi=n;while(lo<hi){const m=lo+hi+1>>1;B[m]<=t+1e-9?lo=m:hi=m-1}const i=Math.min(lo,n-1);return i+(t-B[i])/(B[i+1]-B[i])}
