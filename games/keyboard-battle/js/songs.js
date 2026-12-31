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
    haz:[{type:'fog',a:5,b:8},{type:'swap',a:9,b:11.7},{type:'fog',a:14,b:17},{type:'double',a:24,b:27},{type:'swap',a:33,b:35.7},{type:'fog',a:38,b:41}]},
  canon:{foe:'천둥 악마',win:'천둥 악마 격파!',lose:'천둥 악마가 이겼어요',shape:'horn',kit:'guitar',back:0,tag:'파헬벨의 캐논을 전기기타로',
    lanes:['#ffb21e','#ff3d5a'],pads:['#ffd23f','#ff7a2e','#ff3d5a','#ffd23f'],accent:'#ffc93a',laser:['#ffb21e','#ff3d5a'],hot:'#ff9a3c',cool:[.30,.10,.30],pink:[.58,.05,.12],gold:[.98,.26,.03],
    haz:[{type:'fog',a:5,b:8},{type:'double',a:21,b:24},{type:'swap',a:33,b:35.7},{type:'fog',a:39,b:42}]},
  night:{foe:'번개 고양이',win:'번개 고양이 격파!',lose:'번개 고양이가 이겼어요',shape:'cat',kit:'guitar',back:3,tag:'밤을 가르는 새 기타 록',
    lanes:['#8f7bff','#ffe14a'],pads:['#6fd6ff','#b48cff','#ffe14a','#6fd6ff'],accent:'#ffe867',laser:['#8f7bff','#6fd6ff'],hot:'#c9b2ff',cool:[.10,.12,.46],pink:[.30,.08,.55],gold:[.55,.42,.85],
    haz:[{type:'fog',a:4,b:7},{type:'swap',a:21,b:23.7},{type:'fog',a:14,b:17},{type:'double',a:24,b:27},{type:'fog',a:38,b:41}]},
  turk:{foe:'고물 로봇',win:'고물 로봇 격파!',lose:'고물 로봇이 이겼어요',shape:'robot',kit:'pad',back:4,tag:'모차르트 터키행진곡을 오락실 소리로',
    lanes:['#2ff3e0','#ff4fd8'],pads:['#ff4a5a','#ffd23a','#3ae07a','#4aa8ff'],accent:'#7dfcff',laser:['#2ff3e0','#ff4fd8'],hot:'#ff8ae6',cool:[.03,.20,.46],pink:[.62,.06,.46],gold:[.98,.42,.12],
    haz:[{type:'fog',a:5,b:8},{type:'double',a:22,b:24.9},{type:'fog',a:15,b:18},{type:'swap',a:30,b:32.5},{type:'fog',a:35,b:38}]},
  storm:{foe:'폭풍 올빼미',win:'폭풍 올빼미 격파!',lose:'폭풍 올빼미가 이겼어요',shape:'owl',kit:'violin',back:5,tag:'바이올린이 폭풍 속을 달린다',
    lanes:['#1fd6c0','#ff7a3a'],pads:['#6ff0dc','#ffb06a','#ff7a3a','#6ff0dc'],accent:'#8af5e4',laser:['#1fd6c0','#e8fbff'],hot:'#9fe8ff',cool:[.03,.26,.30],pink:[.30,.12,.10],gold:[.40,.62,.70],
    haz:[{type:'fog',a:4,b:7},{type:'swap',a:9,b:11.6},{type:'fog',a:14,b:17},{type:'double',a:25,b:27.6},{type:'fog',a:31,b:34}]},
  sun:{foe:'문어 대장',win:'문어 대장 격파!',lose:'문어 대장이 이겼어요',shape:'octo',kit:'drum',back:6,tag:'신나는 브라스와 타악 삼바',
    lanes:['#ff9a2e','#28d07c'],pads:['#ffd23a','#ff4a4a','#28b8ff','#ffd23a'],accent:'#ffd04a',laser:['#ff9a2e','#28d07c'],hot:'#ffb25a',cool:[.46,.16,.10],pink:[.62,.08,.26],gold:[1.,.40,.05],
    haz:[{type:'fog',a:4,b:7},{type:'double',a:18.5,b:21.5},{type:'fog',a:12,b:15},{type:'swap',a:24,b:25.6},{type:'fog',a:29,b:32}]}};
// 빠르기가 변하는 곡에서 초를 마디로 바꾼다
export function barAt(song,t){const B=song.bars,n=B.length-1;let lo=0,hi=n;while(lo<hi){const m=lo+hi+1>>1;B[m]<=t+1e-9?lo=m:hi=m-1}const i=Math.min(lo,n-1);return i+(t-B[i])/(B[i+1]-B[i])}
