import{C as T_Color,W as T_WebGLRenderer,S as T_SRGBColorSpace,a as T_Scene,O as T_OrthographicCamera,P as T_PlaneGeometry,M as T_MeshBasicMaterial,A as T_AdditiveBlending,N as T_NormalBlending,b as T_Mesh,T as T_TextureLoader,c as T_MirroredRepeatWrapping,d as T_CanvasTexture,R as T_RepeatWrapping,e as T_ShaderMaterial,I as T_InstancedBufferAttribute,D as T_DynamicDrawUsage,f as T_InstancedMesh}from"./three-u8iBWL4z.js";
const __THREE={Color:T_Color,WebGLRenderer:T_WebGLRenderer,SRGBColorSpace:T_SRGBColorSpace,Scene:T_Scene,OrthographicCamera:T_OrthographicCamera,PlaneGeometry:T_PlaneGeometry,MeshBasicMaterial:T_MeshBasicMaterial,AdditiveBlending:T_AdditiveBlending,NormalBlending:T_NormalBlending,Mesh:T_Mesh,TextureLoader:T_TextureLoader,MirroredRepeatWrapping:T_MirroredRepeatWrapping,CanvasTexture:T_CanvasTexture,RepeatWrapping:T_RepeatWrapping,ShaderMaterial:T_ShaderMaterial,InstancedBufferAttribute:T_InstancedBufferAttribute,DynamicDrawUsage:T_DynamicDrawUsage,InstancedMesh:T_InstancedMesh};
const __m={"types":function(exports,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.enemyHeight = exports.ENEMIES = exports.heroDef = exports.HEROES = exports.SCORE_CAP = exports.GRAZE_R = exports.PLAYER_R = exports.GAUGE_MAX = exports.GAUGE_PER_STOCK = exports.rushLevel = exports.RUSH_STEPS = exports.RUSH_TEMPO = exports.STORY_TEMPO = exports.TEMPO = exports.HEIGHT = void 0;
exports.HEIGHT = 720;
exports.TEMPO = 1.06;
exports.STORY_TEMPO = .76, exports.RUSH_TEMPO = .14;
exports.RUSH_STEPS = [.3, .6, .9];
const rushLevel = (rush) => exports.RUSH_STEPS.filter(x => rush >= x).length;
exports.rushLevel = rushLevel;
exports.GAUGE_PER_STOCK = 100, exports.GAUGE_MAX = 300;
exports.PLAYER_R = 4, exports.GRAZE_R = 30;
exports.SCORE_CAP = 9999999;
exports.HEROES = [
    { id: 'rin', name: '린', epithet: '홍련의 무녀', english: '홍련 무녀', role: '광역 · 기동형', weapon: '홍련 부채', ultimate: '홍련만개', ultimateEn: '붉은 연꽃이 하늘을 덮는다',
        description: '흩날리는 꽃잎처럼, 피할 틈 없이.', ability: '넓게 퍼지는 부채탄 · 따라가는 꽃잎 · 전장을 뒤덮는 꽃잎 폭풍', color: '#ff7d72', glow: '#ffb3a6', asset: 'rin.webp', speed: 430,
        spriteH: 132, core: [.47, .27], muzzle: [.86, .13], aspect: 1 },
    { id: 'golem', name: '철귀', epithet: '깨어난 전쟁 병기', english: '철갑 장수', role: '관통 · 중장갑형', weapon: '천공 광선포', ultimate: '천공멸살포', ultimateEn: '하늘을 가르는 한 줄기 빛',
        description: '천 년의 침묵을 깨는 한 발.', ability: '적을 꿰뚫는 직선탄 · 유도 미사일 · 화면을 가르는 거대 광선', color: '#6fe3ee', glow: '#c4fbff', asset: 'golem.webp', speed: 370,
        spriteH: 138, core: [.45, .28], muzzle: [.94, .22], aspect: 1 },
    { id: 'ryu', name: '무진', epithet: '폭뢰의 권왕', english: '벼락 권사', role: '근접 · 폭발형', weapon: '폭뢰 권갑', ultimate: '패왕뇌격', ultimateEn: '적마다 벼락이 내리꽂힌다',
        description: '길이 없다면, 주먹으로 연다.', ability: '묵직한 파동탄 · 강력한 근접 연타 · 적마다 내리꽂는 낙뢰', color: '#f5bd62', glow: '#fff0b8', asset: 'ryu.webp', speed: 400,
        spriteH: 134, core: [.43, .27], muzzle: [.9, .2], aspect: 1 },
    { id: 'hanui', name: '하늬', epithet: '바람의 신궁', english: '바람 궁수', role: '관통 · 저격형', weapon: '각궁', ultimate: '천궁 화살비', ultimateEn: '하늘이 화살로 덮인다',
        description: '바람을 읽고, 한 발로 꿰뚫는다.', ability: '적을 꿰뚫는 화살 · 집중하면 한 줄로 모이는 화살 · 조준선의 한 적에 집중하는 차지', color: '#9ad86a', glow: '#e4ffc8', asset: 'hanui.webp', speed: 450,
        spriteH: 134, core: [.52, .34], muzzle: [.94, .29], aspect: .99 },
    { id: 'arang', name: '아랑', epithet: '원혼의 처녀', english: '처녀귀신', role: '유도 · 원혼형', weapon: '도깨비불', ultimate: '한의 곡성', ultimateEn: '원한의 울음이 탄막을 삼킨다',
        description: '억울함이 불꽃이 되어, 끝까지 쫓아간다.', ability: '적을 쫓아가는 도깨비불 · 머리카락 채찍 근접 · 흩어진 적을 나눠 쫓는 혼불 차지', color: '#9db4ff', glow: '#e8eeff', asset: 'arang.webp', speed: 420,
        spriteH: 144, core: [.56, .33], muzzle: [.9, .2], aspect: 1.04 }
];
const heroDef = (id) => exports.HEROES.find(h => h.id === id);
exports.heroDef = heroDef;
exports.ENEMIES = {
    drone: { hp: 48, score: 200, w: 118, asset: 'drone.webp', aspect: .75, hit: [[.3, .52, .1], [.5, .52, .13], [.69, .48, .1]] },
    wing: { hp: 75, score: 300, w: 142, asset: 'wing.webp', aspect: .667, hit: [[.42, .5, .11], [.58, .52, .09], [.24, .34, .08], [.74, .32, .08]] },
    turret: { hp: 260, score: 900, w: 196, asset: 'turret.webp', aspect: .75, hit: [[.6, .6, .21], [.36, .58, .12], [.2, .26, .07]] },
    brute: { hp: 600, score: 1800, w: 214, asset: 'brute.webp', aspect: .75, hit: [[.5, .56, .27], [.24, .62, .1], [.76, .62, .1]] },
    kite: { hp: 44, score: 220, w: 120, asset: 'kite.webp', aspect: .75, hit: [[.22, .58, .08], [.42, .5, .13], [.6, .3, .09]] },
    ember: { hp: 88, score: 350, w: 116, asset: 'ember.webp', aspect: 1, hit: [[.44, .52, .21]] },
    frost: { hp: 100, score: 380, w: 116, asset: 'frost.webp', aspect: 1, hit: [[.46, .5, .2], [.25, .5, .09]] },
    storm: { hp: 120, score: 420, w: 124, asset: 'storm.webp', aspect: 1, hit: [[.49, .51, .24]] },
    boss1: { hp: 3800, score: 30000, w: 560, asset: 'boss.webp', aspect: .667, hit: [[0.5, 0.083, 0.083], [0.389, 0.25, 0.083], [0.5, 0.25, 0.083], [0.611, 0.25, 0.083], [0.722, 0.25, 0.083], [0.833, 0.25, 0.083], [0.056, 0.417, 0.083], [0.167, 0.417, 0.083], [0.278, 0.417, 0.083], [0.389, 0.417, 0.083], [0.5, 0.417, 0.083], [0.611, 0.417, 0.083], [0.722, 0.417, 0.083], [0.278, 0.583, 0.083], [0.389, 0.583, 0.083], [0.5, 0.583, 0.083], [0.611, 0.583, 0.083], [0.722, 0.583, 0.083], [0.833, 0.583, 0.083], [0.278, 0.75, 0.083], [0.389, 0.75, 0.083], [0.5, 0.75, 0.083], [0.611, 0.75, 0.083], [0.722, 0.75, 0.083]] },
    boss2: { hp: 4600, score: 40000, w: 560, asset: 'boss2.webp', aspect: .667, hit: [[0.389, 0.25, 0.083], [0.5, 0.25, 0.083], [0.722, 0.25, 0.083], [0.167, 0.417, 0.083], [0.278, 0.417, 0.083], [0.389, 0.417, 0.083], [0.5, 0.417, 0.083], [0.611, 0.417, 0.083], [0.722, 0.417, 0.083], [0.833, 0.417, 0.083], [0.167, 0.583, 0.083], [0.278, 0.583, 0.083], [0.389, 0.583, 0.083], [0.5, 0.583, 0.083], [0.611, 0.583, 0.083], [0.722, 0.583, 0.083], [0.833, 0.583, 0.083], [0.278, 0.75, 0.083], [0.389, 0.75, 0.083], [0.5, 0.75, 0.083], [0.611, 0.75, 0.083], [0.722, 0.75, 0.083], [0.833, 0.75, 0.083]] },
    boss3: { hp: 5200, score: 50000, w: 560, asset: 'boss3.webp', aspect: .667, hit: [[0.278, 0.25, 0.083], [0.389, 0.25, 0.083], [0.5, 0.25, 0.083], [0.611, 0.25, 0.083], [0.722, 0.25, 0.083], [0.167, 0.417, 0.083], [0.278, 0.417, 0.083], [0.389, 0.417, 0.083], [0.5, 0.417, 0.083], [0.611, 0.417, 0.083], [0.722, 0.417, 0.083], [0.167, 0.583, 0.083], [0.278, 0.583, 0.083], [0.389, 0.583, 0.083], [0.5, 0.583, 0.083], [0.611, 0.583, 0.083], [0.722, 0.583, 0.083], [0.833, 0.583, 0.083], [0.167, 0.75, 0.083], [0.278, 0.75, 0.083], [0.389, 0.75, 0.083], [0.5, 0.75, 0.083], [0.611, 0.75, 0.083], [0.722, 0.75, 0.083], [0.833, 0.75, 0.083], [0.389, 0.917, 0.083]] },
    boss4: { hp: 5800, score: 60000, w: 560, asset: 'boss4.webp', aspect: .667, hit: [[0.167, 0.25, 0.083], [0.278, 0.25, 0.083], [0.389, 0.25, 0.083], [0.5, 0.25, 0.083], [0.389, 0.417, 0.083], [0.5, 0.417, 0.083], [0.611, 0.417, 0.083], [0.722, 0.417, 0.083], [0.833, 0.417, 0.083], [0.278, 0.583, 0.083], [0.389, 0.583, 0.083], [0.611, 0.583, 0.083], [0.833, 0.583, 0.083], [0.278, 0.75, 0.083], [0.389, 0.75, 0.083], [0.5, 0.75, 0.083], [0.611, 0.75, 0.083], [0.833, 0.75, 0.083]] },
    boss5: { hp: 7000, score: 90000, w: 560, asset: 'boss5.webp', aspect: .667, hit: [[0.167, 0.25, 0.083], [0.278, 0.25, 0.083], [0.389, 0.25, 0.083], [0.5, 0.25, 0.083], [0.611, 0.25, 0.083], [0.722, 0.25, 0.083], [0.833, 0.25, 0.083], [0.167, 0.417, 0.083], [0.278, 0.417, 0.083], [0.389, 0.417, 0.083], [0.5, 0.417, 0.083], [0.611, 0.417, 0.083], [0.722, 0.417, 0.083], [0.833, 0.417, 0.083], [0.278, 0.583, 0.083], [0.389, 0.583, 0.083], [0.5, 0.583, 0.083], [0.611, 0.583, 0.083], [0.722, 0.583, 0.083], [0.833, 0.583, 0.083], [0.167, 0.75, 0.083], [0.278, 0.75, 0.083], [0.389, 0.75, 0.083], [0.5, 0.75, 0.083], [0.611, 0.75, 0.083], [0.722, 0.75, 0.083], [0.5, 0.917, 0.083], [0.611, 0.917, 0.083]] },
    boss6: { hp: 6000, score: 70000, w: 560, asset: 'boss6.webp', aspect: .667, hit: [[0.5, 0.25, 0.083], [0.611, 0.25, 0.083], [0.722, 0.25, 0.083], [0.833, 0.25, 0.083], [0.167, 0.417, 0.083], [0.278, 0.417, 0.083], [0.389, 0.417, 0.083], [0.5, 0.417, 0.083], [0.611, 0.417, 0.083], [0.722, 0.417, 0.083], [0.833, 0.417, 0.083], [0.167, 0.583, 0.083], [0.278, 0.583, 0.083], [0.389, 0.583, 0.083], [0.5, 0.583, 0.083], [0.611, 0.583, 0.083], [0.722, 0.583, 0.083], [0.833, 0.583, 0.083], [0.278, 0.75, 0.083], [0.389, 0.75, 0.083], [0.5, 0.75, 0.083], [0.611, 0.75, 0.083], [0.722, 0.75, 0.083], [0.833, 0.75, 0.083]] },
    boss7: { hp: 6000, score: 75000, w: 560, asset: 'boss7.webp', aspect: .667, hit: [[0.722, 0.083, 0.083], [0.833, 0.083, 0.083], [0.167, 0.25, 0.083], [0.278, 0.25, 0.083], [0.389, 0.25, 0.083], [0.5, 0.25, 0.083], [0.611, 0.25, 0.083], [0.722, 0.25, 0.083], [0.833, 0.25, 0.083], [0.167, 0.417, 0.083], [0.278, 0.417, 0.083], [0.389, 0.417, 0.083], [0.5, 0.417, 0.083], [0.611, 0.417, 0.083], [0.722, 0.417, 0.083], [0.833, 0.417, 0.083], [0.278, 0.583, 0.083], [0.389, 0.583, 0.083], [0.5, 0.583, 0.083], [0.611, 0.583, 0.083], [0.722, 0.583, 0.083], [0.5, 0.75, 0.083], [0.611, 0.75, 0.083], [0.722, 0.75, 0.083], [0.833, 0.75, 0.083]] },
    boss8: { hp: 6000, score: 80000, w: 560, asset: 'boss8.webp', aspect: .667, hit: [[0.389, 0.083, 0.083], [0.389, 0.25, 0.083], [0.5, 0.25, 0.083], [0.611, 0.25, 0.083], [0.722, 0.25, 0.083], [0.167, 0.417, 0.083], [0.278, 0.417, 0.083], [0.389, 0.417, 0.083], [0.5, 0.417, 0.083], [0.611, 0.417, 0.083], [0.722, 0.417, 0.083], [0.167, 0.583, 0.083], [0.278, 0.583, 0.083], [0.389, 0.583, 0.083], [0.5, 0.583, 0.083], [0.611, 0.583, 0.083], [0.722, 0.583, 0.083], [0.833, 0.583, 0.083], [0.278, 0.75, 0.083], [0.389, 0.75, 0.083], [0.5, 0.75, 0.083], [0.611, 0.75, 0.083], [0.722, 0.75, 0.083], [0.833, 0.75, 0.083], [0.389, 0.917, 0.083], [0.5, 0.917, 0.083]] }
};
const enemyHeight = (kind) => exports.ENEMIES[kind].w * exports.ENEMIES[kind].aspect;
exports.enemyHeight = enemyHeight;
},
"encounters":function(exports,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ENCOUNTER_LIMITS = exports.ENCOUNTER_BOSS_AT = exports.STAGE_TACTICS = void 0;
exports.lancers = lancers;
exports.authoredChapter = authoredChapter;
const types_1 = __r("types");
exports.STAGE_TACTICS = [
    { title: '멈추지 말고 뚫어라', hint: '붉은 예고선이 뜨면 옆으로 비켜요.', objective: '예고선 비키기 · 표식 적 격파' },
    { title: '포격 사이로 파고들어라', hint: '푸른 선이 꺼지는 순간 앞으로!', objective: '함포 예고선 사이 돌파' },
    { title: '가운데 길을 지켜라', hint: '광선은 바깥, 돌격대는 가운데예요.', objective: '광선 부적 격파 · 가운데 사수' },
    { title: '화로탑부터 꺼라', hint: '탑을 부수면 도는 광선이 사라져요.', objective: '화로탑 파괴' },
    { title: '별이 없는 길로', hint: '빈 세로 길이 계속 옆으로 움직여요.', objective: '움직이는 빈 길 따라가기' },
    { title: '눈문을 연달아 넘어라', hint: '다음 벽의 틈을 먼저 보세요.', objective: '눈벽의 틈 통과' },
    { title: '다시 노리는 탄을 떨쳐라', hint: '멈춘 탄은 다시 날아와요. 주인을 부수세요.', objective: '호위령 격파' },
    { title: '전부 한꺼번에', hint: '지금까지 넘은 길이 쉬지 않고 이어져요.', objective: '일곱 관문의 연속 돌파' },
];
exports.ENCOUNTER_BOSS_AT = [24, 24.5, 24.5, 25, 25, 25.5, 25.5, 30];
exports.ENCOUNTER_LIMITS = {
    laserWarning: .95,
    minimumGap: 170,
    starGap: 248,
    snowGap: 172,
    sourceLead: 1,
    lancerWarning: .72,
};
const RED = '#ff4767', ORANGE = '#ff9a3c', VIOLET = '#b779ff', BLUE = '#58b4ff', CYAN = '#3fe6d6', YELLOW = '#ffd84a', PINK = '#ff6fd8', WHITE = '#e8f4ff';
const NONE = { type: 'none', every: 10000 };
const quick = (speed = 330, color = RED, every = 1.5, delay = .75) => ({ type: 'aim', every, delay, speed, color, style: 'rice' });
function timeline(build) {
    const waves = [];
    build((t, run) => waves.push({ t, run }));
    return waves.sort((a, b) => a.t - b.t);
}
function start(c, index) { const tactic = exports.STAGE_TACTICS[index]; c.announce(tactic.title, tactic.hint); }
function sourceSalvos(c, e, count, period, fire, delay = exports.ENCOUNTER_LIMITS.sourceLead) {
    const first = c.time + delay;
    e.nextSalvoAt = first;
    for (let i = 0; i < count; i++)
        c.later(delay + i * period, () => {
            e.nextSalvoAt = i + 1 < count ? first + (i + 1) * period : undefined;
            if (e.hp <= 0 || e.x <= 120 || e.x >= c.W - 40 || e.y < 30 || e.y > c.H - 30)
                return;
            fire(e, c, i);
        });
}
function escortFlight(c, kind, side, fire = NONE) {
    const lane = side < 0 ? .25 : .76;
    for (let slot = 0; slot < 5; slot++) {
        const bend = Math.sin(slot * Math.PI / 4);
        c.later(slot * .24, () => {
            const startY = c.H * (lane + side * (.063 + .06 * bend));
            c.enemy(kind, c.W + 65, startY, {
                type: 'arc', speed: 0, sx: c.W + 65, sy: startY,
                cx: c.W * .54, cy: c.H * (lane - side * (.17 + .07 * bend)),
                ex: -110, ey: c.H * (lane + side * (.06 + .06 * bend)), duration: 3.1,
            }, { scale: slot === 0 ? 1 : .88, hp: types_1.ENEMIES[kind].hp * .6, fire: slot % 2 ? NONE : fire });
        });
    }
}
function source(c, x, y, o = {}) {
    return c.enemy(o.kind ?? 'turret', c.W + 120, y, { type: 'dive', speed: 7.5, stopX: x, stopY: y, hold: o.hold ?? 6, exit: 'back' }, { hp: o.hp ?? 260, fire: NONE, mid: true, scale: o.scale ?? 1, drop: o.drop ?? 'gauge' });
}
function aimed(c, e, n = 3, speed = 340, color = RED, spread = .2, o = {}) {
    const x = e.x - 60, y = e.y;
    if (x - c.player.x < 180 || Math.hypot(x - c.player.x, y - c.player.y) < 240)
        return;
    c.fan(x, y, c.aim(x, y), n, spread, speed, { style: 'rice', color, ...o });
}
function train(c, kind, count, y, o = {}) {
    for (let i = 0; i < count; i++)
        c.later(i * (o.gap ?? .2), () => c.enemy(kind, c.W + 80, y, { type: 'line', speed: o.speed ?? 470, sineAmp: o.sine ?? 0, sineFreq: 3 }, { hp: types_1.ENEMIES[kind].hp * .6, fire: o.fire ?? NONE }));
}
function arc(c, kind, count, top, depth = .58, fire = NONE) {
    const sy = top ? -65 : c.H + 65, cy = top ? c.H * depth : c.H * (1 - depth), ey = top ? c.H * .2 : c.H * .8;
    for (let i = 0; i < count; i++)
        c.later(i * .2, () => c.enemy(kind, c.W + 60, sy, { type: 'arc', speed: 0, sx: c.W + 60, sy, cx: c.W * .54, cy, ex: -140, ey, duration: 2.7 }, { fire, hp: types_1.ENEMIES[kind].hp * .6 }));
}
function lancers(c, kind, count, o = {}) {
    for (let i = 0; i < count; i++)
        c.later(i * (o.gap ?? .42), () => {
            const lane = o.lanes?.[i], y = lane === undefined ? Math.max(70, Math.min(c.H - 70, c.player.y)) : c.H * lane;
            c.laser(c.W + 40, y, Math.PI, { width: 34, warn: exports.ENCOUNTER_LIMITS.lancerWarning, life: 0, color: RED, length: c.W + 120 });
            c.later(exports.ENCOUNTER_LIMITS.lancerWarning - .16, () => c.enemy(kind, c.W + 150, y, { type: 'line', speed: o.speed ?? 1180 }, { hp: types_1.ENEMIES[kind].hp * .5, fire: NONE }));
        });
}
function cannonShip(c, y, o = {}) {
    const e = source(c, o.x ?? c.W * .77, y, { hp: 300, hold: 6.5, ...o });
    sourceSalvos(c, e, o.cycles ?? 3, 1.5, (ship, ctx) => {
        ctx.laser(ship.x - 65, ship.y, Math.PI, { owner: ship, width: 44, warn: exports.ENCOUNTER_LIMITS.laserWarning, life: .32, length: ctx.W + 100, color: CYAN });
    }, o.offset ?? 1);
    return e;
}
function convoy(c, offset = 0) {
    cannonShip(c, c.H * .25, { x: c.W * .8, hp: 320, cycles: 4 });
    c.later(.5, () => cannonShip(c, c.H * .75, { x: c.W * .7, hp: 320, cycles: 4, offset: 1.2 + offset }));
}
function bambooGates(c, cycles = 3, hold = 7) {
    for (const side of [-1, 1]) {
        const y = c.H * (side < 0 ? .15 : .85), e = source(c, c.W * .8, y, { kind: 'ember', hp: 280, hold, scale: 1.2 });
        sourceSalvos(c, e, cycles, 1.75, (gate, ctx, i) => {
            for (const bend of [.025, .085])
                ctx.laser(gate.x - 30, gate.y, Math.PI + side * bend, { owner: gate, width: 30, warn: 1, life: .5, length: ctx.W + 120, color: i % 2 ? PINK : CYAN });
        }, 1 + (side > 0 ? .25 : 0));
    }
}
function forgeTowers(c, cycles = 3, strong = false) {
    for (const side of [-1, 1]) {
        const e = source(c, c.W * .79, c.H * (side < 0 ? .15 : .85), { hp: strong ? 430 : 300, hold: 8, scale: 1.15, drop: side < 0 ? 'power' : 'gauge' });
        sourceSalvos(c, e, cycles, 1.9, (tower, ctx, i) => {
            const angle = Math.PI + side * (i % 2 ? .11 : .035);
            ctx.laser(tower.x - 55, tower.y, angle, { owner: tower, width: 48, warn: 1.05, life: .62, spin: side * (i % 2 ? -.09 : .09), length: ctx.W + 150, color: ORANGE });
            ctx.later(1.15, () => { if (tower.hp > 0)
                ctx.fan(tower.x - 60, tower.y, Math.PI + side * .17, 3, .08, 290, { style: 'orb', color: RED, owner: tower }); });
        }, 1 + (side > 0 ? .5 : 0));
    }
}
const STAR_ROUTE = [.24, .32, .42, .52, .62, .7, .62, .52, .42, .32];
function starfall(c, rows, startIndex = 0, period = .72) {
    for (let i = 0; i < rows; i++)
        c.later(i * period, () => {
            const centre = c.W * STAR_ROUTE[(i + startIndex) % STAR_ROUTE.length], half = exports.ENCOUNTER_LIMITS.starGap / 2;
            for (let x = 30; x < c.W - 15; x += 48)
                if (Math.abs(x - centre) > half)
                    c.bullet(x, -18, Math.PI / 2, 245, { style: i % 3 === 0 ? 'rice' : 'orb', color: i % 2 ? WHITE : YELLOW, r: 5 });
        });
}
function constellation(c) {
    const e = source(c, c.W * .83, c.H * .3, { kind: 'storm', hp: 460, hold: 8, scale: 1.25, drop: 'gauge' });
    sourceSalvos(c, e, 4, 1.15, (star, ctx, i) => {
        aimed(ctx, star, 3 + (i % 2) * 2, 340, YELLOW, .17, { owner: star });
    }, 1);
}
function snowWalls(c, rows, startIndex = 0, period = 1.12) {
    const route = [.27, .5, .73, .5];
    for (let i = 0; i < rows; i++)
        c.later(i * period, () => {
            const gap = c.H * route[(i + startIndex) % route.length];
            for (let y = 22; y < c.H; y += 29)
                if (Math.abs(y - gap) > exports.ENCOUNTER_LIMITS.snowGap / 2)
                    c.bullet(c.W + 18, y, Math.PI, 350, { style: 'needle', color: i % 2 ? CYAN : WHITE, r: 4 });
        });
}
function thaw(c, right = false) {
    const safe = c.W * (right ? .64 : .3);
    c.announce(right ? '오른쪽 빈 길로!' : '왼쪽 빈 길로!', '광선 기둥이 내려와요.');
    for (let x = c.W * .14; x < c.W * .95; x += c.W * .18)
        if (Math.abs(x - safe) > 125)
            c.laser(x, -20, Math.PI / 2, { width: 46, warn: 1.3, life: .45, length: c.H + 40, color: BLUE });
}
function ghostEscort(c, y, o = {}) {
    const ghost = source(c, c.W * .75, y, { kind: 'ember', hp: 300, hold: 7, scale: 1.22, ...o });
    sourceSalvos(c, ghost, o.cycles ?? 4, 1.45, (e, ctx, i) => {
        if (e.x - ctx.player.x < 200)
            return;
        const a = ctx.aim(e.x - 45, e.y);
        ctx.fan(e.x - 45, e.y, a, 5, .22, 290, { style: 'big', r: 9, color: i % 2 ? CYAN : VIOLET, accel: -420, wait: .85, reaim: 1, reaimSpeed: 360, owner: e });
    }, o.offset ?? 1);
    return ghost;
}
function pursuingGhosts(c, count, top) {
    for (let i = 0; i < count; i++)
        c.later(i * .38, () => c.enemy('ember', c.W + 70, c.H * (top ? .22 : .78), { type: 'chase', speed: 240 }, { hp: 36, fire: NONE }));
}
function commander(c, y, color, hp = 560, drop = 'gauge') {
    const e = source(c, c.W * .8, y, { kind: 'brute', hp, hold: 7, scale: 1.2, drop });
    sourceSalvos(c, e, 4, 1.35, (unit, ctx, i) => {
        aimed(ctx, unit, 5, 340, color, .17, { owner: unit });
        if (i % 2)
            ctx.laser(unit.x - 60, unit.y, Math.PI, { owner: unit, width: 38, warn: .95, life: .35, color, length: ctx.W + 80 });
    }, 1);
    return e;
}
function valley() {
    return timeline(at => {
        at(.3, c => start(c, 0));
        at(.5, c => train(c, 'drone', 5, c.H * .36));
        at(1.7, c => train(c, 'drone', 5, c.H * .64));
        at(3, c => arc(c, 'wing', 4, true, .55));
        at(4, c => arc(c, 'wing', 4, false, .55, quick(300)));
        at(5.6, c => lancers(c, 'drone', 3, { gap: .75 }));
        at(8.2, c => {
            const e = source(c, c.W * .74, c.H * .5, { kind: 'brute', hp: 300, hold: 6, drop: 'power' });
            sourceSalvos(c, e, 4, 1.35, (unit, ctx) => aimed(ctx, unit, 3, 300, RED, .2, { owner: unit }));
        });
        at(9.4, c => { escortFlight(c, 'drone', -1); escortFlight(c, 'drone', 1); });
        at(13, c => lancers(c, 'wing', 4, { gap: .5 }));
        at(15.4, c => {
            for (const side of [-1, 1]) {
                const e = source(c, c.W * .76, c.H * (side < 0 ? .25 : .75), { hp: 210, hold: 5 });
                sourceSalvos(c, e, 3, 1.2, (unit, ctx) => aimed(ctx, unit, 3, 320, ORANGE, .2, { owner: unit }), 1 + (side > 0 ? .5 : 0));
            }
        });
        at(18.6, c => train(c, 'drone', 7, c.H * .5, { sine: 120, speed: 520 }));
        at(20.4, c => { arc(c, 'wing', 4, true, .7); arc(c, 'wing', 4, false, .7); });
    });
}
function clouds() {
    return timeline(at => {
        at(.3, c => start(c, 1));
        at(.5, c => cannonShip(c, c.H * .3, { cycles: 3, hold: 5 }));
        at(1.2, c => train(c, 'kite', 6, c.H * .7, { fire: quick(320, PINK, 1.6, .9) }));
        at(4.6, c => cannonShip(c, c.H * .7, { cycles: 3, hold: 5, x: c.W * .72 }));
        at(5.2, c => arc(c, 'kite', 5, true, .5, quick(320, PINK)));
        at(8.4, c => lancers(c, 'kite', 4, { gap: .42 }));
        at(10.6, c => convoy(c));
        at(12.5, c => train(c, 'kite', 6, c.H * .5, { sine: 60, fire: quick(330, PINK, 1.6, .9) }));
        at(16, c => lancers(c, 'kite', 3, { gap: .4 }));
        at(17.6, c => {
            cannonShip(c, c.H * .2, { cycles: 3, hold: 5, x: c.W * .82 });
            cannonShip(c, c.H * .8, { cycles: 3, hold: 5, x: c.W * .71, offset: 1.7 });
        });
        at(19.4, c => { escortFlight(c, 'kite', -1, quick(320, PINK)); escortFlight(c, 'kite', 1); });
    });
}
function bamboo() {
    return timeline(at => {
        at(.3, c => start(c, 2));
        at(.5, c => bambooGates(c, 3, 6));
        at(2, c => train(c, 'kite', 5, c.H * .5, { sine: 30 }));
        at(4.2, c => lancers(c, 'wing', 3, { gap: .6, lanes: [.42, .58, .5] }));
        at(7, c => { arc(c, 'wing', 5, true, .5, quick(330, CYAN)); });
        at(8.4, c => { arc(c, 'wing', 5, false, .5, quick(330, CYAN)); });
        at(10.8, c => bambooGates(c, 4, 8));
        at(12.4, c => train(c, 'ember', 5, c.H * .5, { speed: 420, sine: 45, fire: quick(340, CYAN, 1.6, .8) }));
        at(14.6, c => lancers(c, 'wing', 4, { gap: .5, lanes: [.6, .4, .6, .4] }));
        at(18.4, c => { escortFlight(c, 'wing', -1); escortFlight(c, 'wing', 1, quick(330, PINK)); });
        at(20, c => commander(c, c.H * .5, CYAN, 420));
    });
}
function forge() {
    return timeline(at => {
        at(.3, c => start(c, 3));
        at(.5, c => forgeTowers(c, 3));
        at(2.4, c => train(c, 'ember', 5, c.H * .5, { speed: 420, sine: 30 }));
        at(5.2, c => lancers(c, 'ember', 3, { gap: .45 }));
        at(7.6, c => { arc(c, 'drone', 6, true, .62, quick(340, ORANGE)); });
        at(8.8, c => { arc(c, 'drone', 6, false, .62, quick(340, ORANGE)); });
        at(11, c => forgeTowers(c, 3, true));
        at(12.8, c => lancers(c, 'ember', 4, { gap: .42 }));
        at(16.4, c => train(c, 'ember', 7, c.H * .45, { speed: 480, sine: 110, fire: quick(350, ORANGE, 1.6, .8) }));
        at(18.6, c => commander(c, c.H * .5, ORANGE, 520, 'life'));
        at(20, c => { escortFlight(c, 'ember', -1); escortFlight(c, 'ember', 1); });
    });
}
function night() {
    return timeline(at => {
        at(.3, c => start(c, 4));
        at(.5, c => starfall(c, 7));
        at(2.4, c => train(c, 'kite', 5, c.H * .68, { speed: 420, sine: 25 }));
        at(6.6, c => lancers(c, 'storm', 3, { gap: .5 }));
        at(8.6, c => constellation(c));
        at(9.6, c => arc(c, 'wing', 5, true, .65));
        at(13, c => starfall(c, 5, 4));
        at(17, c => train(c, 'storm', 5, c.H * .6, { speed: 430, sine: 80 }));
        at(18.4, c => lancers(c, 'kite', 5, { gap: .34 }));
        at(20.2, c => { escortFlight(c, 'kite', -1, quick(340, YELLOW)); escortFlight(c, 'kite', 1, quick(340, YELLOW)); });
        at(21.4, c => starfall(c, 3, 1));
    });
}
function snow() {
    return timeline(at => {
        at(.3, c => start(c, 5));
        at(.5, c => snowWalls(c, 4));
        at(2, c => train(c, 'frost', 4, c.H * .5, { speed: 420, fire: quick(330, CYAN, 1.8, 1) }));
        at(5.6, c => thaw(c, false));
        at(7.4, c => { arc(c, 'frost', 5, true, .58, quick(340, CYAN)); });
        at(9, c => lancers(c, 'frost', 4, { gap: .42 }));
        at(11.4, c => snowWalls(c, 5, 2));
        at(13, c => commander(c, c.H * .5, CYAN, 480, 'power'));
        at(18, c => thaw(c, true));
        at(19.6, c => { escortFlight(c, 'frost', -1); escortFlight(c, 'frost', 1, quick(340, WHITE)); });
        at(21, c => lancers(c, 'frost', 4, { gap: .38 }));
    });
}
function underworld() {
    return timeline(at => {
        at(.3, c => start(c, 6));
        at(.5, c => ghostEscort(c, c.H * .33, { cycles: 3, hold: 5 }));
        at(2, c => pursuingGhosts(c, 4, false));
        at(5, c => lancers(c, 'ember', 3, { gap: .4 }));
        at(6.8, c => ghostEscort(c, c.H * .7, { cycles: 4, hold: 6 }));
        at(8.4, c => pursuingGhosts(c, 4, true));
        at(10.8, c => train(c, 'storm', 5, c.H * .4, { speed: 420, sine: 90, fire: quick(350, VIOLET, 1.6) }));
        at(13.2, c => {
            ghostEscort(c, c.H * .24, { cycles: 4, hold: 7, hp: 340 });
            c.later(.7, () => ghostEscort(c, c.H * .76, { cycles: 4, hold: 7, hp: 340 }));
        });
        at(17, c => lancers(c, 'ember', 5, { gap: .36 }));
        at(19, c => pursuingGhosts(c, 6, true));
        at(20.6, c => commander(c, c.H * .5, VIOLET, 520));
    });
}
function palace() {
    return timeline(at => {
        at(.3, c => start(c, 7));
        at(.5, c => { cannonShip(c, c.H * .28, { cycles: 3, hold: 5 }); cannonShip(c, c.H * .72, { cycles: 3, hold: 5, x: c.W * .7, offset: 1.7 }); });
        at(2.6, c => train(c, 'storm', 5, c.H * .5, { speed: 430, fire: quick(360, YELLOW, 1.5, .8) }));
        at(5.4, c => starfall(c, 6, 1));
        at(7, c => lancers(c, 'wing', 4, { gap: .4 }));
        at(10, c => bambooGates(c, 3, 6));
        at(11.6, c => lancers(c, 'wing', 4, { gap: .45, lanes: [.42, .58, .42, .58] }));
        at(15.4, c => snowWalls(c, 4, 1));
        at(20.6, c => { commander(c, c.H * .5, YELLOW, 620, 'power'); });
        at(22, c => pursuingGhosts(c, 5, false));
        at(24.4, c => lancers(c, 'storm', 6, { gap: .3 }));
        at(26.4, c => { escortFlight(c, 'wing', -1, quick(350, VIOLET)); escortFlight(c, 'wing', 1, quick(350, VIOLET)); });
    });
}
const SWARM = [['drone', 'wing'], ['kite', 'drone'], ['kite', 'wing'], ['drone', 'ember'], ['kite', 'storm'], ['frost', 'drone'], ['ember', 'storm'], ['storm', 'wing']];
const NARROW = [[[4.5, 8.4]], [], [], [], [[0, 5.4], [13, 17]], [[0, 6], [11, 17.6]], [], [[5, 9.6], [15, 20.2]]];
function swarm(c, index, k) {
    const kind = SWARM[index][k % 2], lane = [.3, .72, .5, .2, .82, .4, .62][(k * 3 + index) % 7], n = 5 + (index > 3 ? 1 : 0);
    if (k % 3 === 2) {
        for (let i = 0; i < n; i++)
            c.later(i * .13, () => c.enemy(kind, c.W + 80, c.H * lane, { type: 'line', speed: 560, sineAmp: 95, sineFreq: 3.4 }, { hp: types_1.ENEMIES[kind].hp * .34, fire: NONE, scale: .86 }));
    }
    else {
        for (let i = 0; i < n; i++) {
            const row = Math.ceil(i / 2) * (i % 2 ? -1 : 1);
            c.later(Math.abs(row) * .1, () => c.enemy(kind, c.W + 80, Math.max(60, Math.min(c.H - 60, c.H * lane + row * 62)), { type: 'line', speed: 590 }, { hp: types_1.ENEMIES[kind].hp * .34, fire: NONE, scale: .86 }));
        }
    }
}
function authoredChapter(index) {
    const builders = [valley, clouds, bamboo, forge, night, snow, underworld, palace];
    if (!Number.isInteger(index) || index < 0 || index >= builders.length)
        throw new RangeError('Unknown authored chapter.');
    const waves = builders[index](), end = exports.ENCOUNTER_BOSS_AT[index] - 2.4;
    for (let k = 0, t = 2.6 + index * .1; t < end; k++, t += index === 0 ? 2.5 : 2.05)
        if (!NARROW[index].some(([a, b]) => t > a && t < b))
            waves.push({ t, run: c => swarm(c, index, k) });
    return waves.sort((a, b) => a.t - b.t);
}
},
"stages":function(exports,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.STAGES = exports.bossSeconds = exports.bossTempo = exports.STAGE_TACTICS = void 0;
const types_1 = __r("types");
const encounters_1 = __r("encounters");
var encounters_2 = __r("encounters");
Object.defineProperty(exports, "STAGE_TACTICS", { enumerable: true, get: function () { return encounters_2.STAGE_TACTICS; } });
exports.bossTempo = {
    volley: { warning: .4, recovery: .3, drawback: 24, lift: 0, cue: '포구 정렬' },
    rain: { warning: .45, recovery: .3, drawback: 8, lift: -48, cue: '상공 전개' },
    orbit: { warning: .42, recovery: .32, drawback: 16, lift: 18, cue: '탄환 응축' },
    rush: { warning: .5, recovery: .45, drawback: 56, lift: 0, cue: '돌진 준비' },
    beam: { warning: .45, recovery: .4, drawback: 32, lift: 0, cue: '광선 충전' },
    summon: { warning: .5, recovery: .32, drawback: 42, lift: -22, cue: '대형 전개' },
    aurora: { warning: 0, recovery: .35, drawback: 0, lift: 0, cue: '광선 충전' }
};
const RED = '#ff4767', ORANGE = '#ff9a3c', VIOLET = '#b779ff', BLUE = '#58b4ff', CYAN = '#3fe6d6', YELLOW = '#ffd84a', PINK = '#ff6fd8', WHITE = '#e8f4ff';
const TAU = Math.PI * 2;
function stream(c, kind, n, y, o = {}) {
    for (let i = 0; i < n; i++)
        c.later(i * (o.gap ?? .28), () => c.enemy(kind, c.W + 70, y, { type: 'line', speed: o.speed ?? 420, sineAmp: o.sine ?? 0, sineFreq: 3 }, { fire: o.fire, tint: o.tint, hp: o.hp }));
}
function swoop(c, kind, n, top, o = {}) {
    const H = c.H, W = c.W, depth = o.depth ?? .95;
    const sy = top ? -70 : H + 70, cy = top ? H * depth : H * (1 - depth), ey = top ? H * .22 : H * .78;
    for (let i = 0; i < n; i++)
        c.later(i * (o.gap ?? .2), () => c.enemy(kind, W * .95, sy, { type: 'arc', speed: 0, sx: W * .95, sy, cx: W * .22, cy, ex: -180, ey, duration: o.dur ?? 2.8 }, { fire: o.fire, tint: o.tint }));
}
function dive(c, kind, x, y, o = {}) {
    return c.enemy(kind, c.W + 120, y, { type: 'dive', speed: o.speed ?? 6, stopX: x, stopY: y, hold: o.hold ?? 2.2, exit: o.exit ?? 'back' }, { fire: o.fire, tint: o.tint, hp: o.hp, drop: o.drop, mid: o.mid, scale: o.scale });
}
function darts(c, kind, n, o = {}) {
    for (let i = 0; i < n; i++)
        c.later(i * (o.gap ?? .35), () => c.enemy(kind, c.W + 60, 90 + c.rand() * (c.H - 180), { type: 'chase', speed: 300 }, { tint: o.tint, hp: types_1.ENEMIES[kind].hp * .35 }));
}
function ground(c, kind, n, o = {}) {
    for (let i = 0; i < n; i++)
        c.later(i * (o.gap ?? 1.1), () => c.enemy(kind, c.W + 110, c.H - 92, { type: 'ground', speed: 170 }, { fire: o.fire ?? { type: 'fan', n: 3, spread: .22, speed: 300, every: 1.5, delay: .8, style: 'rice', color: ORANGE }, tint: o.tint }));
}
const aim1 = (color, speed = 330, every = 1.6, delay = .7) => ({ type: 'stream', count: 2, speed, every, delay, color, style: 'orb' });
const fan3 = (color, speed = 300, every = 1.8, delay = .6) => ({ type: 'fan', n: 3, spread: .2, speed, every, delay, color, style: 'rice' });
const ringP = (color, n = 12, speed = 210, every = 2.2, delay = .9) => ({ type: 'ring', n, speed, every, delay, color, style: 'orb' });
const streamP = (color, count = 5, speed = 420, every = 2.4, delay = .8) => ({ type: 'stream', count, speed, every, delay, color, style: 'needle' });
function timeline(build) { const list = []; build((t, run) => list.push({ t, run })); return list.sort((a, b) => a.t - b.t); }
const hover = (b, c, t, amp = 170, speed = .75, x) => { b.tx = x ?? c.W - 260; b.ty = c.H / 2 + Math.sin(t * speed) * amp * c.H / 900; };
const ATTACK_PACE = .6, ATTACK_MIN = 4.2;
const bossSeconds = (def) => def.phases.reduce((t, p) => t + p.attacks.reduce((u, a) => u + a.dur, 0), 0);
exports.bossSeconds = bossSeconds;
function boss(def) {
    const all = def.phases.flatMap(p => p.attacks);
    all[all.length - 1].name = `마지막 수 · ${all[all.length - 1].name}`;
    for (const a of all)
        a.dur = a.whole ? a.dur : Math.max(ATTACK_MIN, Math.round(a.dur * ATTACK_PACE * 10) / 10);
    def.phases.forEach((p, i) => { p.until = i === def.phases.length - 1 ? 0 : 1 - (i + 1) / def.phases.length; });
    return def;
}
function charge(b, c, t, color) {
    const cycle = 2.6, lead = 1.15, k = t % cycle, last = b.vx || Infinity;
    b.vx = t + 1e-6;
    const fresh = t < last - 1e-3 && t < .5 || Math.floor(t / cycle) !== Math.floor(last / cycle);
    if (fresh) {
        const y = c.player.y;
        b.ty = Math.max(0, Math.min(c.H, y > c.H / 2 ? y + 88 : y - 32));
        b.spin = b.ty;
        c.laser(c.W + 30, b.ty - 30, Math.PI, { width: 30, warn: lead + .76, life: 0, color, length: c.W + 90, band: [b.ty - 198, b.ty + 142] });
    }
    b.tx = c.W - 270;
    if (k > lead && k < lead + .68)
        b.x = c.W - 270 - (c.W * .56) * Math.sin((k - lead) / .68 * Math.PI);
    if (k > lead && k < lead + .68)
        b.y = b.spin;
    return { k, at: m => !fresh && k >= m && (last % cycle) < m };
}
const BOSS1 = boss({ kind: 'boss1', name: '도깨비 장군', title: '붉은 달 계곡의 수호신', mark: '첫째 수호신', phases: [
        { until: 0, attacks: [
                { name: '홍련 부채', tempo: 'volley', dur: 7, run: (b, c, t, ev) => { hover(b, c, t, 190, .9); if (ev(1.05, .4))
                        c.fan(b.x - 120, b.y, c.aim(b.x - 120, b.y), 5, .2, 290, { style: 'rice', color: RED }); if (ev(1.05, .92))
                        c.fan(b.x - 120, b.y, c.aim(b.x - 120, b.y), 4, .22, 245, { style: 'orb', color: ORANGE }); } },
                { name: '방울 꽃비', tempo: 'rain', dur: 7, run: (b, c, t, ev) => { hover(b, c, t, 150, .6); const k = ev(.13); for (let i = 0; i < k; i++)
                        c.bullet(120 + c.rand() * (c.W - 480), -12, Math.PI / 2 + (c.rand() - .5) * .5, 60, { accel: 70, maxSpeed: 180, color: PINK, r: 6 }); if (ev(1.5, .5))
                        c.fan(b.x - 120, b.y, c.aim(b.x - 120, b.y), 3, .24, 240, { style: 'rice', color: RED }); } },
                { name: '종소리 고리', tempo: 'orbit', dur: 7, run: (b, c, t, ev) => { hover(b, c, t, 60, .5); if (ev(1.3, .3)) {
                        const o = t * .7;
                        c.ring(b.x - 60, b.y + 90, 20, 200, { offset: o, color: YELLOW, r: 6 });
                        c.later(.2, () => c.ring(b.x - 60, b.y + 90, 20, 245, { offset: o + TAU / 40, color: ORANGE, r: 6 }));
                    } } }
            ] },
        { until: 0, attacks: [
                { name: '염주 나선', tempo: 'orbit', dur: 8, run: (b, c, t, ev) => { hover(b, c, t, 90, .6); const k = ev(.095); for (let i = 0; i < k; i++)
                        for (let a = 0; a < 2; a++)
                            c.bullet(b.x - 40, b.y, t * 2.1 + a * Math.PI, 210, { color: VIOLET, r: 6 }); if (ev(1.7, .5))
                        c.fan(b.x - 80, b.y, c.aim(b.x - 80, b.y), 3, .34, 180, { style: 'big', r: 12, color: RED }); } },
                { name: '겹 고리', tempo: 'orbit', dur: 7, run: (b, c, t, ev) => { hover(b, c, t, 100, .5); if (ev(1.55, .3)) {
                        const o = c.rand() * TAU;
                        c.ring(b.x - 60, b.y, 32, 150, { offset: o, color: YELLOW, r: 6 });
                        c.later(.4, () => c.ring(b.x - 60, b.y, 32, 150, { offset: o + TAU / 64, color: ORANGE, r: 6 }));
                    } } },
                { name: '방망이 돌진', hint: '붉은 띠 밖으로 위아래 이동', cue: '돌진 준비', tempo: 'rush', dur: 6.5, whole: true, run: (b, c, t, ev) => { const go = charge(b, c, t, RED); if (go.at(1.85))
                        c.ring(b.x - 40, b.y, 16, 250, { offset: t, color: ORANGE, r: 6 }); } },
                { name: '붉은 비', tempo: 'rain', dur: 7, run: (b, c, t, ev) => { hover(b, c, t, 200, .7); const k = ev(.11); for (let i = 0; i < k; i++)
                        c.bullet(c.rand() * c.W * .85, -14, Math.PI / 2 + (c.rand() - .5) * .25, 170 + c.rand() * 110, { style: 'rice', color: ORANGE, r: 5 }); if (ev(1.25, .4))
                        c.fan(b.x - 120, b.y, c.aim(b.x - 120, b.y), 5, .14, 340, { style: 'rice', color: RED }); } }
            ] },
        { until: 0, attacks: [
                { name: '도깨비불 광선', tempo: 'beam', dur: 8, run: (b, c, t, ev) => { hover(b, c, t, 120, .45); if (ev(2.5, .2)) {
                        const a = c.aim(b.x - 60, b.y);
                        for (const d of [-.3, .3])
                            c.laser(b.x - 60, b.y, a + d, { width: 46, warn: 1, life: .9, spin: -d * .12, color: RED, owner: b });
                    } if (ev(1.5, 1))
                        c.ring(b.x - 60, b.y, 14, 200, { offset: t, color: PINK, r: 6 }); } },
                { name: '백팔번뇌', tempo: 'orbit', dur: 9, run: (b, c, t, ev) => { b.tx = c.W - 290; b.ty = c.H / 2; const k = ev(.24); for (let i = 0; i < k; i++) {
                        const flip = Math.floor(t / .24) % 2 ? 1 : -1;
                        c.ring(b.x - 40, b.y, 11, 165, { offset: t * 1.6 * flip, color: flip > 0 ? RED : YELLOW, accel: 90, maxSpeed: 300, r: 6 });
                    } } }
            ] }
    ] });
const BOSS2 = boss({ kind: 'boss2', name: '철갑 거북선', title: '구름바다의 기함', mark: '둘째 수호신', phases: [
        { until: 0, attacks: [
                { name: '측면 일제사격', tempo: 'volley', dur: 7, run: (b, c, t, ev) => { hover(b, c, t, 150, .5); if (ev(1.5, .3))
                        for (let i = 0; i < 6; i++) {
                            const px = b.x - 170 + i * 62, py = b.y + 70;
                            c.later(i * .06, () => c.fan(px, py, Math.PI - .15 + i * .03, 3, .22, 330, { style: 'rice', color: ORANGE }));
                        } } },
                { name: '닻 사슬', tempo: 'volley', dur: 7, run: (b, c, t, ev) => { hover(b, c, t, 140, .6); if (ev(1.2, .3)) {
                        const x = b.x - 200, y = b.y + 40, a = c.aim(x, y);
                        for (let i = 0; i < 7; i++)
                            c.later(i * .07, () => c.bullet(x, y, a, 190 + i * 12, { color: BLUE, r: i === 0 ? 11 : 6, style: i === 0 ? 'big' : 'orb' }));
                    } if (ev(2.4, 1.2))
                        c.ring(b.x, b.y, 20, 150, { offset: t, color: CYAN, r: 5 }); } },
                { name: '프로펠러 돌풍', tempo: 'orbit', dur: 7, run: (b, c, t, ev) => { hover(b, c, t, 110, .8); const k = ev(.11); for (let i = 0; i < k; i++) {
                        c.ring(b.x + 170, b.y - 70, 5, 210, { offset: t * 3.1, color: CYAN, r: 5 });
                        c.ring(b.x + 170, b.y + 70, 5, 210, { offset: -t * 3.1, color: BLUE, r: 5 });
                    } } }
            ] },
        { until: 0, attacks: [
                { name: '연 띄우기', tempo: 'summon', dur: 8, run: (b, c, t, ev) => { hover(b, c, t, 170, .6); if (ev(2.4, .4))
                        for (let i = 0; i < 3; i++)
                            dive(c, 'kite', c.W * .45 + i * 120, 120 + c.rand() * (c.H - 240), { hold: 1.6, fire: aim1(PINK, 300, 1, .5), exit: i % 2 ? 'up' : 'down', speed: 8 }); if (ev(1.6, 1))
                        for (let i = 0; i < 7; i++)
                            c.later(i * .07, () => c.bullet(b.x - 200, b.y, c.aim(b.x - 200, b.y), 500, { style: 'needle', color: WHITE, r: 4 })); } },
                { name: '바람개비', tempo: 'orbit', dur: 8, run: (b, c, t, ev) => { hover(b, c, t, 90, .5); if (ev(.42)) {
                        const f = Math.floor(t / .42) % 2 ? 1 : -1;
                        c.ring(b.x - 100, b.y, 12, 165, { offset: t * .9, turn: .42 * f, color: f > 0 ? CYAN : WHITE, r: 6 });
                    } } },
                { name: '정지 폭뢰', tempo: 'orbit', dur: 8, run: (b, c, t, ev) => { hover(b, c, t, 120, .5); if (ev(1.4, .3))
                        c.ring(b.x - 140, b.y, 14, 260, { offset: t, style: 'big', r: 12, color: VIOLET, accel: -260, wait: .95, reaim: 1, reaimSpeed: 280 }); } }
            ] },
        { until: 0, attacks: [
                { name: '주포 「뇌운」', tempo: 'beam', dur: 9, run: (b, c, t, ev) => { hover(b, c, t, 120, .42); if (ev(2.6, .2))
                        c.laser(b.x - 230, b.y + 10, Math.PI, { width: 92, warn: 1, life: .8, color: CYAN, owner: b, length: 2600 }); if (ev(1.3, .9))
                        c.fan(b.x - 120, b.y + 80, c.aim(b.x - 120, b.y + 80), 5, .2, 300, { style: 'rice', color: ORANGE }); } },
                { name: '함포 그물', tempo: 'volley', dur: 8, run: (b, c, t, ev) => { hover(b, c, t, 160, .45); if (ev(1.25, .2))
                        for (const s of [-1, 1])
                            c.fan(b.x - 160, b.y + s * 90, Math.PI - s * .32, 9, .11, 190, { style: 'rice', color: s > 0 ? ORANGE : BLUE }); if (ev(2.5, 1))
                        c.bullet(b.x - 200, b.y, c.aim(b.x - 200, b.y), 330, { style: 'big', r: 13, color: VIOLET }); } },
                { name: '폭풍 함대', hint: '옆에서 오는 탄벽의 빈 통로를 따라 이동', cue: '탄벽 전개', tempo: 'summon', dur: 9, run: (b, c, t, ev) => { hover(b, c, t, 60, .4, c.W - 230); if (ev(.62)) {
                        const gap = c.H / 2 + Math.sin(t * .9) * c.H * .29;
                        for (let y = 26; y < c.H; y += 36)
                            if (Math.abs(y - gap) > 90)
                                c.bullet(c.W + 20, y, Math.PI, 240, { style: 'rice', color: BLUE, r: 5 });
                    } if (ev(.55, .25))
                        c.bullet(b.x - 200, b.y, c.aim(b.x - 200, b.y), 420, { style: 'needle', color: WHITE, r: 4 }); } }
            ] }
    ] });
const BOSS3 = boss({ kind: 'boss3', name: '불가사리', title: '쇠를 먹는 괴수', mark: '넷째 수호신', phases: [
        { until: 0, attacks: [
                { name: '화로 분출', tempo: 'rain', dur: 7, run: (b, c, t, ev) => { hover(b, c, t, 130, .6); const k = ev(.16); for (let i = 0; i < k; i++)
                        c.bullet(b.x - 40, b.y - 90, -Math.PI / 2 - .35 - c.rand() * 1.1, 300 + c.rand() * 150, { gravity: 360, style: 'orb', color: ORANGE, r: 7 }); if (ev(1.4, .5))
                        c.fan(b.x - 100, b.y, c.aim(b.x - 100, b.y), 5, .16, 320, { style: 'rice', color: RED }); } },
                { name: '불티 그물', tempo: 'volley', dur: 7, run: (b, c, t, ev) => { hover(b, c, t, 150, .6); const k = ev(.16); for (let i = 0; i < k; i++) {
                        const up = c.rand() < .5;
                        c.bullet(c.W + 10, c.rand() * c.H, Math.PI + (up ? -.38 : .38), 170, { style: 'rice', color: up ? ORANGE : RED, r: 5 });
                    } if (ev(1.6, .6)) {
                        const a = c.aim(b.x - 100, b.y);
                        for (const d of [-.3, 0, .3])
                            c.bullet(b.x - 100, b.y, a + d, 240, { style: 'orb', color: YELLOW, r: 7 });
                    } } },
                { name: '쇠바늘 사격', tempo: 'volley', dur: 7, run: (b, c, t, ev) => { hover(b, c, t, 180, .8); if (ev(.9, .2))
                        c.fan(b.x - 100, b.y, c.aim(b.x - 100, b.y), 5, .2, 330, { style: 'rice', color: YELLOW }); if (ev(1.8, .6))
                        c.ring(b.x - 60, b.y, 22, 170, { offset: t, color: ORANGE, r: 6 }); } }
            ] },
        { until: 0, attacks: [
                { name: '용광로 고리', tempo: 'orbit', dur: 8, run: (b, c, t, ev) => { hover(b, c, t, 140, .5); if (ev(1.6, .3))
                        c.ring(b.x - 80, b.y, 9, 230, { offset: t * .8, style: 'big', r: 14, color: RED, accel: -180, wait: .9, split: 8, splitSpeed: 200 }); } },
                { name: '쇠 발톱', hint: '휘어 오는 탄줄기 사이로 이동', cue: '발톱탄 응축', tempo: 'rush', dur: 8, run: (b, c, t, ev) => { hover(b, c, t, 130, .55); const k = ev(.2); for (let i = 0; i < k; i++)
                        for (const s of [-1, 1])
                            c.bullet(b.x - 80, b.y + s * 60, Math.PI + s * 1.1, 190, { turn: -s * .95, accel: 30, maxSpeed: 300, color: s > 0 ? RED : ORANGE, r: 6 }); if (ev(2, .7))
                        c.fan(b.x - 100, b.y, c.aim(b.x - 100, b.y), 5, .13, 260, { style: 'needle', color: WHITE, r: 4 }); } },
                { name: '쇳물 비', tempo: 'rain', dur: 7, run: (b, c, t, ev) => { hover(b, c, t, 200, .65); const k = ev(.09); for (let i = 0; i < k; i++)
                        c.bullet(c.rand() * c.W * .9, -14, Math.PI / 2 + (c.rand() - .5) * .3, 170 + c.rand() * 110, { style: 'orb', color: ORANGE, r: 6, accel: 40, maxSpeed: 310 }); if (ev(1.1, .5))
                        c.fan(b.x - 100, b.y, c.aim(b.x - 100, b.y), 3, .18, 360, { style: 'needle', color: WHITE, r: 4 }); } }
            ] },
        { until: 0, attacks: [
                { name: '십자 그물', tempo: 'volley', dur: 9, run: (b, c, t, ev) => { hover(b, c, t, 90, .5); if (ev(2.8, .2)) {
                        const px = c.player.x, py = c.player.y;
                        for (const dx of [-180, 0, 180])
                            c.laser(px + dx, -20, Math.PI / 2, { width: 40, warn: 1.05, life: .8, length: 1000, color: ORANGE });
                        c.later(1.4, () => { for (const dy of [-140, 0, 140])
                            c.laser(-20, py + dy, 0, { width: 40, warn: 1.05, life: .8, length: 2600, color: RED }); });
                    } if (ev(.12))
                        c.bullet(b.x - 60, b.y, t * 2.6, 200, { color: YELLOW, r: 5 }); } },
                { name: '쇳물 장막', tempo: 'volley', dur: 8, run: (b, c, t, ev) => { hover(b, c, t, 70, .4); if (ev(.5)) {
                        const gap = c.H / 2 + Math.sin(t * .8) * c.H * .32;
                        for (let y = 24; y < c.H; y += 34)
                            if (Math.abs(y - gap) > 80)
                                c.bullet(c.W + 16, y, Math.PI, 200, { style: 'orb', color: ORANGE, r: 6 });
                    } if (ev(1.4, .7))
                        c.bullet(b.x - 100, b.y, c.aim(b.x - 100, b.y), 300, { style: 'big', r: 12, color: RED }); } },
                { name: '업화', tempo: 'volley', dur: 10, run: (b, c, t, ev) => { b.tx = c.W - 290; b.ty = c.H / 2 + Math.sin(t * .5) * 72; const k = ev(.06); for (let i = 0; i < k; i++)
                        for (let a = 0; a < 3; a++) {
                            c.bullet(b.x - 50, b.y, t * 2.1 + a * TAU / 3, 240, { color: RED, r: 6 });
                        } if (ev(.3))
                        for (let a = 0; a < 2; a++)
                            c.bullet(b.x - 50, b.y, -t * 1.1 + a * Math.PI, 170, { style: 'big', r: 12, color: ORANGE }); } }
            ] }
    ] });
const BOSS4 = boss({ kind: 'boss4', name: '빙룡', title: '설산의 기계 용', mark: '여섯째 수호신', phases: [
        { until: 0, attacks: [
                { name: '서리 송곳', tempo: 'volley', dur: 8, run: (b, c, t, ev) => { hover(b, c, t, 170, .6); if (ev(1.3, .3))
                        c.fan(b.x - 150, b.y - 40, Math.PI, 13, .17, 400, { style: 'needle', color: CYAN, r: 4, accel: -500, wait: .75, reaim: 1, reaimSpeed: 340 }); } },
                { name: '고드름 장막', tempo: 'rain', dur: 8, run: (b, c, t, ev) => { hover(b, c, t, 150, .5); const k = ev(.07); for (let i = 0; i < k; i++) {
                        const x = 40 + (c.time * 173) % (c.W - 340);
                        c.bullet(x, -12, Math.PI / 2, 110, { style: 'needle', color: CYAN, r: 4, accel: 120, maxSpeed: 320 });
                    } if (ev(1.6, .6))
                        c.fan(b.x - 150, b.y, c.aim(b.x - 150, b.y), 3, .2, 260, { style: 'rice', color: WHITE }); } },
                { name: '빙결 고리', tempo: 'orbit', dur: 7, run: (b, c, t, ev) => { hover(b, c, t, 80, .5); if (ev(.75, .2))
                        c.ring(b.x - 80, b.y, 32, 180, { offset: t * .4, gap: 4, gapAt: Math.floor(t * 2), color: BLUE, r: 6 }); } }
            ] },
        { until: 0, attacks: [
                { name: '눈보라 숨결', tempo: 'volley', dur: 8, run: (b, c, t, ev) => { hover(b, c, t, 150, .55); const k = ev(.05); for (let i = 0; i < k; i++)
                        c.bullet(b.x - 190, b.y - 50, Math.PI + Math.sin(t * 1.4) * .75, 270, { style: 'rice', color: CYAN, r: 5 }); const s = ev(.36); for (let i = 0; i < s; i++)
                        c.bullet(c.W + 10, c.rand() * c.H, Math.PI + (c.rand() - .5) * .3, 120 + c.rand() * 60, { color: WHITE, r: 5 }); } },
                { name: '눈송이 꽃', tempo: 'orbit', dur: 8, run: (b, c, t, ev) => { hover(b, c, t, 160, .6); if (ev(1.1, .2)) {
                        const x = b.x - 180, y = b.y, a = c.aim(x, y);
                        c.bullet(x, y, a, 260, { style: 'big', r: 14, color: BLUE, accel: -200, wait: 1.1, split: 12, splitSpeed: 150 });
                    } if (ev(.6, .4))
                        c.ring(b.x - 60, b.y, 8, 170, { offset: t * 1.3, color: CYAN, r: 5 }); } },
                { name: '빙정 낙하', tempo: 'rain', dur: 8, run: (b, c, t, ev) => { hover(b, c, t, 180, .7); if (ev(.7, .3))
                        c.bullet(150 + c.rand() * (c.W - 450), -20, Math.PI / 2, 280, { style: 'big', r: 14, color: BLUE, accel: -260, wait: 1, split: 7, splitSpeed: 190 }); if (ev(1.5, .8))
                        c.fan(b.x - 150, b.y, c.aim(b.x - 150, b.y), 3, .25, 320, { style: 'rice', color: CYAN }); } }
            ] },
        { until: 0, attacks: [
                { name: '오로라 광선', tempo: 'aurora', dur: 5.7, whole: true, run: (b, c, t) => {
                        b.tx = c.W - 270;
                        b.ty = c.H / 2;
                        const last = b.vx || 9;
                        b.vx = t + 1e-6;
                        if ([.15, 2.95].some(m => t >= m && (last < m || last > t + 1e-3 && m === .15))) {
                            const up = b.spin >= 0;
                            b.spin = up ? -1 : 1;
                            const guide = { side: up ? 'up' : 'down', minY: c.H * (up ? .075 : .67), maxY: c.H * (up ? .33 : .925) };
                            const rows = up ? [.42, .64, .86] : [.14, .36, .58];
                            rows.forEach((row, i) => c.laser(c.W + 24, c.H * row, Math.PI, { width: 66, warn: 1.7, life: .6, spin: 0, length: c.W + 80, color: i % 2 ? VIOLET : CYAN, guide: i === 0 ? guide : undefined }));
                        }
                    } },
                { name: '얼음 거울', tempo: 'volley', dur: 8, run: (b, c, t, ev) => { b.tx = c.W - 290; b.ty = c.H / 2; const k = ev(.1); for (let i = 0; i < k; i++) {
                        const w = Math.sin(t * 1.3) * 1.3;
                        c.bullet(b.x - 60, b.y, Math.PI + w, 220, { color: CYAN, r: 6 });
                        c.bullet(b.x - 60, b.y, Math.PI - w, 220, { color: VIOLET, r: 6 });
                    } } },
                { name: '절대영도', tempo: 'orbit', dur: 10, run: (b, c, t, ev) => { b.tx = c.W - 290; b.ty = c.H / 2; if (ev(.42)) {
                        const f = Math.floor(t / .42) % 2;
                        c.ring(b.x - 60, b.y, 20, f ? 150 : 220, { offset: f ? t * .3 : -t * .3, color: f ? BLUE : CYAN, r: 6 });
                    } if (ev(1.7, .9))
                        c.fan(b.x - 150, b.y, c.aim(b.x - 150, b.y), 5, .12, 380, { style: 'needle', color: WHITE, r: 4 }); } }
            ] }
    ] });
const BOSS5 = boss({ kind: 'boss5', name: '뇌공', title: '천둥 궁궐의 주인', mark: '마지막 수호신', phases: [
        { until: 0, attacks: [
                { name: '뇌고 연타', tempo: 'volley', dur: 8, run: (b, c, t, ev) => { hover(b, c, t, 140, .5); for (let d = 0; d < 8; d++)
                        if (ev(1.6, d * .2)) {
                            const a = d / 8 * TAU + t * .2, x = b.x + Math.cos(a) * 190, y = b.y + Math.sin(a) * 150;
                            c.ring(x, y, 9, 190, { offset: a, color: d % 2 ? YELLOW : VIOLET, r: 6 });
                        } } },
                { name: '북 장단', tempo: 'volley', dur: 8, run: (b, c, t, ev) => { hover(b, c, t, 120, .5); for (const off of [0, .3, .6, 1.2, 1.5, 1.8, 2.4, 2.7])
                        if (ev(3.2, off))
                            c.ring(b.x - 80, b.y, 18, 180, { offset: t * 2, color: off < 1 ? YELLOW : off < 2 ? VIOLET : PINK, r: 6 }); } },
                { name: '천둥 화살', tempo: 'volley', dur: 8, run: (b, c, t, ev) => { hover(b, c, t, 200, .7); if (ev(1.3, .2)) {
                        const base = c.aim(b.x - 120, b.y);
                        for (let i = 0; i < 8; i++)
                            c.later(i * .06, () => { for (const d of [-.32, 0, .32])
                                c.bullet(b.x - 120, b.y, base + d, 500, { style: 'needle', color: YELLOW, r: 4 }); });
                    } } }
            ] },
        { until: 0, attacks: [
                { name: '낙뢰', tempo: 'rain', dur: 9, run: (b, c, t, ev) => { hover(b, c, t, 150, .5); if (ev(.95, .2)) {
                        const px = c.player.x;
                        c.laser(px, -20, Math.PI / 2, { width: 62, warn: .75, life: .45, length: 1000, color: YELLOW });
                    } if (ev(1.2, .6))
                        c.ring(b.x - 60, b.y, 20, 170, { offset: t, color: VIOLET, r: 6 }); } },
                { name: '징 울림', tempo: 'orbit', dur: 8, run: (b, c, t, ev) => { hover(b, c, t, 140, .5); if (ev(2, .3))
                        c.ring(b.x - 60, b.y, 40, 120, { offset: c.rand() * TAU, color: YELLOW, r: 6, accel: 40, maxSpeed: 260 }); if (ev(.9, .8))
                        c.fan(b.x - 120, b.y, c.aim(b.x - 120, b.y), 3, .18, 300, { style: 'needle', color: WHITE, r: 4 }); } },
                { name: '번개 그물', tempo: 'volley', dur: 9, run: (b, c, t, ev) => { hover(b, c, t, 120, .6); if (ev(2.4, .2)) {
                        const py = c.player.y;
                        for (const s of [-1, 1])
                            c.laser(0, py + s * -420, s * .42, { width: 36, warn: 1, life: 1, length: 2800, color: VIOLET });
                    } if (ev(.8, .5))
                        c.fan(b.x - 120, b.y, c.aim(b.x - 120, b.y), 7, .15, 290, { style: 'rice', color: YELLOW }); } }
            ] },
        { until: 0, attacks: [
                { name: '뇌운 나선', tempo: 'orbit', dur: 9, run: (b, c, t, ev) => { b.tx = c.W - 310; b.ty = c.H / 2 + Math.sin(t * .6) * 56; const k = ev(.07); for (let i = 0; i < k; i++) {
                        for (let a = 0; a < 2; a++)
                            c.bullet(b.x - 50, b.y, t * 2.4 + a * Math.PI, 230, { color: YELLOW, r: 6 });
                        c.bullet(b.x - 50, b.y, -t * 1.3, 170, { color: VIOLET, r: 6 });
                    } } },
                { name: '폭풍의 눈', tempo: 'orbit', dur: 9, run: (b, c, t, ev) => { hover(b, c, t, 100, .5); if (ev(.5))
                        c.ring(b.x - 60, b.y, 16, 190, { offset: t, turn: (Math.floor(t / .5) % 2 ? 1 : -1) * .55, color: PINK, r: 6 }); if (ev(1.6, .8))
                        c.fan(b.x - 120, b.y, c.aim(b.x - 120, b.y), 3, .15, 400, { style: 'needle', color: WHITE, r: 4 }); } }
            ] },
        { until: 0, attacks: [
                { name: '천뢰', tempo: 'beam', dur: 12, run: (b, c, t, ev) => { b.tx = c.W - 300; b.ty = c.H / 2 + Math.sin(t * .7) * 96; const k = ev(.09); for (let i = 0; i < k; i++)
                        for (let a = 0; a < 3; a++)
                            c.bullet(b.x - 50, b.y, t * 1.9 + a * TAU / 3, 220, { color: a === 0 ? YELLOW : VIOLET, r: 6 }); if (ev(1.6, .4))
                        c.laser(c.player.x, -20, Math.PI / 2, { width: 58, warn: .8, life: .45, length: 1000, color: YELLOW }); if (ev(2.2, 1.2))
                        c.fan(b.x - 120, b.y, c.aim(b.x - 120, b.y), 5, .13, 360, { style: 'needle', color: WHITE, r: 4 }); } }
            ] }
    ] });
const BOSS6 = boss({ kind: 'boss6', name: '구미호', title: '대숲의 아홉 꼬리', mark: '셋째 수호신', phases: [
        { until: 0, attacks: [
                { name: '여우불 꼬리', tempo: 'volley', dur: 7, run: (b, c, t, ev) => { hover(b, c, t, 150, .6); if (ev(1.3, .3))
                        for (let i = 0; i < 9; i++) {
                            const y = b.y - 160 + i * 40, x = b.x + 120;
                            c.bullet(x, y, Math.PI + (i - 4) * .06, 240, { color: CYAN, r: 7, accel: -300, wait: .8, reaim: 1, reaimSpeed: 250 });
                        } } },
                { name: '홀림 안개', tempo: 'volley', dur: 7, run: (b, c, t, ev) => { hover(b, c, t, 120, .5); const k = ev(.16); for (let i = 0; i < k; i++) {
                        const s = c.rand() < .5 ? 1 : -1;
                        c.bullet(b.x - 60, b.y + s * 40, Math.PI + s * .5, 170, { turn: -s * .42, color: PINK, r: 6 });
                    } if (ev(1.6, .6))
                        c.fan(b.x - 100, b.y, c.aim(b.x - 100, b.y), 3, .2, 260, { style: 'rice', color: WHITE }); } },
                { name: '꼬리 휘두르기', hint: '흔들리는 탄줄기의 바깥으로 이동', cue: '꼬리탄 준비', tempo: 'rush', dur: 7, run: (b, c, t, ev) => { hover(b, c, t, 90, .45); const k = ev(.05); for (let i = 0; i < k; i++) {
                        const a = Math.PI + Math.sin(t * 1.6) * 1.1;
                        c.bullet(b.x + 40, b.y, a, 250, { style: 'rice', color: ORANGE, r: 5 });
                    } } }
            ] },
        { until: 0, attacks: [
                { name: '아홉 갈래', tempo: 'volley', dur: 8, run: (b, c, t, ev) => { hover(b, c, t, 70, .4); const k = ev(.16); for (let i = 0; i < k; i++)
                        for (let a = 0; a < 9; a++)
                            c.bullet(b.x - 40, b.y, t * .7 + a * TAU / 9, 170, { color: a % 3 ? CYAN : PINK, r: 6 }); } },
                { name: '여우 구슬', tempo: 'orbit', dur: 7, run: (b, c, t, ev) => { hover(b, c, t, 160, .6); if (ev(1.2, .3)) {
                        const x = b.x - 140, y = b.y, a = c.aim(x, y);
                        c.bullet(x, y, a, 280, { style: 'big', r: 15, color: PINK, accel: -260, wait: 1, split: 14, splitSpeed: 160 });
                    } } },
                { name: '둔갑', hint: '보스가 멈춘 뒤 조준탄 옆으로 이동', cue: '둔갑 준비', tempo: 'summon', dur: 8, run: (b, c, t, ev) => { if (ev(1.6)) {
                        b.tx = c.W - 200 - c.rand() * 260;
                        b.ty = 110 + c.rand() * (c.H - 220);
                    } if (ev(1.6, .7)) {
                        c.fan(b.x - 100, b.y, c.aim(b.x - 100, b.y), 7, .14, 270, { style: 'rice', color: CYAN });
                        c.ring(b.x, b.y, 14, 150, { offset: t, color: PINK, r: 6 });
                    } } }
            ] },
        { until: 0, attacks: [
                { name: '천년 여우비', tempo: 'rain', dur: 8, run: (b, c, t, ev) => { hover(b, c, t, 130, .5); const k = ev(.1); for (let i = 0; i < k; i++)
                        c.bullet(c.rand() * c.W * .9, -14, Math.PI / 2 + .35, 170 + c.rand() * 80, { style: 'rice', color: CYAN, r: 5 }); if (ev(1.3, .5))
                        c.fan(b.x - 100, b.y, c.aim(b.x - 100, b.y), 5, .15, 300, { style: 'needle', color: WHITE, r: 4 }); } },
                { name: '구미호 진혼', tempo: 'volley', dur: 10, run: (b, c, t, ev) => { b.tx = c.W - 280; b.ty = c.H / 2; const k = ev(.11); for (let i = 0; i < k; i++)
                        for (let a = 0; a < 3; a++) {
                            c.bullet(b.x - 40, b.y, t * 1.8 + a * TAU / 3, 210, { turn: .25, color: CYAN, r: 6 });
                            c.bullet(b.x - 40, b.y, -t * 1.8 + a * TAU / 3, 210, { turn: -.25, color: PINK, r: 6 });
                        } } }
            ] }
    ] });
const BOSS7 = boss({ kind: 'boss7', name: '삼족오', title: '해를 품은 세발까마귀', mark: '다섯째 수호신', phases: [
        { until: 0, attacks: [
                { name: '세 발 불꽃', tempo: 'volley', dur: 7, run: (b, c, t, ev) => { hover(b, c, t, 160, .6); if (ev(1.2, .3)) {
                        const a = c.aim(b.x - 120, b.y);
                        for (let i = 0; i < 6; i++)
                            c.later(i * .08, () => { for (const d of [-.3, 0, .3])
                                c.bullet(b.x - 120, b.y, a + d, 280, { color: ORANGE, r: 6 }); });
                    } } },
                { name: '해무리', tempo: 'orbit', dur: 7, run: (b, c, t, ev) => { hover(b, c, t, 100, .5); if (ev(.8, .2))
                        c.ring(b.x - 60, b.y, 30, 170, { offset: t * .5, gap: 5, gapAt: Math.floor(t * 3), color: YELLOW, r: 6 }); } },
                { name: '깃털 비', tempo: 'rain', dur: 7, run: (b, c, t, ev) => { hover(b, c, t, 140, .5); const k = ev(.09); for (let i = 0; i < k; i++)
                        c.bullet(c.W * .2 + c.rand() * c.W * .8, -14, Math.PI / 2 + .55, 190 + c.rand() * 60, { style: 'needle', color: WHITE, r: 4 }); if (ev(1.5, .4))
                        c.fan(b.x - 120, b.y, c.aim(b.x - 120, b.y), 5, .16, 280, { style: 'rice', color: RED }); } }
            ] },
        { until: 0, attacks: [
                { name: '태양 고리', tempo: 'orbit', dur: 8, run: (b, c, t, ev) => { hover(b, c, t, 120, .5); if (ev(1.4, .3))
                        c.ring(b.x - 60, b.y, 24, 280, { offset: t, style: 'big', r: 11, color: ORANGE, accel: -320, wait: .85, reaim: 1, reaimSpeed: 230 }); } },
                { name: '날개 바람', tempo: 'volley', dur: 8, run: (b, c, t, ev) => { hover(b, c, t, 60, .4, c.W - 230); if (ev(.6)) {
                        const gap = c.H / 2 + Math.sin(t * 1.1) * c.H * .3;
                        for (let y = 26; y < c.H; y += 36)
                            if (Math.abs(y - gap) > 88)
                                c.bullet(c.W + 20, y, Math.PI + Math.sin(t * 1.1 + y * .01) * .1, 230, { style: 'rice', color: YELLOW, r: 5 });
                    } } },
                { name: '불새 돌진', hint: '붉은 띠 밖으로 위아래 이동', cue: '돌진 준비', tempo: 'rush', dur: 6.5, whole: true, run: (b, c, t, ev) => { const go = charge(b, c, t, RED); if (go.k > 1.25 && go.k < 1.8) {
                        const k = ev(.09);
                        for (let i = 0; i < k; i++)
                            for (const d of [-1, 1])
                                c.bullet(b.x, b.y, d * Math.PI / 2 + (c.rand() - .5) * .5, 170, { color: ORANGE, r: 6 });
                    } } }
            ] },
        { until: 0, attacks: [
                { name: '일식', tempo: 'beam', dur: 9, run: (b, c, t, ev) => { hover(b, c, t, 80, .4); if (ev(2.8, .2))
                        for (let i = 0; i < 3; i++)
                            c.laser(b.x - 60, b.y, Math.PI + (i - 1) * .6, { width: 36, warn: 1.05, life: 1.1, spin: .14, color: ORANGE, owner: b }); if (ev(1, .6))
                        c.ring(b.x - 60, b.y, 14, 170, { offset: t, color: YELLOW, r: 6 }); } },
                { name: '해를 품다', tempo: 'orbit', dur: 10, run: (b, c, t, ev) => { b.tx = c.W - 290; b.ty = c.H / 2 + Math.sin(t * .6) * 80; const k = ev(.09); for (let i = 0; i < k; i++)
                        for (let a = 0; a < 3; a++)
                            c.bullet(b.x - 50, b.y, t * 1.7 + a * TAU / 3, 220, { color: a ? ORANGE : YELLOW, r: 6 }); if (ev(1.8, .8))
                        c.fan(b.x - 120, b.y, c.aim(b.x - 120, b.y), 3, .18, 340, { style: 'needle', color: WHITE, r: 4 }); } }
            ] }
    ] });
const BOSS8 = boss({ kind: 'boss8', name: '저승차사', title: '저승길의 문지기', mark: '일곱째 수호신', phases: [
        { until: 0, attacks: [
                { name: '명부 낭독', tempo: 'volley', dur: 8, run: (b, c, t, ev) => { hover(b, c, t, 110, .45); if (ev(.9)) {
                        const off = (Math.floor(t / .9) % 2) * 30;
                        for (let y = 30 + off; y < c.H; y += 60)
                            c.bullet(c.W + 16, y, Math.PI, 180, { style: 'rice', color: VIOLET, r: 5 });
                    } if (ev(1.7, .5))
                        c.bullet(b.x - 120, b.y, c.aim(b.x - 120, b.y), 300, { style: 'big', r: 12, color: CYAN }); } },
                { name: '쇠사슬', tempo: 'volley', dur: 7, run: (b, c, t, ev) => { hover(b, c, t, 150, .6); if (ev(1.1, .3)) {
                        const x = b.x - 120, y = b.y - 60, a = c.aim(x, y);
                        for (let i = 0; i < 9; i++)
                            c.later(i * .06, () => c.bullet(x, y, a, 220 + i * 10, { color: WHITE, r: 5 }));
                    } if (ev(1.1, .85)) {
                        const x = b.x - 120, y = b.y + 60, a = c.aim(x, y);
                        for (let i = 0; i < 9; i++)
                            c.later(i * .06, () => c.bullet(x, y, a, 220 + i * 10, { color: CYAN, r: 5 }));
                    } } },
                { name: '저승 문', hint: '상하 광선 예고선을 피해 고리의 틈으로 이동', cue: '상하 광선 준비', tempo: 'summon', dur: 8, run: (b, c, t, ev) => { hover(b, c, t, 90, .4); if (ev(2.4, .2)) {
                        const py = c.player.y;
                        for (const dy of [-130, 130])
                            c.laser(-20, py + dy, 0, { width: 42, warn: 1.1, life: 1, length: 2600, color: VIOLET });
                    } if (ev(.7, .5))
                        c.ring(b.x - 60, b.y, 12, 160, { offset: t, color: CYAN, r: 6 }); } }
            ] },
        { until: 0, attacks: [
                { name: '원혼 소환', tempo: 'summon', dur: 8, run: (b, c, t, ev) => { hover(b, c, t, 140, .5); if (ev(2.6, .4))
                        for (let i = 0; i < 3; i++)
                            dive(c, 'ember', c.W * .5 + i * 110, 110 + c.rand() * (c.H - 220), { hold: 1.8, fire: aim1(CYAN, 260, 1.1, .5), exit: i % 2 ? 'up' : 'down', speed: 8, tint: '#9fe8ff' }); if (ev(1.5, 1))
                        c.fan(b.x - 120, b.y, c.aim(b.x - 120, b.y), 5, .15, 270, { style: 'rice', color: VIOLET }); } },
                { name: '갓 그림자', tempo: 'volley', dur: 8, run: (b, c, t, ev) => { hover(b, c, t, 100, .5); if (ev(1.5, .3))
                        c.ring(b.x - 60, b.y, 12, 240, { offset: t, style: 'big', r: 13, color: VIOLET, accel: -280, wait: .9, reaim: 1, reaimSpeed: 250 }); } },
                { name: '삼도천 물결', tempo: 'volley', dur: 8, run: (b, c, t, ev) => { hover(b, c, t, 120, .5); const k = ev(.07); for (let i = 0; i < k; i++) {
                        const w = Math.sin(t * 2.2);
                        c.bullet(b.x - 80, b.y, Math.PI + w * .6, 230, { color: CYAN, r: 6 });
                        c.bullet(b.x - 80, b.y, Math.PI - w * .6, 230, { color: BLUE, r: 6 });
                    } } }
            ] },
        { until: 0, attacks: [
                { name: '저승 꽃길', tempo: 'volley', dur: 8, run: (b, c, t, ev) => { hover(b, c, t, 140, .5); const k = ev(.12); for (let i = 0; i < k; i++)
                        c.bullet(b.x - 40, b.y - 100, -Math.PI / 2 - .3 - c.rand() * 1.2, 260 + c.rand() * 120, { gravity: 300, color: RED, r: 6 }); if (ev(1.2, .5))
                        c.fan(b.x - 120, b.y, c.aim(b.x - 120, b.y), 3, .2, 320, { style: 'needle', color: WHITE, r: 4 }); } },
                { name: '명부 심판', tempo: 'orbit', dur: 10, run: (b, c, t, ev) => { b.tx = c.W - 290; b.ty = c.H / 2; const k = ev(.1); for (let i = 0; i < k; i++) {
                        const f = Math.floor(t / 1.5) % 2 ? 1 : -1;
                        for (let a = 0; a < 4; a++)
                            c.bullet(b.x - 40, b.y, f * t * 1.4 + a * TAU / 4, 200, { color: f > 0 ? VIOLET : CYAN, r: 6 });
                    } if (ev(2.2, 1))
                        c.laser(c.player.x, -20, Math.PI / 2, { width: 54, warn: .85, life: .45, length: 1000, color: VIOLET }); } }
            ] }
    ] });
exports.STAGES = [
    { chapter: '첫째 마당', name: '붉은 달의 계곡', sub: '산사 계곡 · 도깨비 장군 토벌', mark: '붉은 달', terrain: 'valley', bg: 'k-valley.webp',
        sky: ['#c98577', '#5d5470', '#1f2a3e'], far: '#4c4a63', mid: '#2f3550', near: '#151d2c', fog: '#3a3f5a', accent: '#ff7d72', light: '#ffd6b8',
        weather: 'petals', scroll: 190, bossAt: encounters_1.ENCOUNTER_BOSS_AT[0], tint: '#ffffff', boss: BOSS1,
        waves: (0, encounters_1.authoredChapter)(0) },
    { chapter: '둘째 마당', name: '구름바다 하늘길', sub: '하늘 항로 · 거북선 격침', mark: '구름바다', terrain: 'clouds', bg: 'k-clouds.webp',
        sky: ['#f1c79a', '#7aa3c8', '#2b4a74'], far: '#e8eef7', mid: '#d7b4c4', near: '#f7e4e8', fog: '#f3d9dc', accent: '#6fd3ff', light: '#fff3d6',
        weather: 'wisps', scroll: 240, bossAt: encounters_1.ENCOUNTER_BOSS_AT[1], tint: '#ffffff', boss: BOSS2,
        waves: (0, encounters_1.authoredChapter)(1) },
    { chapter: '셋째 마당', name: '달빛 대숲', sub: '대나무 숲 · 구미호 퇴치', mark: '대숲', terrain: 'bamboo', bg: 'k-bamboo.webp',
        sky: ['#24405a', '#152536', '#0a1018'], far: '#1d3340', mid: '#13242c', near: '#08120f', fog: '#2c4c50', accent: '#8fffe0', light: '#e6fff4',
        weather: 'fireflies', scroll: 200, bossAt: encounters_1.ENCOUNTER_BOSS_AT[2], tint: '#e8fff6', boss: BOSS6,
        waves: (0, encounters_1.authoredChapter)(2) },
    { chapter: '넷째 마당', name: '불꽃 제련성', sub: '쇠의 성 · 불가사리 퇴치', mark: '불꽃성', terrain: 'forge', bg: 'k-forge.webp',
        sky: ['#ff9c55', '#7a2f2a', '#1d1013'], far: '#4a1f1d', mid: '#2d1414', near: '#120909', fog: '#7e3424', accent: '#ff8a3c', light: '#ffd07a',
        weather: 'embers', scroll: 220, bossAt: encounters_1.ENCOUNTER_BOSS_AT[3], tint: '#ffd7c2', boss: BOSS3,
        waves: (0, encounters_1.authoredChapter)(3) },
    { chapter: '다섯째 마당', name: '별밤 서라벌', sub: '첨성대의 밤 · 삼족오 강림', mark: '서라벌', terrain: 'night', bg: 'k-night.webp',
        sky: ['#3a3060', '#1c1a40', '#0a0a20'], far: '#2a2850', mid: '#1a1838', near: '#0c0b1c', fog: '#4a3f7a', accent: '#ffd27a', light: '#fff3c8',
        weather: 'fireflies', scroll: 220, bossAt: encounters_1.ENCOUNTER_BOSS_AT[4], tint: '#f2ecff', boss: BOSS7,
        waves: (0, encounters_1.authoredChapter)(4) },
    { chapter: '여섯째 마당', name: '백설 산사', sub: '눈보라 고개 · 기계 용 봉인', mark: '흰 고개', terrain: 'snow', bg: 'k-snow.webp',
        sky: ['#cfe0f2', '#7d93b6', '#26324d'], far: '#a9bad3', mid: '#6e819f', near: '#2c3850', fog: '#dbe7f4', accent: '#9fe0ff', light: '#ffffff',
        weather: 'snow', scroll: 250, bossAt: encounters_1.ENCOUNTER_BOSS_AT[5], tint: '#dcecff', boss: BOSS4,
        waves: (0, encounters_1.authoredChapter)(5) },
    { chapter: '일곱째 마당', name: '저승길', sub: '삼도천 건너 · 저승차사와의 담판', mark: '저승길', terrain: 'underworld', bg: 'k-underworld.webp',
        sky: ['#1d2e3a', '#141c2c', '#06080f'], far: '#1a2633', mid: '#101823', near: '#05080d', fog: '#2c4a52', accent: '#9ff0ff', light: '#e0fbff',
        weather: 'souls', scroll: 230, bossAt: encounters_1.ENCOUNTER_BOSS_AT[6], tint: '#dff6ff', boss: BOSS8,
        waves: (0, encounters_1.authoredChapter)(6) },
    { chapter: '마지막 마당', name: '천뢰궁', sub: '뇌운 위의 궁궐 · 뇌공 결전', mark: '천둥궁', terrain: 'storm', bg: 'k-palace.webp',
        sky: ['#8c79c9', '#3a2d63', '#0d0b1d'], far: '#3c3266', mid: '#241d44', near: '#0e0b1e', fog: '#5b4a9a', accent: '#ffd84a', light: '#fff6c4',
        weather: 'rain', scroll: 280, bossAt: encounters_1.ENCOUNTER_BOSS_AT[7], tint: '#e8dcff', boss: BOSS5,
        waves: (0, encounters_1.authoredChapter)(7) }
];
},
"practice":function(exports,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.bindPractice = bindPractice;
const types_1 = __r("types");
const stages_1 = __r("stages");
const options = (labels, offset = 0) => labels.map((label, i) => `<option value="${i + offset}">${label}</option>`).join('');
function bindPractice(asset, start) {
    const charges = { rin: '부채 확산', golem: '직선 관통', ryu: '근접 충격', hanui: '정밀 저격', arang: '분산 추적' };
    const chargeTips = {
        rin: '편대가 퍼지면 부채꼴로 쓸어내세요.', golem: '적 여럿을 한 줄에 놓고 관통시키세요.',
        ryu: '공격이 멎을 때 바짝 붙어 충격을 주세요.', hanui: '강한 적 하나와 높이를 맞추고 쏘세요.',
        arang: '서로 떨어진 적들을 한 번에 추적하세요.'
    };
    const evasion = {
        volley: '탄줄기 사이로 이동', rain: '낙하탄 사이 빈 곳으로 이동', orbit: '탄환 고리의 틈으로 이동',
        rush: '돌진 경로 밖으로 이동', beam: '광선 예고선 밖으로 이동', summon: '편대 사이의 틈 확보', aurora: '화살표가 가리키는 위·아래 통로로 이동'
    };
    const paths = {
        rin: 'M4 16Q18 4 43 3 M4 16Q24 9 49 10 M4 16H52 M4 16Q24 22 48 24 M4 16Q20 28 41 30',
        golem: 'M2 16H52L43 12 M52 16L43 20 M8 12H35 M8 20H35',
        ryu: 'M2 16H26L19 9L33 13L34 4L39 12L50 7L45 15L54 19L43 20L45 29L36 23L28 29L30 21L18 23',
        hanui: 'M2 17L51 12L44 17 M51 12L42 11 M8 12L17 16L9 22',
        arang: 'M3 15Q16 21 24 10T48 7 M3 15Q17 15 25 22T51 23 M44 5L49 7L45 9 M47 20L52 23L48 25'
    };
    const dialog = document.createElement('dialog');
    dialog.id = 'practice-dialog';
    dialog.setAttribute('aria-labelledby', 'practice-title');
    dialog.innerHTML = `<header><h2 id="practice-title">보스 패턴 수련</h2><button class="icon-btn" aria-label="닫기">×</button></header>
  <div class="practice-grid"><div class="practice-guardian"><label>수호신<select id="practice-stage">${options(stages_1.STAGES.map(s => s.chapter + ' · ' + s.boss.name))}</select></label><figure><img alt=""><figcaption><b></b><span id="practice-evasion"></span></figcaption></figure></div>
  <div class="practice-settings"><div class="practice-pair"><label>형태<select id="practice-phase"></select></label><label>공격<select id="practice-attack"></select></label></div>
  <div class="practice-fighter"><label>전사<select id="practice-hero">${types_1.HEROES.map(h => `<option value="${h.id}">${h.name}</option>`).join('')}</select></label><p id="practice-charge-tip"></p></div>
  <div class="practice-values"><label>속도<select id="practice-speed"><option value="normal">보통</option><option value="story">느리게</option></select></label>
  <label>각성<select id="practice-awakening">${options(Array.from({ length: 8 }, (_, i) => `${i + 1}단`), 1)}</select></label><label>사격 강화<select id="practice-power">${options(['1단', '2단', '3단', '4단'], 1)}</select></label></div>
  <footer><small>랭킹 미등록 · R로 같은 패턴 재시작</small><button id="practice-start" class="primary">수련 시작 →</button></footer></div></div>
  <nav class="charge-picker" aria-label="전사별 차지 선택">${types_1.HEROES.map(h => `<button type="button" data-hero="${h.id}" style="--tone:${h.color}" aria-label="${h.name} · ${charges[h.id]}"><svg viewBox="0 0 56 32" aria-hidden="true"><path d="${paths[h.id]}"/></svg><span>${charges[h.id]}</span></button>`).join('')}</nav>`;
    document.body.append(dialog);
    const field = (key) => dialog.querySelector('#practice-' + key);
    const value = (key) => Number(field(key).value);
    const boss = () => stages_1.STAGES[value('stage')].boss;
    function previewAttack() {
        const attack = boss().phases[value('phase')].attacks[value('attack')];
        dialog.querySelector('#practice-evasion').textContent = attack.hint ?? evasion[attack.tempo];
    }
    function attacks() { field('attack').innerHTML = options(boss().phases[value('phase')].attacks.map(a => a.name)); previewAttack(); }
    function stages() { field('phase').innerHTML = options(boss().phases.map((_, i) => `${i + 1}형태`)); dialog.querySelector('img').src = asset(types_1.ENEMIES[boss().kind].asset); dialog.querySelector('b').textContent = boss().title; attacks(); }
    const chargeButtons = dialog.querySelectorAll('.charge-picker button');
    function selectHero() { dialog.querySelector('#practice-charge-tip').textContent = chargeTips[field('hero').value]; chargeButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.hero === field('hero').value))); }
    chargeButtons.forEach(button => button.onclick = () => { field('hero').value = button.dataset.hero; selectHero(); });
    field('hero').onchange = selectHero;
    stages();
    field('stage').onchange = stages;
    field('phase').onchange = attacks;
    field('attack').onchange = previewAttack;
    dialog.querySelector('header button').addEventListener('click', () => dialog.close());
    dialog.querySelector('#practice-start').addEventListener('click', () => {
        dialog.close();
        start({ stage: value('stage'), phase: value('phase'), attack: value('attack'), awakening: value('awakening'), power: value('power'), hero: field('hero').value, speed: field('speed').value });
    });
    return { dialog, open(hero) { field('hero').value = hero; selectHero(); dialog.showModal(); } };
}
},
"progression":function(exports,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AWAKENING_MAX = void 0;
exports.awakeningName = awakeningName;
exports.getAwakening = getAwakening;
exports.supportPositions = supportPositions;
exports.AWAKENING_MAX = 8;
const NAMES = ['초심', '기운 개방', '연계', '각성', '쌍성', '비전', '극의', '천뢰'];
const rankOf = (rank) => Math.max(1, Math.min(exports.AWAKENING_MAX, Math.floor(Number.isFinite(rank) ? rank : 1)));
function awakeningName(rank) { return NAMES[rankOf(rank) - 1]; }
const HERO_GROWTH = {
    rin: { support: '홍련 꽃불', signature: '추적 홍련', charge: ['꽃잎 부채', '홍련 부채', '연화 난무', '홍련 추적', '쌍련 추적', '비전 만개', '극의 화무', '천뢰 홍련'], every: .76 },
    golem: { support: '철갑 포대', signature: '폭쇄 관통창', charge: ['광선 축포', '기운 광포', '연계 광창', '폭쇄 광창', '쌍성 광창', '비전 천공', '극의 멸창', '천뢰 천공'], every: .7 },
    ryu: { support: '폭뢰 권령', signature: '파성 충격파', charge: ['권기 파동', '폭뢰 파동', '연타 파동', '파성 폭권', '쌍성 폭권', '비전 진각', '극의 패권', '천뢰 패왕'], every: .74 },
    hanui: { support: '바람 깃궁', signature: '창천 화살비', charge: ['바람 시위', '기운 강궁', '연계 천궁', '창천 일격', '쌍성 관일', '비전 풍림', '극의 천궁', '천뢰 신궁'], every: .8 },
    arang: { support: '동행 도깨비불', signature: '혼령 삼킴', charge: ['원혼 추적', '기운 혼불', '연계 원혼', '혼령 삼킴', '쌍성 원혼', '비전 곡성', '극의 해원', '천뢰 해원'], every: .82 }
};
function unlockAt(hero, rank) {
    const h = HERO_GROWTH[hero];
    switch (rank) {
        case 1: return '기본 무공 · 마당 돌파마다 이번 출격의 각성 상승';
        case 2: return `${h.support} 1기 합류 · 차지 속도 증가`;
        case 3: return `${h.support} 연계 가속 · 공격력 32% 증가`;
        case 4: return `${h.signature} 개방 · 호위 2기`;
        case 5: return `${h.signature} 위력 강화 · 공격력 64% 증가`;
        case 6: return `${h.support} 3기 · 비전 공격 연속 발동`;
        case 7: return `${h.signature} 재사용 단축 · 공격력 96% 증가`;
        default: return `${h.support} 4기 · ${h.charge[7]} 완성`;
    }
}
function getAwakening(hero, rank, power = 1) {
    const r = rankOf(rank), h = HERO_GROWTH[hero], pw = Math.max(1, Math.min(4, Math.floor(Number.isFinite(power) ? power : 1)));
    const supportCount = r < 2 ? 0 : r < 4 ? 1 : r < 6 ? 2 : r < 8 ? 3 : 4;
    return { rank: r, name: awakeningName(r), damageMultiplier: 1 + .16 * (r - 1), chargeRate: 1 + .1 * (r - 1), supportCount,
        supportEvery: Math.max(.4, h.every - (r - 2) * .045), signatureEvery: r < 4 ? 0 : Math.max(2.6, 4.8 - (r - 4) * .48),
        chargeName: h.charge[r - 1], unlock: unlockAt(hero, r),
        nextUnlock: r < exports.AWAKENING_MAX ? `${r + 1}단 ${awakeningName(r + 1)} · ${unlockAt(hero, r + 1)}` : `천뢰 완성 · 사격 ${pw}단과 함께 전력 전개` };
}
function supportPositions(hero, rank) {
    const n = getAwakening(hero, rank).supportCount;
    const rows = n === 1 ? [-46] : n === 2 ? [-52, 52] : n === 3 ? [-76, 0, 76] : n === 4 ? [-96, -34, 34, 96] : [];
    const lean = hero === 'golem' ? 10 : hero === 'hanui' ? -8 : 0;
    return rows.map((y, i) => ({ x: -50 - (i % 2) * 18 + lean, y }));
}
},
"boss-balance":function(exports,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.bossPressure = exports.BOSS_PRESSURE = void 0;
exports.bossContext = bossContext;
exports.BOSS_PRESSURE = [
    { density: 1, rate: 1 }, { density: 1.2, rate: 1.14 }, { density: 1.27, rate: 1.2 }, { density: 1.34, rate: 1.24 },
    { density: 1.37, rate: 1.28 }, { density: 1.5, rate: 1.42 }, { density: 1.55, rate: 1.48 }, { density: 1.58, rate: 1.46 }
];
const bossPressure = (stage) => exports.BOSS_PRESSURE[Math.max(0, Math.min(7, stage | 0))];
exports.bossPressure = bossPressure;
function bossContext(base, stage) {
    const { density } = (0, exports.bossPressure)(stage), count = (n) => n < 3 ? n : Math.round(n * density);
    const ctx = Object.create(base);
    ctx.fan = (x, y, a, n, spread, v, o = {}) => { const next = count(n); base.fan(x, y, a, next, next > 1 ? spread * (n - 1) / (next - 1) : spread, v, o); };
    ctx.ring = (x, y, n, v, o = {}) => {
        const next = count(n), ratio = next / n;
        const opts = { ...o };
        if (o.gap) {
            opts.gap = Math.ceil(o.gap * ratio);
            opts.gapAt = Math.round((o.gapAt ?? 0) * ratio);
        }
        base.ring(x, y, next, v, opts);
    };
    return ctx;
}
},
"engine":function(exports,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Engine = exports.MELEE_REACH = exports.RAGE_HURT = exports.RAGE_RATE = exports.RAGE_AT = exports.BOSS_HP = exports.HERO_PACE = exports.ULT_TIME = exports.DASH_IFRAMES = exports.DASH_SPEED = exports.DASH_TIME = exports.DASH_RECHARGE = exports.DASH_MAX = exports.TEMPO = exports.HEIGHT = void 0;
exports.enemyBank = enemyBank;
exports.hitCircles = hitCircles;
exports.muzzleOffset = muzzleOffset;
const types_1 = __r("types");
Object.defineProperty(exports, "HEIGHT", { enumerable: true, get: function () { return types_1.HEIGHT; } });
Object.defineProperty(exports, "TEMPO", { enumerable: true, get: function () { return types_1.TEMPO; } });
const stages_1 = __r("stages");
const progression_1 = __r("progression");
const boss_balance_1 = __r("boss-balance");
const TAU = Math.PI * 2;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const d2 = (ax, ay, bx, by) => (ax - bx) ** 2 + (ay - by) ** 2;
function segDist2(px, py, ax, ay, bx, by) {
    const sx = bx - ax, sy = by - ay, len = sx * sx + sy * sy, t = len ? clamp(((px - ax) * sx + (py - ay) * sy) / len, 0, 1) : 0;
    return d2(px, py, ax + t * sx, ay + t * sy);
}
function segmentCircleEntry(ax, ay, bx, by, cx, cy, r) {
    const dx = bx - ax, dy = by - ay, rx = ax - cx, ry = ay - cy, c = rx * rx + ry * ry - r * r;
    if (c <= 0)
        return 0;
    const a = dx * dx + dy * dy, b = rx * dx + ry * dy, d = b * b - a * c;
    if (a <= 0 || d < 0)
        return Infinity;
    const t = (-b - Math.sqrt(d)) / a;
    return t >= 0 && t <= 1 ? t : Infinity;
}
const NO_INPUT = { x: 0, y: 0, focus: false, charge: false, ultimate: false, dash: false };
const EXTENDS = [500000];
exports.DASH_MAX = 2, exports.DASH_RECHARGE = 1.7, exports.DASH_TIME = .13, exports.DASH_SPEED = 1750, exports.DASH_IFRAMES = .3;
exports.ULT_TIME = 2;
exports.HERO_PACE = 1.12;
exports.BOSS_HP = [6400, 7600, 8800, 10000, 11200, 12400, 13600, 17500];
exports.RAGE_AT = 21, exports.RAGE_RATE = 1.22, exports.RAGE_HURT = 1.7;
exports.MELEE_REACH = { rin: 150, golem: 150, ryu: 190, hanui: 150, arang: 175 };
function enemyBank(e) {
    const p = e.path;
    if (e.boss)
        return Math.sin(e.age * .9) * .018;
    if (p.type === 'chase' && e.attack)
        return e.spin - Math.PI;
    if (p.type === 'arc') {
        const u = clamp(e.age / (p.duration ?? 2.8), 0, 1);
        const dx = (1 - u) * (p.cx - p.sx) + u * (p.ex - p.cx), dy = (1 - u) * (p.cy - p.sy) + u * (p.ey - p.cy);
        return clamp(-Math.atan2(dy, Math.max(1, -dx)), -.44, .44);
    }
    if (p.type === 'line')
        return clamp(-Math.cos(e.age * (p.sineFreq ?? 3)) * (p.sineAmp ?? 0) * (p.sineFreq ?? 3) / Math.max(1, p.speed), -.32, .32);
    return Math.sin(e.age * 2 + e.seed) * (e.mid ? .028 : .055);
}
function hitCircles(e) {
    const def = types_1.ENEMIES[e.kind], w = def.w * e.scale, h = w * def.aspect;
    const angle = enemyBank(e), cs = Math.cos(angle), sn = Math.sin(angle);
    return def.hit.map(([fx, fy, fr]) => {
        const dx = (fx - .5) * w, dy = (fy - .5) * h;
        return [e.x + dx * cs - dy * sn, e.y + dx * sn + dy * cs, fr * w];
    });
}
function muzzleOffset(hero, bank = 0) {
    const d = (0, types_1.heroDef)(hero), w = d.spriteH * (d.aspect ?? .955);
    const x = (d.muzzle[0] - d.core[0]) * w, y = (d.muzzle[1] - d.core[1]) * d.spriteH;
    return [x * Math.cos(bank) - y * Math.sin(bank), x * Math.sin(bank) + y * Math.cos(bank)];
}
class Engine {
    state;
    ctx;
    rs = 42;
    seed0 = 42;
    nextId = 1;
    worldW = 1280;
    dropCount = 0;
    waveIndex = 0;
    pending = [];
    clears = [];
    wasCharge = false;
    wasUlt = false;
    wasDash = false;
    focusing = false;
    warned = false;
    stageHits = 0;
    stageGraze = 0;
    stageKills = 0;
    ultTick = 0;
    strikeTick = 0;
    bloomTick = 0;
    pierceHits = new Map();
    shotEffects = new Map();
    bossCtx;
    bossOrder = [];
    bossStep = 0;
    bossAge = 0;
    constructor(seed = 42) {
        this.seed(seed);
        this.state = this.empty('rin', 'normal', 0);
        this.state.phase = 'menu';
        this.ctx = this.makeCtx();
    }
    seed(n) { this.seed0 = (n >>> 0) || 42; this.rs = this.seed0; }
    setWorld(w) { this.worldW = clamp(Math.round(w), 1040, 1520); this.state.worldW = this.worldW; }
    get W() { return this.state.worldW; }
    get stageDef() { return stages_1.STAGES[this.state.stage]; }
    random() {
        let a = this.rs += 0x6D2B79F5;
        a = Math.imul(a ^ (a >>> 15), a | 1);
        a ^= a + Math.imul(a ^ (a >>> 7), a | 61);
        return ((a ^ (a >>> 14)) >>> 0) / 4294967296;
    }
    depth() { return this.state.stage / Math.max(1, stages_1.STAGES.length - 1); }
    hardness() { const s = this.state, f = this.depth(); return s.difficulty === 'story' ? .8 + f * .1 : .96 + f * .3; }
    get tempo() { const s = this.state; return (s.difficulty === 'story' ? types_1.STORY_TEMPO : types_1.TEMPO) * (1 + types_1.RUSH_TEMPO * s.rush); }
    gainRush(v) { const s = this.state; s.rush = Math.min(1, s.rush + v); }
    empty(hero, difficulty, stage) {
        const hp = difficulty === 'story' ? 5 : 3;
        return { practice: !!this.practice, rush: 0, bossRage: false, phase: 'playing', hero, difficulty, time: 0, score: 0, combo: 0, comboTimer: 0, graze: 0, stage, stageTime: 0, startStage: stage,
            bossActive: false, bossDefeated: false, clearTimer: 0, transition: 0, attackName: '', attackTime: 0, bossName: '', bossTitle: '', bossPhases: 0,
            player: { x: 260, y: types_1.HEIGHT / 2, bank: 0, hp, maxHp: hp, invulnerable: 2.4, charge: 0, power: 1, shotTimer: .1, gauge: difficulty === 'story' ? 200 : 100, ultimateTimer: 0, nearTimer: 0,
                dashCharges: exports.DASH_MAX, dashRecharge: 0, dashTime: 0, dashVX: 0, dashVY: 0, dashIframes: 0, perfectThisDash: false, faceX: 0, faceY: -1, moving: 0, missileTimer: .5,
                awakening: Math.min(progression_1.AWAKENING_MAX, stage + 1), supportTimer: .4, signatureTimer: 1.4 },
            enemies: [], shots: [], bullets: [], lasers: [], pickups: [], events: [], slow: 0, hitstop: 0, worldW: this.worldW, nextExtend: 0,
            stats: { kills: 0, shots: 0, damageTaken: 0, ultimates: 0, chargeShots: 0, nearKills: 0, perfects: 0, dashes: 0, cancels: 0, stagesCleared: 0 } };
    }
    practice = null;
    start(hero, difficulty, stage = 0, practice = null) {
        this.practice = practice;
        this.ultTick = 0;
        this.strikeTick = 0;
        this.bloomTick = 0;
        this.focusing = false;
        this.rs = this.seed0;
        this.nextId = 1;
        this.dropCount = 0;
        this.wasCharge = false;
        this.wasUlt = false;
        this.wasDash = false;
        this.pierceHits.clear();
        this.shotEffects.clear();
        this.clears = [];
        const first = practice ? practice.stage : difficulty === 'normal' ? 0 : clamp(stage | 0, 0, stages_1.STAGES.length - 1);
        this.state = this.empty(hero, difficulty, first);
        this.beginStage(first);
        if (practice) {
            const s = this.state;
            s.events = [];
            s.stageTime = this.stageDef.bossAt;
            this.waveIndex = this.stageDef.waves.length;
            this.warned = true;
            s.player.awakening = practice.awakening;
            s.player.power = practice.power;
            this.spawnBoss();
            const boss = s.enemies[0];
            boss.x = boss.tx;
            boss.phase = practice.phase;
            boss.attack = practice.attack;
            boss.shield = .8;
            s.attackName = this.stageDef.boss.phases[boss.phase].attacks[boss.attack].name;
        }
    }
    pause(paused) {
        if (paused && this.state.phase === 'playing')
            this.state.phase = 'paused';
        else if (!paused && this.state.phase === 'paused')
            this.state.phase = 'playing';
    }
    event(e) { this.state.events.push(e); }
    beginStage(i) {
        const s = this.state;
        s.stage = i;
        s.stageTime = 0;
        s.bossActive = false;
        s.bossDefeated = false;
        s.bossRage = false;
        s.clearTimer = 0;
        s.transition = 0;
        s.attackName = '';
        s.bossName = '';
        s.bossTitle = '';
        s.bossPhases = 0;
        s.attackTime = 0;
        this.waveIndex = 0;
        this.pending = [];
        this.warned = false;
        this.bossCtx = undefined;
        this.stageHits = 0;
        this.stageGraze = s.graze;
        this.stageKills = s.stats.kills;
        s.enemies = [];
        s.bullets = [];
        s.lasers = [];
        s.player.invulnerable = Math.max(s.player.invulnerable, 1.2);
        const st = stages_1.STAGES[i];
        this.event({ kind: 'stage', x: this.W / 2, y: types_1.HEIGHT / 2, value: i, text: st.name, sub: st.chapter });
    }
    updateStage(g, dt) {
        const s = this.state, st = this.stageDef;
        if (s.transition > 0) {
            s.transition -= dt;
            if (s.transition <= 0)
                this.beginStage(s.stage + 1);
            return;
        }
        if (s.clearTimer > 0) {
            s.clearTimer -= dt;
            if (s.clearTimer <= 0)
                this.finishStage();
            return;
        }
        s.stageTime += g;
        this.skipEmpty();
        while (this.waveIndex < st.waves.length && st.waves[this.waveIndex].t <= s.stageTime)
            st.waves[this.waveIndex++].run(this.ctx);
        if (this.pending.length) {
            const due = this.pending.filter(p => p.at <= s.stageTime);
            if (due.length) {
                this.pending = this.pending.filter(p => p.at > s.stageTime);
                for (const d of due)
                    d.run();
            }
        }
        if (!this.warned && s.stageTime >= st.bossAt - 1.7) {
            this.warned = true;
            this.event({ kind: 'warning', x: this.W * .7, y: types_1.HEIGHT / 2, text: st.boss.name, sub: st.boss.title });
        }
        if (!s.bossActive && !s.bossDefeated && s.stageTime >= st.bossAt)
            this.spawnBoss();
    }
    skipEmpty() {
        const s = this.state, st = this.stageDef;
        if (s.bossActive || s.bossDefeated || s.lasers.length || this.pending.length || s.bullets.length > 8 || s.enemies.some(e => e.x > 60))
            return;
        const next = this.waveIndex < st.waves.length ? st.waves[this.waveIndex].t : st.bossAt - 1.7;
        if (next - s.stageTime > .15)
            s.stageTime = next - .15;
    }
    spawnBoss() {
        const s = this.state, def = this.stageDef.boss, hp = Math.round(exports.BOSS_HP[s.stage] * (s.difficulty === 'story' ? .75 : 1));
        this.bossOrder = def.phases.map((p, k) => {
            const n = p.attacks.length, last = k === def.phases.length - 1, list = Array.from({ length: last ? n - 1 : n }, (_, i) => i);
            for (let i = list.length - 1; i > 0; i--) {
                const j = Math.floor(this.random() * (i + 1));
                [list[i], list[j]] = [list[j], list[i]];
            }
            if (last)
                list.splice(Math.min(1, list.length), 0, n - 1);
            return list;
        });
        this.bossStep = 0;
        this.bossAge = 0;
        s.bossRage = false;
        const e = this.spawnEnemy(def.kind, this.W + 330, types_1.HEIGHT / 2, { type: 'boss', speed: 0 });
        e.hp = e.maxHp = hp;
        e.boss = true;
        e.shield = 1.3;
        e.attack = this.bossOrder[0][0];
        e.tx = this.W - 270;
        e.ty = types_1.HEIGHT / 2;
        s.bossActive = true;
        s.bossName = def.name;
        s.bossTitle = def.title;
        s.bossPhases = def.phases.length;
        s.attackName = def.phases[0].attacks[e.attack].name;
        s.attackTime = 0;
        this.event({ kind: 'boss', x: e.x, y: e.y, text: def.name, sub: def.title });
    }
    swiftBonus = 0;
    bossDefeated(e) {
        const s = this.state;
        s.bossActive = false;
        s.bossDefeated = true;
        s.attackName = '';
        s.lasers = [];
        this.pending = [];
        this.clears.push({ x: 0, y: 0, r: -1, gold: true });
        for (const other of s.enemies)
            this.event({ kind: 'kill', x: other.x, y: other.y, value: 0, enemy: other.kind });
        s.enemies = [];
        s.hitstop = .3;
        s.slow = .7;
        s.clearTimer = 1.25;
        s.player.invulnerable = Math.max(s.player.invulnerable, 3.4);
        const swift = Math.max(0, Math.round((30 - this.bossAge) * 10) / 10);
        this.swiftBonus = Math.round(swift * 1000 * (1 + s.stage * .35));
        this.event({ kind: 'explode', x: e.x, y: e.y, big: true, enemy: e.kind });
    }
    finishStage() {
        const s = this.state, st = this.stageDef;
        const clear = 8000 * (s.stage + 1), grazeBonus = (s.graze - this.stageGraze) * 25, noMiss = this.stageHits === 0 ? 30000 : 0;
        const swift = this.swiftBonus;
        this.swiftBonus = 0;
        const bonus = clear + grazeBonus + noMiss + swift;
        this.addScore(bonus);
        s.stats.stagesCleared++;
        this.event({ kind: 'stageclear', x: this.W / 2, y: types_1.HEIGHT / 2, value: bonus, text: `${st.chapter} ${st.name}`,
            sub: `돌파 ${clear.toLocaleString()} · 속공 ${swift.toLocaleString()} · 스친 탄 ${grazeBonus.toLocaleString()} · 무피격 ${noMiss ? noMiss.toLocaleString() : '—'}` });
        if (s.stage >= stages_1.STAGES.length - 1) {
            s.phase = 'victory';
            this.event({ kind: 'victory', x: s.player.x, y: s.player.y, value: s.score });
        }
        else {
            const before = s.player.awakening;
            s.player.awakening = Math.min(progression_1.AWAKENING_MAX, Math.max(before, s.stage + 2));
            s.player.supportTimer = .18;
            s.player.signatureTimer = .8;
            if (s.player.awakening > before) {
                const a = (0, progression_1.getAwakening)(s.hero, s.player.awakening, s.player.power);
                this.event({ kind: 'awaken', x: s.player.x, y: s.player.y, value: a.rank, text: `${a.rank}단 · ${a.name}`, sub: a.unlock, big: true });
            }
            s.transition = 1.2;
        }
    }
    makeCtx() {
        const self = this;
        return {
            get W() { return self.W; }, H: types_1.HEIGHT, get time() { return self.state.stageTime; }, get hard() { return self.hardness(); },
            get player() { return self.state.player; },
            rand: () => self.random(),
            aim: (x, y) => Math.atan2(self.state.player.y - y, self.state.player.x - x),
            enemy: (kind, x, y, path, o = {}) => self.spawnEnemy(kind, x, y, path, o),
            bullet: (x, y, a, v, o = {}) => self.bullet(x, y, a, v, o),
            ring: (x, y, n, v, o = {}) => {
                const off = o.offset ?? 0;
                for (let i = 0; i < n; i++) {
                    if (o.gap && (((i - (o.gapAt ?? 0)) % n) + n) % n < o.gap)
                        continue;
                    self.bullet(x, y, off + i / n * TAU, v, o);
                }
            },
            fan: (x, y, a, n, spread, v, o = {}) => { for (let i = 0; i < n; i++)
                self.bullet(x, y, a + (i - (n - 1) / 2) * spread, v, o); },
            laser: (x, y, a, o) => self.laser(x, y, a, o),
            later: (delay, run) => { self.pending.push({ at: self.state.stageTime + delay, run }); },
            announce: (text, sub) => self.event({ kind: 'encounter', x: self.W / 2, y: types_1.HEIGHT / 2, text, sub }),
        };
    }
    spawnEnemy(kind, x, y, path, o = {}) {
        const s = this.state, def = types_1.ENEMIES[kind];
        const hp = (o.hp ?? def.hp) * (s.difficulty === 'story' ? .8 : 1) * (1 + this.depth() * .15);
        const e = { id: this.nextId++, kind, x, y, vx: 0, vy: 0, hp, maxHp: hp, age: 0, shotTimer: (o.fire?.delay ?? 1) * .6, flash: 0, seed: this.random() * TAU,
            tint: o.tint ?? '#ffffff', boss: false, mid: !!o.mid, scale: o.scale ?? 1, path: { ...path, sx: path.sx ?? x, sy: path.sy ?? y }, fire: o.fire, fireCount: 0, drop: o.drop,
            phase: 0, attack: 0, attackTime: 0, tx: x, ty: y, shield: 0, spin: 0 };
        s.enemies.push(e);
        return e;
    }
    bullet(x, y, a, v, o = {}, raw = false) {
        const s = this.state;
        if (s.bullets.length >= 1400)
            return undefined;
        const h = raw ? 1 : this.hardness(), style = o.style ?? 'orb';
        const b = { id: this.nextId++, x, y, a, v: v * h, gy: 0, r: o.r ?? (style === 'big' ? 13 : style === 'needle' ? 4 : 6), style, color: o.color ?? '#ff4767', age: 0, grazed: false,
            accel: (o.accel ?? 0) * h, turn: o.turn ?? 0, maxSpeed: (o.maxSpeed ?? 0) * h, gravity: o.gravity ?? 0, wait: o.wait ?? 0, reaim: o.reaim ?? 0, reaimSpeed: (o.reaimSpeed ?? 0) * h,
            split: o.split ?? 0, splitSpeed: (o.splitSpeed ?? 0) * h, owner: o.owner?.id };
        s.bullets.push(b);
        return b;
    }
    laser(x, y, a, o) {
        const story = this.state.difficulty === 'story';
        const l = { id: this.nextId++, x, y, angle: a, length: o.length ?? 2400, width: o.width ?? 44, warn: (o.warn ?? 1) * (story ? 1.25 : 1), life: o.life ?? 1.2, age: 0,
            color: o.color ?? '#ff4767', spin: (o.spin ?? 0) * (story ? .8 : 1), owner: o.owner?.id, ox: o.owner ? x - o.owner.x : 0, oy: o.owner ? y - o.owner.y : 0, grazeTick: 0, guide: o.guide ? { ...o.guide } : undefined, band: o.band };
        this.state.lasers.push(l);
        return l;
    }
    drop(kind, x, y, magnet = false) {
        this.state.pickups.push({ id: this.nextId++, kind, x, y, vx: 0, vy: 0, age: 0, magnet });
    }
    addScore(v) {
        const s = this.state;
        s.score = Math.min(types_1.SCORE_CAP, s.score + Math.round(v));
        while (s.nextExtend < EXTENDS.length && s.score >= EXTENDS[s.nextExtend]) {
            s.nextExtend++;
            s.player.hp = Math.min(9, s.player.hp + 1);
            s.player.maxHp = Math.max(s.player.maxHp, s.player.hp);
            this.event({ kind: 'extend', x: s.player.x, y: s.player.y, text: '목숨 +1' });
        }
    }
    gainGauge(v) { const p = this.state.player; p.gauge = Math.min(types_1.GAUGE_MAX, p.gauge + v); }
    grazeAt(x, y) {
        const s = this.state;
        s.graze++;
        this.addScore(40 + 10 * s.stage);
        this.gainGauge(1.9);
        this.gainRush(.006);
        this.event({ kind: 'graze', x, y });
    }
    perfect() {
        const s = this.state, p = s.player;
        p.perfectThisDash = true;
        s.stats.perfects++;
        p.dashCharges = Math.min(exports.DASH_MAX, p.dashCharges + 1);
        s.slow = Math.max(s.slow, .32);
        this.gainGauge(14);
        this.gainRush(.15);
        this.addScore(2000 + 500 * s.stage);
        this.clears.push({ x: p.x, y: p.y, r: 100, gold: true });
        this.event({ kind: 'perfect', x: p.x, y: p.y, text: '완벽 회피!' });
    }
    flushClears() {
        const s = this.state;
        for (const c of this.clears) {
            let n = 0;
            const keep = [];
            for (const b of s.bullets) {
                if (c.r >= 0 && d2(b.x, b.y, c.x, c.y) > c.r * c.r) {
                    keep.push(b);
                    continue;
                }
                n++;
                if (c.gold && n <= 140)
                    this.drop('gold', b.x, b.y, true);
            }
            s.bullets = keep;
            if (n) {
                s.stats.cancels += n;
                this.event({ kind: 'cancel', x: c.r < 0 ? this.W / 2 : c.x, y: c.r < 0 ? types_1.HEIGHT / 2 : c.y, value: n });
            }
        }
        this.clears = [];
    }
    hurt() {
        const s = this.state, p = s.player;
        if (p.invulnerable > 0 || p.dashIframes > 0 || p.ultimateTimer > 0 || s.phase !== 'playing' || s.clearTimer > 0 || s.transition > 0)
            return;
        p.hp--;
        p.invulnerable = 1.8;
        s.rush = 0;
        p.power = Math.max(1, p.power - 1);
        p.charge = 0;
        s.combo = 0;
        s.comboTimer = 0;
        s.stats.damageTaken++;
        this.stageHits++;
        this.clears.push({ x: p.x, y: p.y, r: 220, gold: false });
        this.gainGauge(45);
        s.hitstop = .16;
        this.event({ kind: 'hurt', x: p.x, y: p.y, value: p.hp });
        if (p.hp <= 0) {
            s.phase = 'gameover';
            this.event({ kind: 'gameover', x: p.x, y: p.y, value: s.score });
        }
    }
    damageEnemy(e, dmg, near, hx, hy) {
        const s = this.state;
        if (e.hp <= 0 || !s.enemies.includes(e))
            return;
        if (e.boss && e.shield > 0) {
            e.flash = .03;
            return;
        }
        dmg *= (0, progression_1.getAwakening)(s.hero, s.player.awakening, s.player.power).damageMultiplier * (1 + .25 * s.rush) * (e.boss && s.bossRage ? exports.RAGE_HURT : 1);
        e.hp -= dmg;
        e.flash = .07;
        this.event({ kind: 'hit', x: hx, y: hy, value: dmg, enemy: e.kind });
        if (e.boss) {
            const def = this.stageDef.boss, ph = def.phases[e.phase];
            if (!this.practice && e.phase < def.phases.length - 1 && e.hp / e.maxHp <= ph.until) {
                this.bossPhaseBreak(e);
                return;
            }
        }
        if (this.practice && e.boss && e.hp <= 0) {
            s.phase = "victory";
            return;
        }
        if (e.hp <= 0)
            this.killEnemy(e, near);
    }
    bossPhaseBreak(e) {
        const s = this.state, def = this.stageDef.boss;
        e.hp = Math.max(1, Math.min(e.hp, e.maxHp * def.phases[e.phase].until));
        e.phase++;
        this.bossStep = 0;
        e.attack = this.bossOrder[e.phase][0];
        e.attackTime = 0;
        e.shield = .7;
        e.tx = this.W - 280;
        e.ty = types_1.HEIGHT / 2;
        this.clears.push({ x: 0, y: 0, r: -1, gold: true });
        s.lasers = [];
        this.pending = [];
        this.gainGauge(25);
        this.addScore(5000 * (s.stage + 1));
        s.attackName = def.phases[e.phase].attacks[e.attack].name;
        s.attackTime = 0;
        s.hitstop = .12;
        s.slow = .25;
        this.gainRush(.15);
        this.event({ kind: 'phase', x: e.x, y: e.y, value: e.phase, text: s.attackName });
    }
    killEnemy(e, near) {
        const s = this.state, def = types_1.ENEMIES[e.kind];
        s.enemies = s.enemies.filter(x => x !== e);
        s.stats.kills = Math.min(1000, s.stats.kills + 1);
        s.combo++;
        s.comboTimer = 2.6;
        if (near)
            s.stats.nearKills++;
        this.gainRush(e.mid ? .12 : .022);
        const value = e.boss ? def.score * 2 : Math.round(def.score * (e.mid ? 4 : 1) * (1 + Math.min(s.combo, 100) * .02) * (near ? 1.5 : 1) * (1 + s.rush));
        this.addScore(value);
        const big = e.boss || e.mid || e.kind === 'brute' || e.kind === 'turret';
        this.gainGauge(e.boss ? 0 : big ? 4 : .8);
        this.event({ kind: 'kill', x: e.x, y: e.y, value, enemy: e.kind, big, text: near ? '근접 ×1.5' : undefined });
        if (e.boss) {
            this.bossDefeated(e);
            return;
        }
        this.dropCount++;
        if (e.drop)
            this.drop(e.drop, e.x, e.y);
        else if (this.dropCount % 11 === 0)
            this.drop(s.player.power < 4 ? 'power' : 'gauge', e.x, e.y);
        else if (this.dropCount % 29 === 0)
            this.drop('gauge', e.x, e.y);
        else
            this.drop('gold', e.x, e.y);
        if (big)
            s.hitstop = Math.max(s.hitstop, e.mid ? .07 : .03);
        if (e.mid)
            this.clears.push({ x: 0, y: 0, r: -1, gold: true });
    }
    shot(kind, x, y, a, speed, r, damage, life, pierce) {
        if (this.state.shots.length >= 500)
            return undefined;
        const s = { id: this.nextId++, kind, x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, r, damage, age: 0, life, pierce };
        this.state.shots.push(s);
        return s;
    }
    autoShoot() {
        const s = this.state, p = s.player, pw = p.power, [ox, oy] = muzzleOffset(s.hero, p.bank), mx = p.x + ox, my = p.y + oy;
        if (s.hero === 'rin') {
            const n = [3, 5, 7, 7][pw - 1], spread = this.focusing ? .022 : pw >= 4 ? .1 : .085;
            for (let i = 0; i < n; i++)
                this.shot('shot', mx, my, (i - (n - 1) / 2) * spread, 1350, 10, 3, 1.2, false);
            if (pw >= 3 && s.stats.shots % 2 === 0)
                for (const k of [-1, 1])
                    this.shot('homing', mx - 10, my + k * 12, k * .7, 760, 9, 3.4, 1.6, false);
            p.shotTimer += .085;
        }
        else if (s.hero === 'golem') {
            const offs = [[0], [-12, 12], [-12, 12], [-20, 0, 20]][pw - 1];
            for (const o of offs)
                this.shot('shot', mx, my + o, 0, 1800, 11, 5.4 + pw * .5, 1, true);
            p.shotTimer += .11;
        }
        else if (s.hero === 'hanui') {
            const n = [2, 3, 4, 5][pw - 1], gap = this.focusing ? 0 : .055;
            for (let i = 0; i < n; i++) {
                const k = i - (n - 1) / 2;
                this.shot('shot', mx, my + k * (this.focusing ? 6 : 10), k * gap, 1900, 9, 6.2 + pw * .5, 1, true);
            }
            p.shotTimer += .14;
        }
        else if (s.hero === 'arang') {
            const n = [3, 3, 4, 5][pw - 1], spread = this.focusing ? .18 : .42;
            for (let i = 0; i < n; i++) {
                const k = n > 1 ? i / (n - 1) - .5 : 0;
                this.shot('homing', mx, my, k * spread * 2, 460, 12, 7.2, 1.8, false);
            }
            p.shotTimer += .13;
        }
        else {
            const offs = [[0], [-16, 16], [-16, 16], [-26, 0, 26]][pw - 1];
            for (const o of offs)
                this.shot('wave', mx, my + o, o * .0018, 1050, 16, 9 + pw * .6, .86, false);
            p.shotTimer += .13;
        }
        s.stats.shots++;
        this.event({ kind: 'shot', x: mx, y: my });
    }
    chargeShot() {
        const s = this.state, p = s.player, f = p.charge / 1.2, [ox, oy] = muzzleOffset(s.hero, p.bank), mx = p.x + ox, my = p.y + oy;
        const awakened = p.awakening >= 4, apex = p.awakening >= 8;
        if (s.hero === 'rin')
            for (let i = -4; i <= 4; i++)
                this.shot('charge', mx, my, i * .1, 1050, 20, 16 + 22 * f, 1.4, true);
        else if (s.hero === 'golem') {
            const sh = this.shot('charge', mx, my, 0, 2100, 34 + 10 * f, 110 + 170 * f, 1, true);
            if (sh && awakened)
                this.shotEffects.set(sh.id, { splash: 130 + 20 * f, cancel: 0, kind: 'strike' });
            if (p.awakening >= 6)
                for (const side of [-1, 1])
                    this.shot('charge', mx, my + side * 48, 0, 1900, 20, 45 + 65 * f, 1, true);
        }
        else if (s.hero === 'hanui') {
            this.shot('charge', mx, my, 0, 2450, 6, 150 + 180 * f + (awakened ? 50 : 0), .85, false);
        }
        else if (s.hero === 'arang') {
            const targets = s.enemies.filter(e => e.hp > 0).sort((a, b) => Math.hypot(a.x - mx, a.y - my) - Math.hypot(b.x - mx, b.y - my));
            const count = apex ? 7 : awakened ? 5 : 3;
            for (let i = 0; i < count; i++) {
                const target = targets[i % Math.max(1, targets.length)];
                const aim = target ? Math.atan2(target.y - my, target.x - mx) : 0;
                const shot = this.shot('homing', mx, my, aim + (i - (count - 1) / 2) * .23, 710, 13, 25 + 34 * f, 2, false);
                if (shot) {
                    shot.targetId = target?.id;
                    shot.chargedSeeker = true;
                }
            }
        }
        else {
            const reach = 165 + 65 * f + (awakened ? 25 : 0);
            for (const e of [...s.enemies]) {
                const hit = hitCircles(e).find(([x, y, r]) => x + r > p.x && Math.hypot(x - p.x, (y - p.y) * 1.35) < reach + r);
                if (hit)
                    this.damageEnemy(e, 175 + 245 * f + (apex ? 65 : 0), true, hit[0], hit[1]);
            }
        }
        if (s.hero === 'rin' && awakened)
            for (let i = 0; i < (apex ? 6 : 4); i++) {
                const sh = this.shot('homing', mx, my, (i - (apex ? 2.5 : 1.5)) * .3, 760, 16, 22 + 20 * f, 2, false);
                if (sh)
                    this.shotEffects.set(sh.id, { splash: 0, cancel: 0, kind: 'bloom' });
            }
        s.stats.chargeShots++;
        this.event({ kind: 'charge', x: mx, y: my, value: f });
    }
    supportAttack() {
        const s = this.state, p = s.player, target = this.nearestEnemy(p.x, p.y);
        if (!target)
            return;
        for (const orb of (0, progression_1.supportPositions)(s.hero, p.awakening)) {
            const x = p.x + orb.x, y = p.y + orb.y, a = Math.atan2(target.y - y, target.x - x);
            if (s.hero === 'rin')
                this.shot('homing', x, y, a, 700, 8, 3.2 + p.power * .5, 1.7, false);
            else if (s.hero === 'golem')
                this.shot('shot', x, y, a, 1700, 8, 5 + p.power * .65, 1.1, true);
            else if (s.hero === 'ryu')
                this.shot('wave', x, y, a, 1100, 12, 4.8 + p.power * .7, 1.05, false);
            else if (s.hero === 'hanui')
                this.shot('shot', x, y, a, 1850, 7, 4.5 + p.power * .6, 1.1, true);
            else
                this.shot('homing', x, y, a + (orb.y < 0 ? -.25 : .25), 480, 10, 4.1 + p.power * .6, 1.8, false);
        }
    }
    signatureAttack() {
        const s = this.state, p = s.player, target = this.nearestEnemy(p.x, p.y);
        if (!target)
            return;
        const tier = Math.max(0, p.awakening - 4), [ox, oy] = muzzleOffset(s.hero, p.bank), mx = p.x + ox, my = p.y + oy;
        if (s.hero === 'rin') {
            const n = 3 + (p.awakening >= 6 ? 1 : 0) + (p.awakening >= 8 ? 1 : 0);
            for (let i = 0; i < n; i++) {
                const a = Math.atan2(target.y - my, target.x - mx) + (i - (n - 1) / 2) * .28;
                const sh = this.shot('homing', mx, my, a, 680, 14, 16 + tier * 2, 2, false);
                if (sh)
                    this.shotEffects.set(sh.id, { splash: 0, cancel: 0, kind: 'bloom' });
            }
        }
        else if (s.hero === 'golem') {
            const sh = this.shot('charge', mx, my, 0, 1900, 24 + tier * 2, 70 + tier * 6, 1.15, true);
            if (sh)
                this.shotEffects.set(sh.id, { splash: 95 + tier * 10, cancel: 0, kind: 'strike' });
        }
        else if (s.hero === 'ryu') {
            const sh = this.shot('wave', mx, my, 0, 1000, 45 + tier * 3, 72 + tier * 7, 1.15, false);
            if (sh)
                this.shotEffects.set(sh.id, { splash: 145 + tier * 15, cancel: 0, kind: 'near' });
        }
        else if (s.hero === 'hanui') {
            const n = 6 + tier;
            for (let i = 0; i < n; i++) {
                const x = clamp(target.x + (i - (n - 1) / 2) * 25, 70, this.W - 40);
                const sh = this.shot('charge', x, -35 - i % 3 * 22, Math.PI / 2, 1250, 10, 12 + tier * 1.6, 1.15, true);
                if (sh)
                    this.shotEffects.set(sh.id, { splash: 0, cancel: 0, kind: 'strike' });
            }
        }
        else {
            const n = p.awakening >= 7 ? 3 : 2;
            for (let i = 0; i < n; i++) {
                const a = Math.atan2(target.y - my, target.x - mx) + (i - (n - 1) / 2) * .7;
                const sh = this.shot('homing', mx, my, a, 560, 19, 27 + tier * 3, 2.2, false);
                if (sh)
                    this.shotEffects.set(sh.id, { splash: 105 + tier * 12, cancel: 75 + tier * 8, kind: 'bloom' });
            }
        }
    }
    updateAwakening(g, charging) {
        const s = this.state, p = s.player, a = (0, progression_1.getAwakening)(s.hero, p.awakening, p.power);
        if (s.clearTimer > 0 || s.transition > 0)
            return;
        p.supportTimer = Math.max(0, p.supportTimer - g);
        p.signatureTimer = Math.max(0, p.signatureTimer - g);
        if (charging || !s.enemies.length)
            return;
        if (a.supportCount > 0 && p.supportTimer <= 0) {
            p.supportTimer = a.supportEvery;
            this.supportAttack();
        }
        if (a.rank >= 4 && p.signatureTimer <= 0) {
            p.signatureTimer = a.signatureEvery;
            this.signatureAttack();
        }
    }
    signatureImpact(sh, target) {
        const effect = this.shotEffects.get(sh.id);
        if (!effect)
            return;
        this.event({ kind: effect.kind, x: sh.x, y: sh.y, value: effect.splash || sh.r, big: effect.splash > 0 });
        if (effect.cancel > 0)
            this.clears.push({ x: sh.x, y: sh.y, r: effect.cancel, gold: false });
        if (effect.splash > 0)
            for (const e of [...this.state.enemies]) {
                if (e === target)
                    continue;
                const hit = hitCircles(e).find(([x, y, r]) => d2(x, y, sh.x, sh.y) < (effect.splash + r) ** 2);
                if (hit)
                    this.damageEnemy(e, sh.damage * .5, false, hit[0], hit[1]);
            }
    }
    activateUltimate() {
        const s = this.state, p = s.player;
        if (p.gauge < types_1.GAUGE_PER_STOCK || p.ultimateTimer > 0 || s.clearTimer > 0 || s.transition > 0)
            return;
        p.gauge -= types_1.GAUGE_PER_STOCK;
        p.ultimateTimer = exports.ULT_TIME;
        p.invulnerable = Math.max(p.invulnerable, exports.ULT_TIME + .5);
        this.ultTick = .25;
        this.strikeTick = .3;
        this.bloomTick = 0;
        this.clears.push({ x: 0, y: 0, r: -1, gold: true });
        s.lasers = [];
        s.stats.ultimates++;
        s.hitstop = .18;
        this.event({ kind: 'ultimate', x: p.x, y: p.y, text: (0, types_1.heroDef)(s.hero).ultimate });
    }
    inGolemLane(e) {
        const p = this.state.player;
        return hitCircles(e).some(([cx, cy, r]) => cx > p.x - 40 && Math.abs(cy - p.y) < 130 + r);
    }
    updateUltimate(g) {
        const s = this.state, p = s.player;
        if (p.ultimateTimer <= 0)
            return;
        p.ultimateTimer = Math.max(0, p.ultimateTimer - g);
        if (s.bullets.length)
            this.clears.push({ x: 0, y: 0, r: -1, gold: true });
        s.lasers = [];
        this.ultTick -= g;
        if (this.ultTick <= 0) {
            this.ultTick += .1;
            for (const e of [...s.enemies]) {
                let dmg;
                if (s.hero === 'rin' || s.hero === 'hanui' || s.hero === 'arang')
                    dmg = e.boss ? 20 : 46;
                else if (s.hero === 'golem')
                    dmg = this.inGolemLane(e) ? (e.boss ? 22 : 90) : (e.boss ? 3 : 15);
                else
                    dmg = e.boss ? 2 : 8;
                this.damageEnemy(e, dmg, false, e.x, e.y);
            }
        }
        if (s.hero === 'rin') {
            this.bloomTick -= g;
            if (this.bloomTick <= 0) {
                this.bloomTick += .28;
                const list = s.enemies.length ? s.enemies : null;
                const t = list ? list[Math.floor(this.random() * list.length)] : null;
                this.event({ kind: 'bloom', x: t ? t.x : this.W * (.4 + this.random() * .5), y: t ? t.y : 120 + this.random() * (types_1.HEIGHT - 240) });
            }
        }
        else if (s.hero === 'ryu') {
            this.strikeTick -= g;
            if (this.strikeTick <= 0) {
                this.strikeTick += .13;
                const boss = s.enemies.find(e => e.boss), others = s.enemies.filter(e => !e.boss && e.x < this.W);
                const pickBoss = boss && (!others.length || this.random() < .5);
                const t = pickBoss ? boss : others.length ? others[Math.floor(this.random() * others.length)] : null;
                const x = t ? t.x + (this.random() - .5) * 40 : this.W * (.35 + this.random() * .55), y = t ? t.y : 150 + this.random() * (types_1.HEIGHT - 300);
                if (t)
                    this.damageEnemy(t, t.boss ? 54 : 120, false, x, y);
                this.event({ kind: 'strike', x, y });
            }
        }
    }
    updatePlayer(dt, g, input) {
        const s = this.state, p = s.player, def = (0, types_1.heroDef)(s.hero), W = this.W, pd = dt * (s.slow > 0 ? .72 : 1);
        p.invulnerable = Math.max(0, p.invulnerable - dt);
        p.dashIframes = Math.max(0, p.dashIframes - dt);
        p.nearTimer = Math.max(0, p.nearTimer - g);
        if (p.dashCharges < exports.DASH_MAX) {
            p.dashRecharge -= dt;
            if (p.dashRecharge <= 0) {
                p.dashCharges++;
                p.dashRecharge = p.dashCharges < exports.DASH_MAX ? exports.DASH_RECHARGE : 0;
            }
        }
        const mx = input.x, my = input.y, drag = input.drag;
        this.focusing = input.focus;
        if (mx || my) {
            const l = Math.hypot(mx, my);
            p.faceX = mx / l;
            p.faceY = my / l;
        }
        else if (drag) {
            const l = Math.hypot(drag.dx, drag.dy);
            if (l > 2) {
                p.faceX = drag.dx / l;
                p.faceY = drag.dy / l;
            }
        }
        if (input.dash && !this.wasDash && p.dashCharges > 0 && p.dashTime <= 0) {
            p.dashCharges--;
            if (p.dashRecharge <= 0)
                p.dashRecharge = exports.DASH_RECHARGE;
            p.dashVX = p.faceX * exports.DASH_SPEED;
            p.dashVY = p.faceY * exports.DASH_SPEED;
            p.dashTime = exports.DASH_TIME;
            p.dashIframes = exports.DASH_IFRAMES;
            p.perfectThisDash = false;
            s.stats.dashes++;
            this.event({ kind: 'dash', x: p.x, y: p.y, value: Math.atan2(p.faceY, p.faceX) });
        }
        this.wasDash = input.dash;
        const ox = p.x, oy = p.y;
        if (p.dashTime > 0) {
            const t = Math.min(p.dashTime, pd);
            p.x += p.dashVX * t;
            p.y += p.dashVY * t;
            p.dashTime -= pd;
        }
        else if (drag && (drag.dx || drag.dy)) {
            p.x += drag.dx;
            p.y += drag.dy;
        }
        else if (mx || my) {
            const l = Math.max(1, Math.hypot(mx, my)), sp = def.speed * exports.HERO_PACE * (input.focus ? .45 : 1) * (p.ultimateTimer > 0 && s.hero === 'golem' ? .6 : 1);
            p.x += mx / l * sp * pd;
            p.y += my / l * sp * pd;
        }
        p.x = clamp(p.x, 40, W - 90);
        p.y = clamp(p.y, 34, types_1.HEIGHT - 34);
        p.moving = Math.hypot(p.x - ox, p.y - oy) / Math.max(dt, 1e-4);
        const bank = clamp((p.y - oy) / Math.max(pd, 1e-4) / 2200, -.22, .22) + Math.sin(s.time * 4) * .018;
        p.bank += (bank - p.bank) * Math.min(1, dt * 10);
        if (input.charge)
            p.charge = Math.min(1.2, p.charge + g * (0, progression_1.getAwakening)(s.hero, p.awakening, p.power).chargeRate);
        else if (this.wasCharge) {
            if (p.charge >= .45)
                this.chargeShot();
            p.charge = 0;
        }
        this.wasCharge = input.charge;
        if (input.ultimate && !this.wasUlt)
            this.activateUltimate();
        this.wasUlt = input.ultimate;
        this.updateUltimate(g);
        p.shotTimer -= g;
        if (p.shotTimer <= 0) {
            if (input.charge)
                p.shotTimer = 0;
            else
                this.autoShoot();
        }
        if (s.hero === 'golem' && p.power >= 3 && !input.charge) {
            p.missileTimer -= g;
            if (p.missileTimer <= 0) {
                p.missileTimer += .5;
                for (const k of [-1, 1])
                    this.shot('homing', p.x + 10, p.y + k * 30, k * 1.1, 620, 11, 6 + p.power, 2.2, false);
            }
        }
        this.updateAwakening(g, input.charge);
    }
    enemyFire(e) {
        const f = e.fire;
        if (!f || f.type === 'none')
            return;
        const s = this.state, p = s.player, c = this.ctx;
        if (d2(e.x, e.y, p.x, p.y) < 160 ** 2)
            return;
        const mx = e.x - types_1.ENEMIES[e.kind].w * e.scale * .28, my = e.y, a = c.aim(mx, my), v = f.speed ?? 300, o = { style: f.style, color: f.color };
        if (f.type === 'aim')
            c.fan(mx, my, a, f.n ?? 1, f.spread ?? .12, v, o);
        else if (f.type === 'fan')
            c.fan(mx, my, a, f.n ?? 3, f.spread ?? .2, v, o);
        else if (f.type === 'ring')
            c.ring(e.x, e.y, f.n ?? 12, v, { ...o, offset: e.age });
        else if (f.type === 'spiral') {
            const n = f.n ?? 3;
            for (let i = 0; i < n; i++)
                c.bullet(e.x, e.y, e.age * 2.3 + i / n * TAU, v, o);
        }
        else if (f.type === 'stream') {
            const count = f.count ?? 5;
            for (let i = 0; i < count; i++)
                c.later(i * .07, () => { if (s.enemies.includes(e))
                    c.bullet(e.x - types_1.ENEMIES[e.kind].w * e.scale * .28, e.y, a, v, { ...o, style: f.style ?? 'needle', r: 4 }); });
        }
    }
    updateBoss(e, g) {
        const s = this.state, def = this.stageDef.boss;
        e.x += (e.tx - e.x) * Math.min(1, 2.4 * g);
        e.y += (e.ty - e.y) * Math.min(1, 2.4 * g);
        if (e.shield > 0) {
            e.shield -= g;
            return;
        }
        this.bossAge += g;
        if (!s.bossRage && !this.practice && this.bossAge >= exports.RAGE_AT) {
            s.bossRage = true;
            this.event({ kind: 'rage', x: e.x, y: e.y, text: '수호신 폭주', sub: '더 빨리 쏘지만 더 크게 다쳐요. 지금 몰아치세요!' });
        }
        const phase = def.phases[e.phase], atk = phase.attacks[e.attack % phase.attacks.length];
        const t0 = e.attackTime, t1 = t0 + g;
        e.attackTime = t1;
        s.attackTime = t1;
        const tempo = stages_1.bossTempo[atk.tempo];
        const warning = tempo.warning + (s.stage === 0 ? .15 : 0);
        const recovery = tempo.recovery + (s.stage === 0 ? .15 : 0);
        const activeFrom = t0 - warning, activeTo = t1 - warning;
        if (t1 < warning) {
            e.tx = this.W - 270 + tempo.drawback;
            e.ty = types_1.HEIGHT / 2 + tempo.lift;
            return;
        }
        const every = (period, offset = 0) => { period /= (0, boss_balance_1.bossPressure)(s.stage).rate * (s.bossRage ? exports.RAGE_RATE : 1); const f = (x) => x < offset ? -1 : Math.floor((x - offset) / period); return Math.max(0, f(activeTo) - f(activeFrom)); };
        if (t1 < atk.dur - recovery)
            atk.run(e, this.bossCtx ??= (0, boss_balance_1.bossContext)(this.ctx, s.stage), activeTo, every);
        else {
            e.tx = this.W - 290 - tempo.drawback * .35;
            e.ty = types_1.HEIGHT / 2;
        }
        if (t1 >= atk.dur) {
            const order = this.bossOrder[e.phase];
            e.attack = this.practice ? this.practice.attack : order[++this.bossStep % order.length];
            e.attackTime = 0;
            const next = phase.attacks[e.attack];
            s.attackName = next.name;
            s.attackTime = 0;
            this.event({ kind: 'attack', x: e.x, y: e.y, text: next.name });
        }
    }
    updateEnemies(g) {
        const s = this.state, p = s.player, W = this.W;
        const canHit = p.invulnerable <= 0 && p.dashIframes <= 0 && p.ultimateTimer <= 0;
        for (const e of [...s.enemies]) {
            e.age += g;
            e.flash = Math.max(0, e.flash - g);
            const path = e.path;
            if (path.type === 'line') {
                e.x -= path.speed * g;
                e.y = path.sy + Math.sin(e.age * (path.sineFreq ?? 3)) * (path.sineAmp ?? 0);
            }
            else if (path.type === 'ground')
                e.x -= path.speed * g;
            else if (path.type === 'dive') {
                if (e.phase === 0) {
                    const k = Math.min(1, path.speed * g);
                    e.x += (path.stopX - e.x) * k;
                    e.y += (path.stopY - e.y) * k;
                    if (Math.abs(e.x - path.stopX) < 8) {
                        e.phase = 1;
                        e.attackTime = 0;
                    }
                }
                else if (e.phase === 1) {
                    e.attackTime += g;
                    e.y += Math.sin(e.age * 2 + e.seed) * 14 * g;
                    if (e.attackTime >= (path.hold ?? 2))
                        e.phase = 2;
                }
                else {
                    const acc = 1000 * g, ex = path.exit ?? 'back';
                    if (ex === 'up')
                        e.vy -= acc;
                    else if (ex === 'down')
                        e.vy += acc;
                    else if (ex === 'left')
                        e.vx -= acc;
                    else
                        e.vx += acc * .8;
                    e.x += e.vx * g;
                    e.y += e.vy * g;
                }
            }
            else if (path.type === 'arc') {
                const t = e.age / (path.duration ?? 2.8);
                if (t >= 1)
                    e.x = -9999;
                else {
                    const u = 1 - t;
                    e.x = u * u * path.sx + 2 * u * t * path.cx + t * t * path.ex;
                    e.y = u * u * path.sy + 2 * u * t * path.cy + t * t * path.ey;
                }
            }
            else if (path.type === 'chase') {
                if (e.age < .6)
                    e.x -= path.speed * g;
                else {
                    if (!e.attack) {
                        e.attack = 1;
                        e.spin = Math.atan2(p.y - e.y, p.x - e.x);
                        e.vx = path.speed;
                    }
                    e.vx = Math.min(760, e.vx + 1000 * g);
                    e.x += Math.cos(e.spin) * e.vx * g;
                    e.y += Math.sin(e.spin) * e.vx * g;
                }
            }
            else
                this.updateBoss(e, g);
            if (s.phase !== 'playing')
                return;
            if (e.fire && !e.boss) {
                e.shotTimer -= g;
                if (e.shotTimer <= 0) {
                    const inField = e.x > 70 && e.x < W - 30 && e.y > 20 && e.y < types_1.HEIGHT - 20;
                    if (inField) {
                        this.enemyFire(e);
                        e.fireCount++;
                        e.shotTimer += (e.fire.every ?? 2) * (s.difficulty === 'story' ? 1.25 : 1);
                    }
                    else
                        e.shotTimer = .1;
                }
            }
            const circles = hitCircles(e);
            if (canHit && !(e.boss && e.age < 2.2))
                for (const [cx, cy, r] of circles)
                    if (d2(cx, cy, p.x, p.y) < (r * (e.boss ? .85 : .72) + types_1.PLAYER_R) ** 2) {
                        this.hurt();
                        break;
                    }
            if (p.nearTimer <= 0 && e.hp > 0 && s.enemies.includes(e) && s.clearTimer <= 0) {
                const reach = exports.MELEE_REACH[s.hero];
                const c = circles.find(([cx, cy, r]) => cx - r - p.x > -30 && cx - r - p.x < reach && Math.abs(cy - p.y) < 70 + r * .6);
                if (c) {
                    p.nearTimer = s.hero === 'ryu' ? .16 : s.hero === 'golem' ? .32 : s.hero === 'arang' ? .2 : .24;
                    const dmg = ({ rin: 30, golem: 60, ryu: 46, hanui: 34, arang: 40 }[s.hero]) * (e.boss ? .5 : 1);
                    const hx = Math.max(p.x + 40, c[0] - c[2] * .5), hy = clamp(c[1], p.y - 70, p.y + 70);
                    this.event({ kind: 'near', x: hx, y: hy, value: dmg });
                    this.damageEnemy(e, dmg, true, hx, hy);
                }
            }
        }
        s.enemies = s.enemies.filter(e => e.hp > 0 && !(e.x < -9000 || (e.age > 1 && (e.x < -280 || e.x > W + 460 || e.y < -340 || e.y > types_1.HEIGHT + 340))));
    }
    updateBullets(g, playerStartX = this.state.player.x, playerStartY = this.state.player.y) {
        const s = this.state, p = s.player, W = this.W;
        const canHit = p.invulnerable <= 0 && p.dashIframes <= 0 && p.ultimateTimer <= 0 && s.clearTimer <= 0 && s.transition <= 0;
        const canGraze = p.invulnerable <= 0 && p.ultimateTimer <= 0;
        const list = s.bullets;
        s.bullets = [];
        for (const b of list) {
            if (b.owner !== undefined && !s.enemies.some(e => e.id === b.owner && e.hp > 0))
                continue;
            b.age += g;
            if (b.wait > 0 && b.age >= b.wait) {
                if (b.split > 0) {
                    for (let i = 0; i < b.split; i++)
                        this.bullet(b.x, b.y, i / b.split * TAU + b.age, b.splitSpeed, { r: 6, color: b.color }, true);
                    continue;
                }
                if (b.reaim) {
                    b.a = Math.atan2(p.y - b.y, p.x - b.x);
                    b.v = b.reaimSpeed;
                    b.accel = 0;
                }
                b.wait = 0;
            }
            if (b.accel) {
                b.v += b.accel * g;
                if (b.v < 0)
                    b.v = 0;
                if (b.maxSpeed && b.v > b.maxSpeed)
                    b.v = b.maxSpeed;
            }
            if (b.turn)
                b.a += b.turn * g;
            if (b.gravity)
                b.gy += b.gravity * g;
            const fromX = b.x - playerStartX, fromY = b.y - playerStartY;
            b.x += Math.cos(b.a) * b.v * g;
            b.y += Math.sin(b.a) * b.v * g + b.gy * g;
            if (b.x < -90 || b.x > W + 160 || b.y > types_1.HEIGHT + 90 || b.y < (b.gravity ? -700 : -140) || b.age > 16)
                continue;
            const dd = segDist2(0, 0, fromX, fromY, b.x - p.x, b.y - p.y);
            if (dd < (b.r + 44) ** 2) {
                if (canHit && dd < (b.r + types_1.PLAYER_R) ** 2) {
                    this.hurt();
                    continue;
                }
                if (p.dashIframes > 0 && !p.perfectThisDash && dd < (b.r + 22) ** 2) {
                    this.perfect();
                }
                if (canGraze && !b.grazed && dd < (b.r + types_1.GRAZE_R) ** 2) {
                    b.grazed = true;
                    this.grazeAt(b.x, b.y);
                }
            }
            s.bullets.push(b);
        }
    }
    updateLasers(g) {
        const s = this.state, p = s.player;
        const canHit = p.invulnerable <= 0 && p.dashIframes <= 0 && p.ultimateTimer <= 0 && s.clearTimer <= 0 && s.transition <= 0;
        const canGraze = p.invulnerable <= 0 && p.ultimateTimer <= 0;
        s.lasers = s.lasers.filter(l => {
            l.age += g;
            if (l.owner !== undefined) {
                const o = s.enemies.find(e => e.id === l.owner && e.hp > 0);
                if (o) {
                    l.x = o.x + l.ox;
                    l.y = o.y + l.oy;
                }
                else
                    return false;
            }
            if (l.age >= l.warn)
                l.angle += l.spin * g;
            if (l.age >= l.warn + l.life)
                return false;
            if (l.age >= l.warn) {
                const open = Math.min(1, (l.age - l.warn) / .12, (l.warn + l.life - l.age) / .15), core = l.width * .3 * open;
                const dd = segDist2(p.x, p.y, l.x, l.y, l.x + Math.cos(l.angle) * l.length, l.y + Math.sin(l.angle) * l.length);
                if (canHit && dd < (core + types_1.PLAYER_R) ** 2)
                    this.hurt();
                else if (p.dashIframes > 0 && !p.perfectThisDash && dd < (core + 22) ** 2)
                    this.perfect();
                else if (canGraze && dd < (l.width * .5 + types_1.GRAZE_R) ** 2) {
                    l.grazeTick -= g;
                    if (l.grazeTick <= 0) {
                        l.grazeTick = .1;
                        this.grazeAt(p.x, p.y);
                    }
                }
            }
            return true;
        });
    }
    nearestEnemy(x, y) {
        let best, bd = Infinity;
        for (const e of this.state.enemies) {
            if (e.x > this.W - 10 || e.x < x - 60)
                continue;
            const d = d2(e.x, e.y, x, y);
            if (d < bd) {
                bd = d;
                best = e;
            }
        }
        return best;
    }
    updateShots(g) {
        const s = this.state, W = this.W, keep = [];
        for (const sh of s.shots) {
            const ox = sh.x, oy = sh.y;
            sh.age += g;
            if (sh.kind === 'homing') {
                const t = (sh.targetId === undefined ? undefined : s.enemies.find(e => e.id === sh.targetId && e.hp > 0)) ?? this.nearestEnemy(sh.x, sh.y);
                if (t) {
                    const want = Math.atan2(t.y - sh.y, t.x - sh.x), cur = Math.atan2(sh.vy, sh.vx);
                    let d = want - cur;
                    d = Math.atan2(Math.sin(d), Math.cos(d));
                    const na = cur + clamp(d, -7 * g, 7 * g), sp = Math.min(1400, Math.hypot(sh.vx, sh.vy) + 500 * g);
                    sh.vx = Math.cos(na) * sp;
                    sh.vy = Math.sin(na) * sp;
                }
            }
            sh.x += sh.vx * g;
            sh.y += sh.vy * g;
            if (sh.age > sh.life || sh.x > W + 120 || sh.x < -80 || sh.y < -80 || sh.y > types_1.HEIGHT + 80) {
                this.pierceHits.delete(sh.id);
                this.shotEffects.delete(sh.id);
                continue;
            }
            let alive = true, hits = this.pierceHits.get(sh.id), first, firstAt = Infinity;
            for (const e of s.enemies) {
                if (e.hp <= 0 || hits?.has(e.id))
                    continue;
                const reach = types_1.ENEMIES[e.kind].w * e.scale * .75 + sh.r + Math.hypot(sh.vx * g, sh.vy * g);
                if (Math.abs(e.x - sh.x) > reach || Math.abs(e.y - sh.y) > reach)
                    continue;
                let contact = Infinity;
                for (const [cx, cy, r] of hitCircles(e))
                    contact = Math.min(contact, segmentCircleEntry(ox, oy, sh.x, sh.y, cx, cy, r + sh.r));
                if (contact === Infinity)
                    continue;
                if (!sh.pierce) {
                    if (contact < firstAt) {
                        first = e;
                        firstAt = contact;
                    }
                    continue;
                }
                if (sh.pierce) {
                    if (!hits) {
                        hits = new Set();
                        this.pierceHits.set(sh.id, hits);
                    }
                    hits.add(e.id);
                }
                this.damageEnemy(e, sh.damage, false, sh.x, sh.y);
                this.signatureImpact(sh, e);
            }
            if (first) {
                sh.x = ox + (sh.x - ox) * firstAt;
                sh.y = oy + (sh.y - oy) * firstAt;
                this.damageEnemy(first, sh.damage, false, sh.x, sh.y);
                this.signatureImpact(sh, first);
                alive = false;
            }
            if (alive)
                keep.push(sh);
            else {
                this.pierceHits.delete(sh.id);
                this.shotEffects.delete(sh.id);
            }
        }
        s.shots = keep;
    }
    updatePickups(g) {
        const s = this.state, p = s.player;
        s.pickups = s.pickups.filter(it => {
            it.age += g;
            const dx = p.x - it.x, dy = p.y - it.y, d = Math.hypot(dx, dy);
            if (it.magnet || d < 200) {
                it.magnet = true;
                const sp = Math.min(1700, 650 + it.age * 900), step = Math.min(d, sp * g);
                if (d > 0) {
                    it.x += dx / d * step;
                    it.y += dy / d * step;
                }
            }
            else {
                it.x -= 90 * g;
                it.y += Math.sin(it.age * 3) * 24 * g;
            }
            if (d < 36) {
                this.collect(it);
                return false;
            }
            return it.age < 16 && it.x > -60;
        });
    }
    collect(it) {
        const s = this.state, p = s.player;
        if (it.kind === 'gold') {
            this.addScore(60 + 20 * s.stage);
            this.event({ kind: 'pickup', x: it.x, y: it.y, enemy: undefined, value: 60 + 20 * s.stage });
            return;
        }
        let text = '';
        if (it.kind === 'power') {
            if (p.power < 4) {
                p.power++;
                text = `사격 강화 ${p.power}단`;
            }
            else {
                this.addScore(5000);
                text = '+5,000';
            }
        }
        else if (it.kind === 'gauge') {
            this.gainGauge(35);
            text = '필살 게이지 +35';
        }
        else {
            p.hp = Math.min(9, p.hp + 1);
            p.maxHp = Math.max(p.maxHp, p.hp);
            text = '목숨 +1';
        }
        this.event({ kind: 'pickup', x: it.x, y: it.y, text, big: true });
    }
    step(dt, input = NO_INPUT) {
        const s = this.state;
        if (s.phase !== 'playing' || !Number.isFinite(dt) || dt <= 0)
            return;
        dt = Math.min(dt, .05);
        if (s.hitstop > 0) {
            s.hitstop = Math.max(0, s.hitstop - dt);
            return;
        }
        s.time += dt;
        const pg = dt * (s.slow > 0 ? .33 : 1), g = pg * this.tempo;
        s.slow = Math.max(0, s.slow - dt);
        s.rush = Math.max(0, s.rush - pg * (s.bossActive || s.clearTimer > 0 || s.transition > 0 ? .012 : .03));
        s.comboTimer = Math.max(0, s.comboTimer - pg);
        if (s.comboTimer === 0)
            s.combo = 0;
        const playerStartX = s.player.x, playerStartY = s.player.y;
        this.updatePlayer(dt, pg, input);
        if (s.phase !== 'playing')
            return;
        this.updateStage(g, dt);
        if (s.phase !== 'playing')
            return;
        this.updateEnemies(g);
        if (s.phase !== 'playing')
            return;
        this.updateBullets(g, playerStartX, playerStartY);
        this.updateLasers(g);
        this.updateShots(pg);
        this.updatePickups(pg);
        this.flushClears();
    }
}
exports.Engine = Engine;
},
"renderer":function(exports,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GameRenderer = void 0;
const THREE = __THREE;
const types_1 = __r("types");
const stages_1 = __r("stages");
const engine_1 = __r("engine");
const progression_1 = __r("progression");
const H = types_1.HEIGHT, TAU = Math.PI * 2, S = types_1.HEIGHT / 900;
const Y = (y) => H - y;
const colorCache = new Map();
const col = (hex) => { let c = colorCache.get(hex); if (!c) {
    c = new THREE.Color(hex);
    colorCache.set(hex, c);
} return c; };
const tmpColor = new THREE.Color();
const WHITE = col('#ffffff');
function canvasTexture(w, h, draw, repeat = false) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    draw(canvas.getContext('2d'));
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    if (repeat) {
        t.wrapS = THREE.RepeatWrapping;
    }
    return t;
}
function inkedSprite(original, rim) {
    const img = original.image;
    const width = img.naturalWidth, height = img.naturalHeight;
    const tex = canvasTexture(width, height, c => {
        const edge = Math.max(2, Math.round(height * .009));
        c.drawImage(img, 0, 0);
        c.globalCompositeOperation = 'source-in';
        c.fillStyle = rim;
        c.fillRect(0, 0, width, height);
        c.globalCompositeOperation = 'source-over';
        const mask = document.createElement('canvas');
        mask.width = width;
        mask.height = height;
        mask.getContext('2d').drawImage(c.canvas, 0, 0);
        c.clearRect(0, 0, width, height);
        c.shadowColor = '#182031';
        c.shadowBlur = edge * 1.4;
        c.drawImage(mask, -edge, -edge * .7);
        c.shadowBlur = 0;
        c.drawImage(img, 0, 0);
    });
    tex.anisotropy = original.anisotropy;
    original.dispose();
    return tex;
}
function ellipse(c, x, y, rx, ry, fill, stroke, width = 2) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, TAU);
    c.fillStyle = fill;
    c.fill();
    if (stroke) {
        c.strokeStyle = stroke;
        c.lineWidth = width;
        c.stroke();
    }
}
function poly(c, pts, fill) { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fillStyle = fill; c.fill(); }
function radial(c, x, y, r, stops) { const g = c.createRadialGradient(x, y, 0, x, y, r); for (const [o, s] of stops)
    g.addColorStop(o, s); return g; }
function seeded(seed) { let a = seed >>> 0; return () => { a += 0x6D2B79F5; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function ridge(w, base, waves) { return (x) => base + waves.reduce((s, [k, a, p]) => s + Math.sin(x / w * TAU * k + p) * a, 0); }
function fillRidge(c, w, h, f, fill) {
    c.beginPath();
    c.moveTo(0, h);
    for (let x = 0; x <= w; x += 8)
        c.lineTo(x, f(x));
    c.lineTo(w, h);
    c.closePath();
    c.fillStyle = fill;
    c.fill();
}
function wrapDraw(w, x, draw) { draw(x); if (x < 260)
    draw(x + w); if (x > w - 260)
    draw(x - w); }
function pagoda(c, x, y, s, fill, glow) {
    for (let i = 0; i < 4; i++) {
        const ww = (70 - i * 12) * s, yy = y - i * 34 * s;
        poly(c, [[x - ww, yy], [x + ww, yy], [x + ww * .7, yy - 12 * s], [x - ww * .7, yy - 12 * s]], fill);
        c.fillStyle = fill;
        c.fillRect(x - ww * .45, yy - 34 * s, ww * .9, 24 * s);
        if (glow) {
            c.fillStyle = glow;
            c.fillRect(x - ww * .2, yy - 28 * s, ww * .4, 10 * s);
        }
    }
    poly(c, [[x - 4 * s, y - 150 * s], [x + 4 * s, y - 150 * s], [x, y - 185 * s]], fill);
}
function pine(c, x, y, s, fill, snow) {
    c.fillStyle = fill;
    c.fillRect(x - 3 * s, y - 20 * s, 6 * s, 22 * s);
    for (let i = 0; i < 4; i++) {
        const ww = (30 - i * 6) * s, yy = y - 14 * s - i * 20 * s;
        poly(c, [[x - ww, yy], [x + ww, yy], [x, yy - 30 * s]], fill);
        if (snow)
            poly(c, [[x - ww * .55, yy - 12 * s], [x + ww * .55, yy - 12 * s], [x, yy - 30 * s]], snow);
    }
}
function cloudBank(c, w, f, r, shade, light, size) {
    for (let x = -40; x < w + 40; x += size * .55) {
        const y = f(x), rr = size * (.6 + r() * .5);
        ellipse(c, x, y + rr * .25, rr, rr * .8, shade);
    }
    for (let x = -40; x < w + 40; x += size * .55) {
        const y = f(x), rr = size * (.5 + r() * .45);
        ellipse(c, x, y, rr, rr * .75, light);
    }
}
function paintLayer(st, layer, w, h) {
    const r = seeded(st.name.length * 97 + (layer === 'far' ? 1 : layer === 'mid' ? 2 : 3) * 31);
    return c => {
        const t0 = st.terrain, t = t0 === 'bamboo' || t0 === 'night' ? 'valley' : t0 === 'underworld' ? 'storm' : t0;
        if (layer === 'far') {
            if (t === 'clouds') {
                cloudBank(c, w, ridge(w, h * .55, [[2, 40, 1], [5, 22, 2], [9, 10, .4]]), r, st.mid, st.far, 90);
                return;
            }
            if (t === 'storm') {
                cloudBank(c, w, ridge(w, h * .5, [[3, 50, .3], [7, 24, 1]]), r, '#1a1430', st.far, 110);
                for (let i = 0; i < 6; i++) {
                    const x = r() * w;
                    wrapDraw(w, x, x => { c.strokeStyle = '#ffe58a33'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, h * .3); for (let k = 1; k < 6; k++)
                        c.lineTo(x + (r() - .5) * 40, h * .3 + k * 22); c.stroke(); });
                }
                return;
            }
            const f = ridge(w, h * .5, t === 'snow' ? [[3, 70, .2], [7, 35, 1.3], [13, 14, 2]] : [[2, 55, .5], [5, 30, 1.7], [11, 12, .9]]);
            if (t === 'snow') {
                c.beginPath();
                c.moveTo(0, h);
                for (let x = 0; x <= w; x += 6) {
                    const y = f(x) - Math.abs(Math.sin(x / w * TAU * 9)) * 60;
                    c.lineTo(x, y);
                }
                c.lineTo(w, h);
                c.closePath();
                c.fillStyle = st.far;
                c.fill();
                c.save();
                c.clip();
                c.globalAlpha = .85;
                for (let x = 0; x <= w; x += 6) {
                    const y = f(x) - Math.abs(Math.sin(x / w * TAU * 9)) * 60;
                    c.fillStyle = '#f4f8ff';
                    c.fillRect(x, y, 6, 26 + Math.sin(x * .05) * 8);
                }
                c.restore();
                return;
            }
            fillRidge(c, w, h, f, st.far);
            if (t === 'forge') {
                for (let i = 0; i < 26; i++) {
                    const x = r() * w, bw = 30 + r() * 60, bh = 60 + r() * 150;
                    wrapDraw(w, x, x => { c.fillStyle = st.far; c.fillRect(x, f(x) - bh + 20, bw, bh); c.fillStyle = st.light + 'aa'; for (let k = 0; k < 6; k++)
                        c.fillRect(x + 6 + r() * (bw - 12), f(x) - bh + 30 + r() * (bh - 30), 4, 6); });
                }
            }
            else
                for (let i = 0; i < 3; i++) {
                    const x = r() * w;
                    wrapDraw(w, x, x => pagoda(c, x, f(x) + 10, .8, st.far));
                }
        }
        else if (layer === 'mid') {
            if (t === 'clouds') {
                cloudBank(c, w, ridge(w, h * .6, [[3, 35, .8], [8, 15, 2]]), r, st.near, st.mid, 70);
                for (let i = 0; i < 3; i++) {
                    const x = r() * w, y = h * .3 + r() * h * .2;
                    wrapDraw(w, x, x => { poly(c, [[x - 90, y], [x + 90, y], [x + 40, y + 70], [x - 30, y + 90]], '#6f7f99'); ellipse(c, x, y, 92, 18, '#9fc39a'); pagoda(c, x, y - 4, .4, '#55627a'); });
                }
                return;
            }
            if (t === 'storm') {
                const f = ridge(w, h * .75, [[2, 30, .2], [6, 14, 1]]);
                cloudBank(c, w, f, r, '#0c0a19', st.mid, 64);
                for (let i = 0; i < 4; i++) {
                    const x = r() * w;
                    wrapDraw(w, x, x => pagoda(c, x, f(x) - 20, .9 + r() * .4, '#1b1636', '#ffd84a99'));
                }
                return;
            }
            const f = ridge(w, h * .62, [[3, 40, .1], [7, 22, 2.2], [17, 8, .3]]);
            fillRidge(c, w, h, f, st.mid);
            if (t === 'forge') {
                for (let i = 0; i < 10; i++) {
                    const x = r() * w, bh = 110 + r() * 120;
                    wrapDraw(w, x, x => { c.fillStyle = st.mid; c.fillRect(x - 40, f(x) - bh, 80, bh + 20); c.fillRect(x - 12, f(x) - bh - 90, 24, 90); c.fillStyle = radial(c, x, f(x) - bh + 30, 60, [[0, st.accent + 'cc'], [1, st.accent + '00']]); c.fillRect(x - 60, f(x) - bh - 30, 120, 120); });
                }
            }
            else
                for (let x = 10; x < w; x += 46 + r() * 60)
                    pine(c, x, f(x) + 6, .9 + r() * .7, st.mid, t === 'snow' ? '#eef4ff' : undefined);
            if (t0 === 'valley')
                for (let i = 0; i < 2; i++) {
                    const x = r() * w;
                    wrapDraw(w, x, x => { const y = f(x); c.fillStyle = '#5a2a2a'; c.fillRect(x - 44, y - 104, 9, 104); c.fillRect(x + 35, y - 104, 9, 104); c.fillRect(x - 50, y - 104, 100, 6); c.fillRect(x - 50, y - 80, 100, 5); for (let k = -36; k <= 36; k += 8)
                        c.fillRect(x + k, y - 118, 2, 38); ellipse(c, x, y - 92, 7, 7, '#6e3030'); });
                }
        }
        else {
            const f = ridge(w, h * .55, [[4, 26, .4], [9, 12, 1.1], [23, 5, 2]]);
            if (t === 'clouds' || t === 'storm') {
                cloudBank(c, w, f, r, t === 'storm' ? '#06050c' : st.mid, st.near, 58);
                if (t === 'storm') {
                    c.globalAlpha = .6;
                    for (let x = 0; x < w; x += 12) {
                        c.fillStyle = st.accent + '55';
                        c.fillRect(x, f(x) - 30, 10, 2);
                    }
                    c.globalAlpha = 1;
                }
                return;
            }
            fillRidge(c, w, h, f, st.near);
            if (t === 'snow') {
                c.save();
                c.beginPath();
                c.moveTo(0, h);
                for (let x = 0; x <= w; x += 8)
                    c.lineTo(x, f(x));
                c.lineTo(w, h);
                c.closePath();
                c.clip();
                for (let x = 0; x <= w; x += 8) {
                    c.fillStyle = '#e7eefb';
                    c.fillRect(x, f(x) - 2, 8, 14);
                }
                c.restore();
            }
            if (t === 'forge') {
                c.strokeStyle = st.accent + '88';
                c.lineWidth = 3;
                for (let x = 0; x < w; x += 140) {
                    c.beginPath();
                    c.moveTo(x, f(x) + 30);
                    c.lineTo(x + 70, h);
                    c.stroke();
                }
                c.fillStyle = st.accent + '55';
                for (let x = 0; x < w; x += 6)
                    c.fillRect(x, f(x) + 2, 6, 3);
            }
            for (let i = 0; i < 7; i++) {
                const x = r() * w, s = 1.3 + r() * 1.2;
                wrapDraw(w, x, x => { if (t === 'valley' || t === 'snow')
                    pine(c, x, f(x) + 8, s, st.near, t === 'snow' ? '#e7eefb' : undefined);
                else {
                    c.fillStyle = st.near;
                    c.fillRect(x - 14, f(x) - 90 * s, 28, 90 * s);
                    c.fillRect(x - 20, f(x) - 90 * s, 40, 8);
                } });
            }
            if (t0 === 'bamboo')
                for (let x = 0; x < w; x += 18 + r() * 26) {
                    const hh = h * (.5 + r() * .5), bw = 6 + r() * 6;
                    c.fillStyle = st.near;
                    c.fillRect(x, h - hh, bw, hh);
                    for (let y = h - hh + 20; y < h; y += 40 + r() * 20)
                        c.fillRect(x - 1, y, bw + 2, 3);
                }
        }
    };
}
const VERT = `attribute vec4 iColor;varying vec4 vC;varying vec2 vUv;void main(){vUv=uv;vC=iColor;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.0);}`;
const FRAG = `uniform sampler2D map;varying vec4 vC;varying vec2 vUv;void main(){vec4 t=texture2D(map,vUv);gl_FragColor=vec4(t.rgb*vC.rgb,t.a*vC.a);if(gl_FragColor.a<.003)discard;
#include <colorspace_fragment>
}`;
class Batch {
    cap;
    mesh;
    colors;
    attr;
    n = 0;
    constructor(scene, geo, tex, cap, order, additive) {
        this.cap = cap;
        const mat = new THREE.ShaderMaterial({ uniforms: { map: { value: tex } }, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthTest: false, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending });
        const own = geo.clone();
        this.colors = new Float32Array(cap * 4);
        this.attr = new THREE.InstancedBufferAttribute(this.colors, 4);
        this.attr.setUsage(THREE.DynamicDrawUsage);
        own.setAttribute('iColor', this.attr);
        this.mesh = new THREE.InstancedMesh(own, mat, cap);
        this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        this.mesh.frustumCulled = false;
        this.mesh.renderOrder = order;
        this.mesh.count = 0;
        scene.add(this.mesh);
    }
    push(x, y, w, h, angle, c, a = 1) {
        if (this.n >= this.cap)
            return;
        const m = this.mesh.instanceMatrix.array, o = this.n * 16, cs = Math.cos(-angle), sn = Math.sin(-angle);
        m[o] = w * cs;
        m[o + 1] = w * sn;
        m[o + 2] = 0;
        m[o + 3] = 0;
        m[o + 4] = -h * sn;
        m[o + 5] = h * cs;
        m[o + 6] = 0;
        m[o + 7] = 0;
        m[o + 8] = 0;
        m[o + 9] = 0;
        m[o + 10] = 1;
        m[o + 11] = 0;
        m[o + 12] = x;
        m[o + 13] = Y(y);
        m[o + 14] = 0;
        m[o + 15] = 1;
        const k = this.n * 4;
        this.colors[k] = c.r;
        this.colors[k + 1] = c.g;
        this.colors[k + 2] = c.b;
        this.colors[k + 3] = a;
        this.n++;
    }
    end() { this.mesh.count = this.n; this.mesh.instanceMatrix.needsUpdate = true; this.attr.needsUpdate = true; this.n = 0; }
}
const FALLBACK = { kite: ['drone', '#ffb6e6'], ember: ['drone', '#ffb070'], frost: ['wing', '#a8e6ff'], storm: ['drone', '#d6b6ff'],
    boss2: ['boss1', '#b9dcff'], boss3: ['boss1', '#ffb48a'], boss4: ['boss1', '#c8ecff'], boss5: ['boss1', '#e2cfff'], boss6: ['boss1', '#d8fff0'], boss7: ['boss1', '#ffd8a0'], boss8: ['boss1', '#bcd0ff'] };
class GameRenderer {
    host;
    renderer;
    scene = new THREE.Scene();
    camera = new THREE.OrthographicCamera(0, 1600, H, 0, -10, 10);
    geo = new THREE.PlaneGeometry(1, 1);
    worldW = 1600;
    cam = { l: 0, r: 1600, b: 0, t: H };
    heroTex = new Map();
    enemyTex = new Map();
    bgTex = new Map();
    enemyMeshes = new Map();
    hero;
    ghosts = [];
    ghostData = [];
    sky;
    bg;
    layers = {};
    fog;
    shade;
    flashQuad;
    fore;
    mandala;
    stageCache = new Map();
    b;
    particles = { spark: [], smoke: [], flash: [], ring: [], petal: [], streak: [] };
    bolts = [];
    later = [];
    shownStage = -1;
    scroll = 0;
    pace = .55;
    streakX = 0;
    shake = 0;
    flash = 0;
    flashColor = new THREE.Color('#ffffff');
    lightning = 0;
    elapsed = 0;
    lastPlayer = { x: 0, y: 0, vy: 0 };
    swings = [];
    wailAt = 0;
    lunge = 0;
    foreTimer = 3;
    foreX = -999;
    frameTimes = [];
    reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    showHitboxes = false;
    stabilizeForCapture() { this.flash = 0; this.shake = 0; this.lightning = 0; this.later = []; }
    texturePaths = [];
    constructor(host) {
        this.host = host;
        this.renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, powerPreference: 'high-performance' });
        this.renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
        this.renderer.outputColorSpace = THREE.SRGBColorSpace;
        this.renderer.setClearColor('#10131c');
        host.append(this.renderer.domElement);
        this.renderer.domElement.setAttribute('aria-label', '천뢰 전장');
        this.setup();
        new ResizeObserver(() => this.resize()).observe(host);
        this.resize();
    }
    mesh(tex, order, additive = false) {
        const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending });
        const m = new THREE.Mesh(this.geo, mat);
        m.renderOrder = order;
        m.frustumCulled = false;
        this.scene.add(m);
        return m;
    }
    setup() {
        const g = this.geo, s = this.scene;
        const glow = canvasTexture(64, 64, c => { c.fillStyle = radial(c, 32, 32, 32, [[0, '#ffffff'], [.18, '#ffffffee'], [.45, '#ffffff55'], [1, '#ffffff00']]); c.fillRect(0, 0, 64, 64); });
        const soft = canvasTexture(64, 64, c => { c.fillStyle = radial(c, 32, 32, 32, [[0, '#ffffffcc'], [.5, '#ffffff44'], [1, '#ffffff00']]); c.fillRect(0, 0, 64, 64); });
        const smoke = canvasTexture(64, 64, c => { c.fillStyle = radial(c, 32, 32, 32, [[0, '#ffffffaa'], [.6, '#ffffff44'], [1, '#ffffff00']]); c.fillRect(0, 0, 64, 64); });
        const ring = canvasTexture(128, 128, c => { c.strokeStyle = '#ffffff'; c.lineWidth = 5; c.beginPath(); c.arc(64, 64, 56, 0, TAU); c.stroke(); c.strokeStyle = '#ffffff55'; c.lineWidth = 14; c.stroke(); });
        const coreRound = canvasTexture(64, 64, c => {
            ellipse(c, 32, 32, 26, 26, '#b82046', '#291427', 4);
            ellipse(c, 32, 32, 19, 19, '#ff6655');
            ellipse(c, 29, 29, 11, 11, '#fff5ca');
        });
        const coreRice = canvasTexture(96, 48, c => {
            poly(c, [[1, 24], [47, 1], [95, 24], [47, 47]], '#47142b');
            poly(c, [[10, 24], [47, 7], [86, 24], [47, 40]], '#ff395f');
            poly(c, [[22, 24], [47, 14], [73, 24], [47, 33]], '#fff4d5');
        });
        const coreNeedle = canvasTexture(128, 40, c => {
            poly(c, [[1, 20], [85, 1], [127, 20], [85, 39]], '#35172b');
            poly(c, [[14, 20], [85, 6], [115, 20], [85, 33]], '#ff7248');
            ellipse(c, 68, 20, 9, 9, '#fff1cb');
        });
        const glowRound = canvasTexture(64, 64, c => { c.fillStyle = radial(c, 32, 32, 32, [[0, '#ffffff'], [.42, '#ffffffee'], [.6, '#ffffff77'], [1, '#ffffff00']]); c.fillRect(0, 0, 64, 64); });
        const glowLong = canvasTexture(128, 64, c => { c.scale(2, 1); c.fillStyle = radial(c, 32, 32, 32, [[0, '#ffffff'], [.42, '#ffffffee'], [.62, '#ffffff66'], [1, '#ffffff00']]); c.fillRect(0, 0, 64, 64); });
        const streak = canvasTexture(128, 16, c => { const gr = c.createLinearGradient(0, 0, 128, 0); gr.addColorStop(0, '#ffffff00'); gr.addColorStop(.7, '#ffffffaa'); gr.addColorStop(1, '#ffffff'); c.fillStyle = gr; c.fillRect(0, 5, 128, 6); });
        const sight = canvasTexture(32, 32, c => {
            poly(c, [[3, 1], [14, 1], [29, 16], [14, 31], [3, 31], [17, 16]], '#342033');
            poly(c, [[7, 4], [13, 4], [25, 16], [13, 28], [7, 28], [20, 16]], '#ffefab');
        });
        const beamGlow = canvasTexture(16, 128, c => { const gr = c.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, '#ffffff00'); gr.addColorStop(.3, '#ffffff55'); gr.addColorStop(.5, '#ffffffff'); gr.addColorStop(.7, '#ffffff55'); gr.addColorStop(1, '#ffffff00'); c.fillStyle = gr; c.fillRect(0, 0, 16, 128); });
        const beamCore = canvasTexture(16, 64, c => { const gr = c.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, '#ffffff00'); gr.addColorStop(.12, '#ffffffff'); gr.addColorStop(.88, '#ffffffff'); gr.addColorStop(1, '#ffffff00'); c.fillStyle = gr; c.fillRect(0, 0, 16, 64); });
        const petal = canvasTexture(64, 64, c => { poly(c, [[4, 34], [16, 13], [38, 9], [60, 30], [39, 53], [18, 50]], '#ffffff'); c.strokeStyle = '#ffd9e0'; c.beginPath(); c.moveTo(7, 34); c.quadraticCurveTo(32, 25, 57, 29); c.stroke(); });
        const petalShot = canvasTexture(120, 48, c => {
            poly(c, [[1, 37], [32, 23], [18, 16], [66, 11], [116, 3], [88, 30], [38, 39], [50, 29]], '#10313d');
            poly(c, [[12, 33], [52, 21], [35, 17], [105, 8], [84, 25], [45, 33], [59, 23]], '#55e4f2');
            poly(c, [[44, 19], [98, 11], [78, 21], [52, 24], [62, 18]], '#f4ffff');
        });
        const boltShot = canvasTexture(128, 40, c => {
            poly(c, [[2, 20], [31, 12], [24, 8], [98, 6], [125, 20], [98, 34], [24, 32], [32, 26]], '#142e39');
            poly(c, [[13, 20], [51, 14], [38, 11], [95, 10], [116, 20], [95, 29], [38, 28], [51, 24]], '#54dbeb');
            poly(c, [[42, 20], [97, 15], [110, 20], [95, 23]], '#f3ffff');
        });
        const spiritShot = canvasTexture(80, 64, c => {
            c.beginPath();
            c.moveTo(3, 49);
            c.quadraticCurveTo(20, 50, 25, 25);
            c.quadraticCurveTo(30, 12, 46, 23);
            c.quadraticCurveTo(57, 25, 60, 8);
            c.bezierCurveTo(88, 26, 68, 52, 48, 53);
            c.quadraticCurveTo(31, 50, 3, 49);
            c.fillStyle = '#1a2659';
            c.fill();
            c.strokeStyle = '#9af5ff';
            c.lineWidth = 3;
            c.stroke();
            ellipse(c, 51, 36, 12, 9, '#aeafff');
            ellipse(c, 55, 34, 5, 4, '#fff');
        });
        const wave = canvasTexture(96, 96, c => {
            c.beginPath();
            c.moveTo(15, 2);
            c.quadraticCurveTo(124, 43, 14, 94);
            c.quadraticCurveTo(77, 45, 15, 2);
            c.fillStyle = '#adf9fc';
            c.fill();
            c.strokeStyle = '#163a49';
            c.lineWidth = 4;
            c.stroke();
            c.beginPath();
            c.moveTo(40, 20);
            c.quadraticCurveTo(82, 46, 40, 75);
            c.strokeStyle = '#fff';
            c.lineWidth = 3;
            c.stroke();
        });
        const coin = canvasTexture(64, 64, c => { ellipse(c, 32, 32, 24, 24, '#f2c35a', '#5a3d1c', 4); ellipse(c, 32, 32, 15, 15, '#ffe39a'); poly(c, [[32, 20], [44, 32], [32, 44], [20, 32]], '#b77b2d'); });
        const power = canvasTexture(96, 96, c => { poly(c, [[48, 5], [85, 26], [85, 68], [48, 91], [11, 68], [11, 26]], '#ff8a57'); poly(c, [[48, 14], [77, 30], [77, 64], [48, 82], [19, 64], [19, 30]], '#ffe1a0'); c.font = 'bold 40px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#7a2d1c'; c.fillText('힘', 48, 62); });
        const gauge = canvasTexture(96, 96, c => { ellipse(c, 48, 48, 40, 40, radial(c, 48, 48, 42, [[0, '#ffffff'], [.4, '#8fe9ff'], [1, '#2a6fd6']]), '#e6fbff', 4); c.font = 'bold 38px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#103a6b'; c.fillText('필', 48, 61); });
        const life = canvasTexture(96, 96, c => { poly(c, [[48, 8], [88, 48], [48, 88], [8, 48]], '#5ff0a8'); poly(c, [[48, 22], [74, 48], [48, 74], [22, 48]], '#e8fff2'); });
        const flower = canvasTexture(256, 256, c => { c.translate(128, 128); for (let i = 0; i < 8; i++) {
            c.save();
            c.rotate(i / 8 * TAU);
            c.beginPath();
            c.moveTo(0, 10);
            c.bezierCurveTo(-60, 40, -40, 110, 0, 120);
            c.bezierCurveTo(40, 110, 60, 40, 0, 10);
            c.fillStyle = '#ffffff55';
            c.fill();
            c.strokeStyle = '#ffffffcc';
            c.lineWidth = 3;
            c.stroke();
            c.restore();
        } ellipse(c, 0, 0, 22, 22, '#ffffffee'); });
        const mandala = canvasTexture(1024, 1024, c => { c.translate(512, 512); for (let i = 0; i < 12; i++) {
            c.save();
            c.rotate(i / 12 * TAU);
            c.beginPath();
            c.moveTo(0, 25);
            c.bezierCurveTo(-180, 100, -110, 330, 0, 490);
            c.bezierCurveTo(110, 330, 180, 100, 0, 25);
            c.fillStyle = '#ffffff12';
            c.fill();
            c.strokeStyle = '#ffffffaa';
            c.lineWidth = 4;
            c.stroke();
            c.restore();
        } for (const r of [150, 270, 300])
            ellipse(c, 0, 0, r, r, '#00000000', '#ffffff77', 3); });
        const coreDot = canvasTexture(64, 64, c => { ellipse(c, 32, 32, 26, 26, '#ffffff', '#10131c', 5); });
        const coreRing = canvasTexture(128, 128, c => { c.strokeStyle = '#ffffff'; c.lineWidth = 6; for (let i = 0; i < 4; i++) {
            c.beginPath();
            c.arc(64, 64, 52, i * TAU / 4 + .25, i * TAU / 4 + TAU / 4 - .25);
            c.stroke();
        } });
        const hitRing = canvasTexture(128, 128, c => { c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.beginPath(); c.arc(64, 64, 61, 0, TAU); c.stroke(); });
        const arrow = canvasTexture(128, 24, c => {
            poly(c, [[1, 1], [23, 8], [91, 8], [84, 1], [126, 12], [84, 23], [91, 16], [23, 16], [1, 23], [9, 12]], '#123744');
            poly(c, [[6, 4], [24, 10], [98, 10], [93, 6], [117, 12], [93, 18], [98, 14], [24, 14], [6, 20], [14, 12]], '#8af1ef');
        });
        const slash = canvasTexture(256, 256, c => { c.beginPath(); c.arc(70, 128, 118, -1.2, 1.2); c.arc(36, 128, 104, 1.02, -1.02, true); c.closePath(); const gr = c.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, '#ffffff00'); gr.addColorStop(.5, '#ffffff88'); gr.addColorStop(1, '#ffffff'); c.fillStyle = gr; c.fill(); });
        this.b = {
            streak: new Batch(s, g, streak, 90, -5, true),
            band: new Batch(s, g, canvasTexture(8, 8, c => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, 8, 8); }), 12, 4, false),
            weatherBack: new Batch(s, g, soft, 160, -9, true),
            petalW: new Batch(s, g, petal, 120, -3, false),
            pickups: new Batch(s, g, coin, 320, 5, false), power: new Batch(s, g, power, 40, 5, false), gauge: new Batch(s, g, gauge, 40, 5, false), life: new Batch(s, g, life, 20, 5, false),
            smoke: new Batch(s, g, smoke, 240, 7, false),
            spiritShot: new Batch(s, g, spiritShot, 700, 10, false), shotPetal: new Batch(s, g, petalShot, 600, 10, false), shotBolt: new Batch(s, g, boltShot, 400, 10, false), shotWave: new Batch(s, g, wave, 300, 10, false), shotGlow: new Batch(s, g, glow, 400, 10, true),
            laserSight: new Batch(s, g, sight, 320, 14, false), laserGlow: new Batch(s, g, beamGlow, 60, 13, true), laserCore: new Batch(s, g, beamCore, 60, 14, false),
            bGlowRound: new Batch(s, g, glowRound, 1500, 15, false), bGlowLong: new Batch(s, g, glowLong, 1500, 15, false),
            bRound: new Batch(s, g, coreRound, 1500, 16, false), bRice: new Batch(s, g, coreRice, 1500, 16, false), bNeedle: new Batch(s, g, coreNeedle, 1500, 16, false),
            spark: new Batch(s, g, glow, 900, 18, true), flash: new Batch(s, g, glow, 120, 18, true), ring: new Batch(s, g, ring, 90, 19, true), petal: new Batch(s, g, petal, 400, 20, true),
            bloom: new Batch(s, g, flower, 40, 20, true), bolt: new Batch(s, g, beamGlow, 400, 21, true), boltCore: new Batch(s, g, beamCore, 400, 21, true),
            ultBeamGlow: new Batch(s, g, beamGlow, 6, 20, true), ultBeamCore: new Batch(s, g, beamCore, 4, 20, true),
            coreGlow: new Batch(s, g, soft, 2, 23, true), coreRing: new Batch(s, g, coreRing, 2, 24, true), coreDot: new Batch(s, g, coreDot, 2, 25, false), grazeRing: new Batch(s, g, hitRing, 2, 23, true),
            debug: new Batch(s, g, hitRing, 900, 40, false),
            slash: new Batch(s, g, slash, 40, 21, true), slashCore: new Batch(s, g, slash, 40, 22, true), shotArrow: new Batch(s, g, arrow, 700, 10, false),
        };
        for (const hero of types_1.HEROES) {
            const support = canvasTexture(128, 128, c => {
                c.lineCap = 'round';
                c.lineJoin = 'round';
                const light = hero.glow, ink = '#152033';
                if (hero.id === 'rin') {
                    for (let i = 0; i < 7; i++) {
                        const a = -1.3 + i * .34;
                        c.save();
                        c.translate(34, 75);
                        c.rotate(a);
                        poly(c, [[0, 0], [57, -19], [78, -9], [83, 5], [57, 17]], hero.color);
                        c.strokeStyle = light;
                        c.lineWidth = 3;
                        c.beginPath();
                        c.moveTo(3, 0);
                        c.lineTo(77, 0);
                        c.stroke();
                        c.restore();
                    }
                    ellipse(c, 34, 75, 9, 9, light, ink, 3);
                }
                else if (hero.id === 'golem') {
                    poly(c, [[20, 35], [52, 22], [74, 32], [72, 96], [38, 104], [20, 84]], '#596c7c');
                    poly(c, [[45, 42], [113, 42], [119, 53], [111, 67], [45, 67]], hero.color);
                    poly(c, [[43, 75], [103, 75], [112, 86], [103, 96], [43, 96]], light);
                    c.strokeStyle = ink;
                    c.lineWidth = 5;
                    c.strokeRect(55, 45, 48, 18);
                    ellipse(c, 34, 60, 10, 14, light, hero.color, 4);
                }
                else if (hero.id === 'ryu') {
                    poly(c, [[16, 57], [28, 27], [83, 28], [107, 52], [98, 85], [66, 103], [24, 88]], '#765338');
                    for (let i = 0; i < 4; i++)
                        ellipse(c, 30 + i * 20, 45, 10, 16, hero.color, light, 3);
                    poly(c, [[38, 69], [64, 52], [55, 72], [82, 67], [51, 98], [57, 78]], light);
                }
                else if (hero.id === 'hanui') {
                    c.strokeStyle = hero.color;
                    c.lineWidth = 10;
                    c.beginPath();
                    c.moveTo(35, 18);
                    c.bezierCurveTo(96, 25, 98, 102, 35, 110);
                    c.stroke();
                    c.strokeStyle = light;
                    c.lineWidth = 3;
                    c.beginPath();
                    c.moveTo(35, 18);
                    c.lineTo(53, 64);
                    c.lineTo(35, 110);
                    c.stroke();
                    c.lineWidth = 5;
                    c.beginPath();
                    c.moveTo(15, 64);
                    c.lineTo(113, 64);
                    c.stroke();
                    poly(c, [[120, 64], [97, 51], [103, 64], [97, 77]], hero.color);
                }
                else {
                    c.beginPath();
                    c.moveTo(68, 10);
                    c.bezierCurveTo(23, 42, 34, 45, 20, 69);
                    c.bezierCurveTo(11, 107, 95, 124, 108, 79);
                    c.bezierCurveTo(120, 53, 75, 48, 90, 28);
                    c.bezierCurveTo(67, 41, 60, 45, 68, 10);
                    c.fillStyle = hero.color;
                    c.fill();
                    ellipse(c, 65, 77, 26, 29, light);
                    ellipse(c, 56, 73, 5, 7, ink);
                    ellipse(c, 77, 73, 5, 7, ink);
                    poly(c, [[58, 89], [68, 84], [77, 89], [73, 101], [64, 96], [56, 102]], hero.color);
                }
            });
            this.b[`support-${hero.id}`] = new Batch(s, g, support, 4, 9, false);
        }
        const marker = canvasTexture(160, 48, c => { poly(c, [[0, 10], [12, 0], [148, 0], [160, 10], [160, 38], [148, 48], [12, 48], [0, 38]], '#17202bed'); c.strokeStyle = '#ffd996'; c.lineWidth = 3; c.strokeRect(3, 3, 154, 42); c.fillStyle = '#ffe6ae'; c.font = 'bold 25px sans-serif'; c.textAlign = 'center'; c.fillText('발사원', 80, 33); });
        const bar = canvasTexture(8, 8, c => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, 8, 8); });
        for (const side of ['up', 'down']) {
            const label = canvasTexture(256, 72, c => {
                c.fillStyle = '#102630ee';
                c.fillRect(0, 0, 256, 72);
                c.strokeStyle = '#a8ffdd';
                c.lineWidth = 3;
                c.strokeRect(2, 2, 252, 68);
                const points = side === 'up' ? [[24, 12], [8, 31], [18, 31], [18, 56], [30, 56], [30, 31], [40, 31]] : [[24, 56], [8, 37], [18, 37], [18, 12], [30, 12], [30, 37], [40, 37]];
                poly(c, points, '#eafff7');
                c.fillStyle = '#eafff7';
                c.font = 'bold 26px sans-serif';
                c.textBaseline = 'middle';
                c.fillText(side === 'up' ? '위로 피하기' : '아래로 피하기', 53, 36);
            });
            this.b[`escape-${side}`] = new Batch(s, g, label, 2, 20, false);
        }
        this.b.escapeBand = new Batch(s, g, bar, 6, 4, false);
        this.b.sourceMarker = new Batch(s, g, marker, 40, 17, false);
        this.b.sourceHealth = new Batch(s, g, bar, 80, 17, false);
        this.b.muzzleIris = new Batch(s, g, coreRing, 64, 10, false);
        this.b.muzzleLight = new Batch(s, g, glow, 64, 11, true);
        this.b.awakeningHalo = new Batch(s, g, coreRing, 4, 8, true);
        this.sky = this.mesh(null, -20);
        this.bg = this.mesh(null, -18);
        this.layers.far = this.mesh(null, -16);
        this.layers.mid = this.mesh(null, -12);
        this.layers.near = this.mesh(null, -8);
        const fog = canvasTexture(4, 256, c => { const gr = c.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#ffffff00'); gr.addColorStop(.7, '#ffffff55'); gr.addColorStop(1, '#ffffffaa'); c.fillStyle = gr; c.fillRect(0, 0, 4, 256); });
        this.fog = this.mesh(fog, -14);
        this.shade = this.mesh(canvasTexture(4, 4, c => { c.fillStyle = '#fff'; c.fillRect(0, 0, 4, 4); }), 22);
        this.shade.material.color.set('#05040c');
        this.flashQuad = this.mesh(this.shade.material.map, 30, true);
        this.mandala = this.mesh(mandala, 19, true);
        this.mandala.visible = false;
        const fore = canvasTexture(256, 1024, c => {
            c.filter = 'blur(10px)';
            c.fillStyle = '#ffffff';
            poly(c, [[96, 1040], [104, 600], [92, 300], [110, -20], [150, -20], [160, 320], [150, 620], [170, 1040]], '#ffffff');
            for (const [y, d] of [[240, 1], [420, -1], [610, 1]]) {
                c.beginPath();
                c.moveTo(128, y);
                c.quadraticCurveTo(128 + d * 70, y - 30, 128 + d * 130, y - 70);
                c.lineWidth = 16;
                c.strokeStyle = '#ffffff';
                c.stroke();
                ellipse(c, 128 + d * 140, y - 80, 60, 26, '#ffffff');
            }
        });
        this.fore = this.mesh(fore, -2);
        this.fore.visible = false;
        this.hero = this.mesh(null, 12);
        this.hero.visible = false;
        for (let i = 0; i < 6; i++) {
            const m = this.mesh(null, 11, true);
            m.visible = false;
            this.ghosts.push(m);
        }
    }
    async load(onProgress) {
        const loader = new THREE.TextureLoader(), base = `${"./"}assets/`;
        const kinds = Object.keys(types_1.ENEMIES);
        const backgrounds = [...new Set(stages_1.STAGES.map(s => s.bg).filter(Boolean))];
        const total = types_1.HEROES.length + kinds.length + backgrounds.length;
        let done = 0;
        const tick = () => onProgress(++done / total);
        const get = async (file) => { const t = await loader.loadAsync(base + file); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; this.texturePaths.push(base + file); return t; };
        const required = types_1.HEROES.map(async (h) => { this.heroTex.set(h.id, inkedSprite(await get(h.asset), '#ffdda5')); tick(); });
        const optional = [
            ...kinds.map(async (k) => { try {
                this.enemyTex.set(k, { tex: inkedSprite(await get(types_1.ENEMIES[k].asset), '#dfb780'), tint: '#ffffff' });
            }
            catch { } tick(); }),
            ...backgrounds.map(async (f) => { try {
                const t = await get(f);
                t.wrapS = THREE.MirroredRepeatWrapping;
                this.bgTex.set(f, t);
            }
            catch { } tick(); }),
        ];
        await Promise.all([...required, ...optional]);
        for (const k of kinds)
            if (!this.enemyTex.has(k)) {
                const fb = FALLBACK[k];
                const src = fb && this.enemyTex.get(fb[0]);
                if (src)
                    this.enemyTex.set(k, { tex: src.tex, tint: fb[1] });
            }
        if (!this.enemyTex.has('boss1'))
            throw new Error('필수 원화를 불러오지 못했습니다.');
        this.shownStage = -1;
    }
    setWorld(w) { this.worldW = w; this.resize(); }
    resize() {
        const r = this.host.getBoundingClientRect();
        if (!r.width || !r.height)
            return;
        this.renderer.setSize(r.width, r.height, false);
        const A = r.width / r.height, W = this.worldW;
        if (A >= W / H) {
            const vw = H * A;
            this.cam = { l: W / 2 - vw / 2, r: W / 2 + vw / 2, b: 0, t: H };
        }
        else {
            const vh = W / A;
            this.cam = { l: 0, r: W, b: H / 2 - vh / 2, t: H / 2 + vh / 2 };
        }
        this.camera.left = this.cam.l;
        this.camera.right = this.cam.r;
        this.camera.bottom = this.cam.b;
        this.camera.top = this.cam.t;
        this.camera.updateProjectionMatrix();
    }
    toWorld(clientX, clientY) { const r = this.host.getBoundingClientRect(); const x = this.cam.l + (clientX - r.left) / r.width * (this.cam.r - this.cam.l); const y3 = this.cam.t - (clientY - r.top) / r.height * (this.cam.t - this.cam.b); return { x, y: H - y3 }; }
    toScreen(x, y) { return { left: (x - this.cam.l) / (this.cam.r - this.cam.l), top: (this.cam.t - Y(y)) / (this.cam.t - this.cam.b) }; }
    worldPerPixel() { const r = this.host.getBoundingClientRect(); return (this.cam.r - this.cam.l) / Math.max(1, r.width); }
    heroTexture(id) { return this.heroTex.get(id); }
    stageTextures(i) {
        let t = this.stageCache.get(i);
        if (t)
            return t;
        const st = stages_1.STAGES[i];
        const sky = canvasTexture(4, 512, c => { const gr = c.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, st.sky[2]); gr.addColorStop(.55, st.sky[1]); gr.addColorStop(1, st.sky[0]); c.fillStyle = gr; c.fillRect(0, 0, 4, 512); });
        t = { sky, far: canvasTexture(2048, 512, paintLayer(st, 'far', 2048, 512), true), mid: canvasTexture(2048, 420, paintLayer(st, 'mid', 2048, 420), true), near: canvasTexture(2048, 300, paintLayer(st, 'near', 2048, 300), true) };
        this.stageCache.set(i, t);
        return t;
    }
    applyStage(i) {
        const st = stages_1.STAGES[i], t = this.stageTextures(i);
        this.sky.material.map = t.sky;
        this.sky.material.needsUpdate = true;
        const bg = st.bg ? this.bgTex.get(st.bg) : undefined;
        this.bg.visible = !!bg;
        if (bg) {
            this.bg.material.map = bg;
            this.bg.material.needsUpdate = true;
            this.bg.material.color.set(st.terrain === 'storm' ? '#8f86b3' : st.terrain === 'forge' ? '#e6dcdc' : '#ffffff');
        }
        for (const k of ['far', 'mid', 'near']) {
            this.layers[k].material.map = t[k];
            this.layers[k].material.needsUpdate = true;
        }
        this.layers.far.material.opacity = bg ? 0 : 1;
        this.layers.mid.material.opacity = bg ? 0 : 1;
        this.fog.material.color.set(st.fog);
        this.fog.material.opacity = bg ? .35 : .55;
        this.shownStage = i;
    }
    quad(m, x, y, w, h) { m.position.set(x, Y(y), 0); m.scale.set(w, h, 1); }
    placeBackground(dt, st, speedMul) {
        const { l, r, b, t } = this.cam, cw = r - l, ch = t - b, cx = (l + r) / 2;
        this.scroll += st.scroll * speedMul * dt;
        this.sky.position.set(cx, (t + b) / 2, 0);
        this.sky.scale.set(cw + 40, ch + 40, 1);
        if (this.bg.visible) {
            const map = this.bg.material.map, img = map.image, aspect = img.width / img.height;
            const bh = Math.max(ch, cw / aspect) + 20, bw = bh * aspect;
            this.bg.position.set(cx, (t + b) / 2 + ((bh - ch) / 2) * .4, 0);
            this.bg.scale.set(cw + 20, bh, 1);
            map.repeat.set((cw + 20) / bw, 1);
            map.offset.x = (this.scroll * .05) / bw;
        }
        const layer = (m, top, height, factor, tileW, toBottom = false) => {
            const bottom = toBottom ? Math.min(b - 10, Y(top) - height) : Y(top) - height;
            const hh = Y(top) - bottom;
            m.position.set(cx, bottom + hh / 2, 0);
            m.scale.set(cw + 20, hh, 1);
            const map = m.material.map;
            if (map) {
                map.repeat.set((cw + 20) / tileW, 1);
                map.offset.x = (this.scroll * factor) / tileW % 1;
            }
        };
        layer(this.layers.far, 240 * S, 520 * S, .09, 2048 * S);
        layer(this.layers.mid, 500 * S, 420 * S, .32, 1900 * S);
        layer(this.layers.near, 640 * S, 300 * S, 1, 1500 * S, true);
        this.fog.position.set(cx, Y(560 * S), 0);
        this.fog.scale.set(cw + 20, 560 * S, 1);
    }
    add(kind, p) {
        const list = this.particles[kind];
        if (list.length > 900)
            return;
        const life = p.life ?? .5;
        list.push({ vx: 0, vy: 0, size: 20, grow: 0, color: WHITE, alpha: 1, rot: 0, vr: 0, drag: 2, stretch: 1, ...p, life, max: life });
    }
    explosion(x, y, size, color, smoke = true) {
        this.add('flash', { x, y, life: .22, size: size * 1.4, grow: size * 2.5, color: col('#fff2c8') });
        this.add('ring', { x, y, life: .45, size: size * .4, grow: size * 3, color });
        const n = Math.min(40, 10 + size / 6);
        for (let i = 0; i < n; i++) {
            const a = Math.random() * TAU, v = size * (1 + Math.random() * 4);
            this.add('spark', { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: .3 + Math.random() * .45, size: 6 + Math.random() * 10, color: i % 3 ? color : WHITE, drag: 3, stretch: 2.5 });
        }
        if (smoke && !this.reducedMotion)
            for (let i = 0; i < Math.min(10, 3 + size / 30); i++) {
                const a = Math.random() * TAU, v = size * .6 * Math.random();
                this.add('smoke', { x: x + Math.cos(a) * size * .2, y: y + Math.sin(a) * size * .2, vx: Math.cos(a) * v - 80, vy: Math.sin(a) * v, life: .7 + Math.random() * .6, size: size * .5, grow: size * .9, color: col('#2b2730'), alpha: .55 });
            }
    }
    bolt(x, y) {
        const pts = [];
        let cx = x + (Math.random() - .5) * 160;
        const steps = 12;
        for (let i = 0; i <= steps; i++) {
            const t = i / steps;
            pts.push([cx + (x - cx) * t + (i && i < steps ? (Math.random() - .5) * 70 : 0), -40 + (y + 40) * t]);
        }
        this.bolts.push({ pts, life: .24, max: .24, tx: x, ty: y });
    }
    event(e, state) {
        const hero = (0, types_1.heroDef)(state.hero), hc = col(hero.color), st = stages_1.STAGES[state.stage];
        switch (e.kind) {
            case 'hit':
                if (Math.random() < .6)
                    for (let i = 0; i < 2; i++)
                        this.add('spark', { x: e.x, y: e.y, vx: -120 - Math.random() * 200, vy: (Math.random() - .5) * 260, life: .12, size: 12, color: col('#fff1c0'), stretch: 2 });
                break;
            case 'kill': {
                const def = types_1.ENEMIES[e.enemy ?? 'drone'], size = e.enemy?.startsWith('boss') ? def.w * .6 : def.w * .55 * (e.big ? 1.2 : 1);
                this.explosion(e.x, e.y, size, col(st.accent));
                if (e.big)
                    this.shake = Math.max(this.shake, 5);
                break;
            }
            case 'explode': {
                const def = types_1.ENEMIES[e.enemy ?? 'boss1'];
                for (let i = 0; i < 12; i++)
                    this.later.push({ at: this.elapsed + i * .055, run: () => { this.explosion(e.x + (Math.random() - .5) * def.w * .7, e.y + (Math.random() - .5) * def.w * .5, 90 + Math.random() * 80, col(i % 2 ? st.accent : '#ffffff')); this.shake = Math.max(this.shake, 10); } });
                this.later.push({ at: this.elapsed + .72, run: () => { this.explosion(e.x, e.y, 320, col('#ffffff')); this.flash = 1; this.flashColor.set('#ffffff'); this.shake = 18; } });
                break;
            }
            case 'hurt':
                this.flash = .7;
                this.flashColor.set('#ff3355');
                this.shake = 12;
                this.explosion(e.x, e.y, 90, col('#ff6688'), false);
                break;
            case 'graze':
                this.add('spark', { x: e.x, y: e.y, vx: -60, vy: (Math.random() - .5) * 80, life: .18, size: 16, color: col('#b8fff4') });
                break;
            case 'perfect':
                this.add('ring', { x: e.x, y: e.y, life: .5, size: 30, grow: 420, color: col('#9ffcff') });
                this.add('ring', { x: e.x, y: e.y, life: .35, size: 20, grow: 240, color: WHITE });
                this.flash = .25;
                this.flashColor.set('#7fe9ff');
                break;
            case 'dash':
                this.ghostData.push({ x: e.x, y: e.y, life: .25 });
                for (let i = 0; i < 10; i++)
                    this.add('spark', { x: e.x, y: e.y, vx: -Math.cos(e.value ?? 0) * (200 + Math.random() * 300), vy: -Math.sin(e.value ?? 0) * (200 + Math.random() * 300) + (Math.random() - .5) * 120, life: .25, size: 10, color: hc, stretch: 3 });
                break;
            case 'charge':
                this.add('flash', { x: e.x, y: e.y, life: .2, size: 80, grow: 200, color: hc });
                this.shake = Math.max(this.shake, 4);
                if (state.hero === 'ryu') {
                    const p = state.player;
                    for (let i = 0; i < 3; i++)
                        this.swings.push({ x: p.x + 65 + i * 52, y: p.y + (i - 1) * 50, life: .32 + i * .06, max: .32 + i * .06, a: (i - 1) * .35, n: i, s: 1.2 + .6 * (e.value ?? 0) });
                    this.shake = Math.max(this.shake, 8);
                }
                break;
            case 'near': {
                this.lunge = 1;
                this.shake = Math.max(this.shake, state.hero === 'golem' ? 7 : 4);
                const n = state.hero === 'ryu' ? 3 : 1;
                for (let i = 0; i < n; i++)
                    this.swings.push({ x: e.x + i * 26, y: e.y + (i - 1) * 26 * (n > 1 ? 1 : 0), life: .2 + i * .05, max: .2 + i * .05, a: (Math.random() - .5) * .5 + (state.hero === 'rin' ? -.3 : 0), n: i, s: 1 });
                this.add('flash', { x: e.x, y: e.y, life: .14, size: state.hero === 'golem' ? 160 : 110, grow: 120, color: col(hero.glow) });
                if (state.hero === 'golem')
                    this.add('ring', { x: e.x, y: e.y, life: .3, size: 40, grow: 260, color: hc });
                for (let i = 0; i < 12; i++)
                    this.add('spark', { x: e.x, y: e.y, vx: 150 + Math.random() * 420, vy: (Math.random() - .5) * 480, life: .3, size: state.hero === 'rin' ? 16 : 12, color: i % 3 ? hc : WHITE, stretch: 2.4, drag: 3 });
                break;
            }
            case 'cancel':
                if ((e.value ?? 0) > 12 && state.player.ultimateTimer <= 0) {
                    this.flash = Math.max(this.flash, .16);
                    this.flashColor.set('#fff4c6');
                }
                break;
            case 'phase':
                this.flash = .5;
                this.flashColor.set('#ffffff');
                this.shake = 10;
                this.add('ring', { x: e.x, y: e.y, life: .7, size: 60, grow: 1400, color: col(st.accent) });
                break;
            case 'rage':
                this.flash = .6;
                this.flashColor.set('#ff4a5f');
                this.shake = 14;
                this.add('ring', { x: e.x, y: e.y, life: .6, size: 80, grow: 1500, color: col('#ff5a6e') });
                break;
            case 'ultimate':
                this.flash = 1;
                this.flashColor.set(hero.glow);
                this.shake = 12;
                this.add('ring', { x: e.x, y: e.y, life: .9, size: 60, grow: 2200, color: hc });
                if (state.hero === 'rin')
                    for (let i = 0; i < 180; i++)
                        this.add('petal', { x: e.x, y: e.y, life: engine_1.ULT_TIME, size: 14 + Math.random() * 16, rot: Math.random() * TAU, vr: (Math.random() - .5) * 8, color: col(i % 3 ? '#ff9aa8' : '#ffe1e6'), vx: i, vy: Math.random(), drag: 0 });
                break;
            case 'bloom':
                this.add('flash', { x: e.x, y: e.y, life: .5, size: 60, grow: 300, color: col('#ff9bb0') });
                for (let i = 0; i < 12; i++) {
                    const a = i / 12 * TAU;
                    this.add('spark', { x: e.x, y: e.y, vx: Math.cos(a) * 420, vy: Math.sin(a) * 420, life: .4, size: 18, color: col('#ffb3c4'), stretch: 2 });
                }
                this.bloomAt.push({ x: e.x, y: e.y, life: .7 });
                break;
            case 'strike':
                this.bolt(e.x, e.y);
                this.flash = Math.max(this.flash, .14);
                this.flashColor.set('#fff6c8');
                this.shake = Math.max(this.shake, 6);
                this.explosion(e.x, e.y, 70, col('#ffe27a'), false);
                break;
            case 'stage':
                this.flash = .7;
                this.flashColor.set('#ffffff');
                break;
            case 'stageclear':
                this.flash = .6;
                this.flashColor.set('#ffffff');
                break;
            case 'pickup':
                if (e.big)
                    this.add('ring', { x: e.x, y: e.y, life: .35, size: 20, grow: 120, color: col('#ffe7a8') });
                break;
            case 'extend':
                this.add('ring', { x: e.x, y: e.y, life: .6, size: 30, grow: 300, color: col('#7dffb4') });
                break;
            case 'awaken':
                this.add('ring', { x: e.x, y: e.y, life: 1.1, size: 60, grow: 440, color: col(hero.glow) });
                this.add('ring', { x: e.x, y: e.y, life: .7, size: 35, grow: 220, color: hc });
                this.explosion(e.x, e.y, 65, hc, false);
                break;
        }
    }
    bloomAt = [];
    reset() { this.pace = 1; for (const k of Object.keys(this.particles))
        this.particles[k] = []; this.bolts = []; this.later = []; this.ghostData = []; this.bloomAt = []; this.shake = 0; this.flash = 0; this.lightning = 0; this.frameTimes = []; }
    render(state, dt, focus = false, freeze = false) {
        const raw = dt;
        if (freeze)
            dt = 0;
        this.elapsed += dt;
        const t = this.elapsed, active = state.phase !== 'menu';
        if (this.shownStage !== state.stage)
            this.applyStage(state.stage);
        const st = stages_1.STAGES[state.stage], p = state.player, hero = (0, types_1.heroDef)(state.hero), hc = col(hero.color), W = this.worldW;
        const slow = state.slow > 0 ? .33 : 1, gdt = dt * slow * (state.hitstop > 0 ? 0 : 1);
        for (let i = this.later.length - 1; i >= 0; i--)
            if (this.later[i].at <= this.elapsed) {
                const l = this.later[i];
                this.later.splice(i, 1);
                l.run();
            }
        const want = (active ? 1.75 + 1.35 * state.rush : .55) * (p.dashTime > 0 ? 1.8 : 1) * (p.ultimateTimer > 0 ? 1.35 : 1) * (state.transition > 0 || state.clearTimer > 0 ? 2.6 : 1);
        this.pace += (want - this.pace) * Math.min(1, raw * 7);
        const speedMul = this.pace;
        this.placeBackground(gdt, st, speedMul);
        this.shake *= Math.exp(-raw * 8);
        this.flash = Math.max(0, this.flash - raw * 2.8);
        const sh = this.reducedMotion ? 0 : this.shake;
        this.camera.position.set(Math.sin(t * 97) * sh, Math.cos(t * 83) * sh * .6, 5);
        const { l, r, b, t: top } = this.cam, cw = r - l, ch = top - b, cx = (l + r) / 2;
        const sp = st.scroll * speedMul;
        this.streakX += sp * gdt;
        const burst = p.dashTime > 0 || p.ultimateTimer > 0 || state.transition > 0 || state.clearTimer > 0;
        const lines = !active ? 14 : burst ? 84 : Math.round(16 + 58 * state.rush);
        for (let i = 0; i < lines; i++) {
            const k = (i * 7919) % 1000 / 1000, y = ((i * 331) % H), len = (90 + k * 230) * (burst ? 1.7 : 1 + .6 * state.rush), x = r - ((this.streakX * (1.6 + k * 1.6) + i * 397) % (cw + len * 2)) + len;
            this.b.streak.push(x, y, len, 3 + k * 2, 0, col(st.light), (.04 + k * .07) * (burst ? 3 : 1 + .8 * state.rush) * (active ? 1 : .6));
        }
        this.b.streak.end();
        const wt = st.weather;
        let wn = 0;
        for (let i = 0; i < 110; i++) {
            const k = ((i * 7121) % 997) / 997, k2 = ((i * 4271) % 991) / 991;
            let x = 0, y = 0, w = 6, h = 6, a = 0, c = WHITE, al = .6;
            if (wt === 'petals') {
                x = r - ((t * (90 + k * 200) + i * 233) % (cw + 100)) + 50;
                y = (k2 * H + t * (30 + k * 40) + Math.sin(t + i) * 30) % H;
                w = 8 + k * 8;
                h = 5 + k * 4;
                a = t * 2 + i;
                c = col('#ffd0dc');
                al = .75;
                this.b.petalW.push(x, y, w, h, a, c, al);
                continue;
            }
            if (wt === 'wisps') {
                x = r - ((t * sp * (1.2 + k) + i * 271) % (cw + 400)) + 200;
                y = k2 * H;
                w = 120 + k * 200;
                h = 4 + k * 6;
                c = col('#ffffff');
                al = .08 + k * .1;
            }
            else if (wt === 'embers') {
                x = r - ((t * (140 + k * 200) + i * 233) % (cw + 60)) + 30;
                y = H - ((k2 * H + t * (60 + k * 90)) % H);
                w = h = 4 + k * 6;
                c = col(i % 3 ? '#ff9a3c' : '#ffd27a');
                al = .7;
            }
            else if (wt === 'fireflies') {
                x = r - ((t * (40 + k * 60) + i * 233) % (cw + 60)) + 30;
                y = (k2 * H + Math.sin(t * .7 + i) * 40 + H) % H;
                w = h = 4 + k * 5;
                c = col(st.accent);
                al = .3 + .5 * Math.max(0, Math.sin(t * 3 + i * 1.7));
            }
            else if (wt === 'souls') {
                x = r - ((t * (60 + k * 80) + i * 233) % (cw + 60)) + 30;
                y = H - ((k2 * H + t * (30 + k * 50)) % H);
                w = 6 + k * 6;
                h = w * 1.7;
                c = col('#bfefff');
                al = .22 + .3 * k;
            }
            else if (wt === 'snow') {
                x = r - ((t * (220 + k * 320) + i * 233) % (cw + 60)) + 30;
                y = (k2 * H + t * (70 + k * 120)) % H;
                w = h = 3 + k * 7;
                c = WHITE;
                al = .75;
            }
            else {
                x = r - ((t * (500 + k * 300) + i * 233) % (cw + 200)) + 100;
                y = (k2 * H + t * (900 + k * 300)) % H;
                w = 36 + k * 30;
                h = 2;
                a = 1.25;
                c = col('#bfc8ff');
                al = .25;
            }
            this.b.weatherBack.push(x, y, w, h, a, c, al);
            wn++;
        }
        this.b.weatherBack.end();
        this.b.petalW.end();
        if (wt === 'rain' && !this.reducedMotion && gdt > 0) {
            if (Math.random() < gdt * .25)
                this.lightning = 1;
        }
        this.lightning = Math.max(0, this.lightning - raw * 3);
        this.foreTimer -= gdt;
        if (this.foreTimer <= 0 && active && !this.reducedMotion && st.terrain !== 'clouds' && st.terrain !== 'storm' && st.terrain !== 'underworld') {
            this.foreTimer = 3 + Math.random() * 4;
            this.foreX = r + 260;
        }
        if (this.foreX > l - 300) {
            this.foreX -= sp * 2.6 * gdt;
            this.fore.visible = true;
            this.quad(this.fore, this.foreX, H / 2, 240, ch + 200);
            this.fore.material.color.set(st.near);
            this.fore.material.opacity = st.bg ? .5 : .7;
        }
        else
            this.fore.visible = false;
        for (const it of state.pickups) {
            const y = it.y + Math.sin(it.age * 5) * 3;
            if (it.kind === 'gold')
                this.b.pickups.push(it.x, y, 22 * Math.abs(Math.cos(it.age * 6)) + 4, 22, 0, WHITE);
            else
                (it.kind === 'power' ? this.b.power : it.kind === 'gauge' ? this.b.gauge : this.b.life).push(it.x, y, 40, 40, Math.sin(it.age * 2) * .15, WHITE);
        }
        for (const k of ['pickups', 'power', 'gauge', 'life'])
            this.b[k].end();
        const live = new Set();
        for (const e of state.enemies) {
            live.add(e.id);
            let m = this.enemyMeshes.get(e.id);
            const tex = this.enemyTex.get(e.kind);
            if (!m) {
                m = this.mesh(tex.tex, e.boss ? 5 : 6);
                this.enemyMeshes.set(e.id, m);
            }
            const def = types_1.ENEMIES[e.kind], w = def.w * e.scale, h = w * def.aspect;
            m.position.set(e.x, Y(e.y), 0);
            m.scale.set(w, h, 1);
            m.rotation.z = -(0, engine_1.enemyBank)(e);
            const c = tmpColor.copy(col(e.tint)).multiply(col(tex.tint));
            if (e.flash > 0)
                c.multiplyScalar(1.55);
            m.material.color.copy(c);
            m.material.opacity = e.boss && e.shield > 0 ? .75 + Math.sin(t * 30) * .2 : 1;
            const remaining = e.nextSalvoAt === undefined ? e.shotTimer : e.nextSalvoAt - state.stageTime;
            if ((e.nextSalvoAt !== undefined || (e.fire && e.fire.type !== 'none')) && !e.boss && remaining >= 0 && remaining < .42 &&
                e.x > 70 && e.x < W - 30 && e.y > 20 && e.y < H - 20 && Math.hypot(e.x - p.x, e.y - p.y) >= 160) {
                const windup = 1 - remaining / .42;
                const radial = e.fire?.type === 'ring' || e.fire?.type === 'spiral';
                const mx = e.nextSalvoAt !== undefined ? e.x - 60 : radial ? e.x : e.x - w * .28;
                const aperture = 38 - 25 * windup;
                this.b.muzzleIris.push(mx, e.y, aperture, aperture, windup * .8, col('#ffcb85'), .45 + .5 * windup);
                this.b.muzzleLight.push(mx, e.y, 12 + 25 * windup, 12 + 25 * windup, 0, col('#ff835a'), windup);
            }
            if (e.mid && !e.boss && e.x > 30 && e.x < W - 25) {
                const y = Math.max(145, e.y - h * .5 - 23);
                this.b.sourceMarker.push(e.x, y, 66, 20, 0, WHITE, 1);
                this.b.sourceHealth.push(e.x, y + 15, 64, 4, 0, col('#1a2334'), 1);
                const hp = Math.max(0, e.hp / e.maxHp);
                this.b.sourceHealth.push(e.x - 32 + 32 * hp, y + 15, 64 * hp, 4, 0, col('#ffda92'), 1);
            }
        }
        this.b.sourceMarker.end();
        this.b.sourceHealth.end();
        this.b.muzzleIris.end();
        this.b.muzzleLight.end();
        for (const [id, m] of this.enemyMeshes)
            if (!live.has(id)) {
                this.scene.remove(m);
                m.material.dispose();
                this.enemyMeshes.delete(id);
            }
        const bright = col(hero.glow);
        for (const s of state.shots) {
            const a = Math.atan2(s.vy, s.vx);
            const charged = s.kind === 'charge' || s.chargedSeeker;
            const wake = charged ? 46 : 21;
            this.b.shotGlow.push(s.x - Math.cos(a) * wake * .7, s.y - Math.sin(a) * wake * .7, wake * 2, charged ? 13 : 7, a, bright, charged ? .38 : .25);
            if (state.hero === 'arang' || s.kind === 'homing') {
                const flutter = Math.sin(s.age * 19 + s.id * 2.4);
                const wingspan = s.chargedSeeker ? 4.4 : 2.35;
                this.b.spiritShot.push(s.x, s.y, s.r * (2.85 + .17 * flutter), s.r * (wingspan - .12 * flutter), a + .1 * flutter, WHITE);
                if (s.chargedSeeker) {
                    const dx = Math.cos(a), dy = Math.sin(a);
                    for (const side of [-1, 1])
                        this.b.shotGlow.push(s.x - 23 * dx - side * 9 * dy, s.y - 23 * dy + side * 9 * dx, 48, 5, a - side * .28, bright, .64);
                }
            }
            else if (state.hero === 'hanui')
                this.b.shotArrow.push(s.x - 12 * Math.cos(a), s.y - 12 * Math.sin(a), charged ? 104 : 65, charged ? 24 : 17, a, WHITE);
            else if (state.hero === 'rin')
                this.b.shotPetal.push(s.x, s.y, charged ? 68 : 39, charged ? 25 : 16, a, WHITE);
            else if (state.hero === 'golem')
                this.b.shotBolt.push(s.x, s.y, charged ? 116 : 55, charged ? s.r * 1.6 : 18, a, WHITE);
            else
                this.b.shotWave.push(s.x, s.y, s.r * 2.7, s.r * 3.2, a, WHITE);
        }
        if (active && p.ultimateTimer > 0 && state.hero === 'hanui') {
            const fall = 1.08, fade = Math.min(1, p.ultimateTimer * 2);
            for (let i = 0; i < 110; i++) {
                const k = ((i * 7919) % 997) / 997, d = (t * (1600 + k * 900) + i * 331) % (H * 1.5 + 300), x0 = l - 260 + ((i * 173) % (cw + 360));
                this.b.shotArrow.push(x0 + Math.cos(fall) * d, -120 + Math.sin(fall) * d, 110 + k * 50, 14, fall, i % 4 ? hc : bright, fade);
            }
        }
        for (const k of ['spiritShot', 'shotPetal', 'shotBolt', 'shotWave', 'shotGlow', 'shotArrow'])
            this.b[k].end();
        const growth = (0, progression_1.getAwakening)(state.hero, p.awakening, p.power);
        for (const h of types_1.HEROES) {
            if (active && h.id === state.hero)
                for (const o of (0, progression_1.supportPositions)(state.hero, p.awakening)) {
                    const size = h.id === 'golem' ? 43 : 37;
                    this.b[`support-${h.id}`].push(p.x + o.x, p.y + o.y, size, size, h.id === 'rin' ? -.15 : 0, WHITE, 1);
                }
            this.b[`support-${h.id}`].end();
        }
        if (active && growth.rank >= 4) {
            const size = growth.rank >= 8 ? 132 : growth.rank >= 6 ? 112 : 92;
            this.b.awakeningHalo.push(p.x - 12, p.y + 20, size, size, t * .28, hc, .26);
            if (growth.rank >= 6)
                this.b.awakeningHalo.push(p.x - 12, p.y + 20, size * .73, size * .73, -t * .4, col(hero.glow), .3);
        }
        this.b.awakeningHalo.end();
        for (const ls of state.lasers) {
            if (ls.guide) {
                const guide = ls.guide, mid = (guide.minY + guide.maxY) / 2, green = col('#a8ffdd');
                this.b.escapeBand.push(cx, mid, cw, guide.maxY - guide.minY, 0, green, .075);
                for (const y of [guide.minY, guide.maxY])
                    this.b.escapeBand.push(cx, y, cw, 2, 0, green, .45);
                this.b[`escape-${guide.side}`].push(l + cw * .55, mid, 240, 67.5, 0, WHITE, .96);
            }
            if (ls.band) {
                const [top, bottom] = ls.band, go = Math.min(1, ls.age / 1.15), red = col('#ff3355');
                this.b.band.push(cx, (top + bottom) / 2, cw + 40, bottom - top, 0, red, .1 + .16 * go + (go >= 1 ? .12 : .05 * Math.sin(ls.age * 26)));
                for (const y of [top, bottom])
                    this.b.band.push(cx, y, cw + 40, 3, 0, col('#ffb0a8'), .5 + .45 * go);
            }
            const c = col(ls.color), dx = Math.cos(ls.angle), dy = Math.sin(ls.angle), mx = ls.x + dx * ls.length / 2, my = ls.y + dy * ls.length / 2;
            if (ls.age < ls.warn) {
                const progress = ls.age / ls.warn;
                const spacing = 155;
                for (let distance = 40 + (progress * spacing) % spacing; distance < ls.length; distance += spacing) {
                    this.b.laserSight.push(ls.x + dx * distance, ls.y + dy * distance, 14, 15, ls.angle, WHITE, .55 + .4 * progress);
                }
                const blink = .35 + .45 * (Math.sin(ls.age * 30) * .5 + .5) * (ls.age / ls.warn);
                this.b.laserGlow.push(mx, my, ls.length, 10 + ls.width * .25 * (ls.age / ls.warn), ls.angle, c, blink);
                this.b.laserCore.push(mx, my, ls.length, 2, ls.angle, c, blink);
            }
            else {
                const open = Math.min(1, (ls.age - ls.warn) / .12, (ls.warn + ls.life - ls.age) / .15);
                this.b.laserGlow.push(mx, my, ls.length, ls.width * 1.7 * open, ls.angle, c, 1);
                this.b.laserCore.push(mx, my, ls.length, ls.width * .6 * open / .76, ls.angle, WHITE, 1);
                this.add('spark', { x: ls.x, y: ls.y, vx: (Math.random() - .5) * 200, vy: (Math.random() - .5) * 200, life: .15, size: 30, color: c });
            }
        }
        this.b.laserSight.end();
        this.b.laserGlow.end();
        this.b.laserCore.end();
        this.b.band.end();
        this.b.escapeBand.end();
        this.b['escape-up'].end();
        this.b['escape-down'].end();
        for (const bl of state.bullets) {
            const c = col(bl.color), s = bl.r * 2 / .875;
            if (bl.style === 'orb' || bl.style === 'big') {
                this.b.bGlowRound.push(bl.x, bl.y, bl.r * 4, bl.r * 4, 0, c, .76);
                this.b.bRound.push(bl.x, bl.y, s, s, 0, WHITE);
            }
            else {
                const a = Math.atan2(Math.sin(bl.a) * bl.v + bl.gy, Math.cos(bl.a) * bl.v);
                if (bl.style === 'rice') {
                    this.b.bGlowLong.push(bl.x, bl.y, bl.r * 6.6, bl.r * 3.4, a, c, .48);
                    this.b.bRice.push(bl.x, bl.y, s * 2, s, a, WHITE);
                }
                else {
                    this.b.bGlowLong.push(bl.x, bl.y, bl.r * 8, bl.r * 3.1, a, c, .5);
                    this.b.bNeedle.push(bl.x, bl.y, s * 3, s, a, WHITE);
                }
            }
        }
        for (const k of ['bGlowRound', 'bGlowLong', 'bRound', 'bRice', 'bNeedle'])
            this.b[k].end();
        const ht = this.heroTex.get(state.hero);
        this.hero.visible = active && !!ht;
        if (ht && active) {
            if (this.hero.material.map !== ht) {
                this.hero.material.map = ht;
                this.hero.material.needsUpdate = true;
            }
            const img = ht.image, hh = hero.spriteH, ww = hh * img.width / img.height;
            const vy = dt > 0 ? (p.y - this.lastPlayer.y) / dt : 0;
            this.lastPlayer.vy += (vy - this.lastPlayer.vy) * Math.min(1, dt * 10);
            this.lunge = Math.max(0, this.lunge - raw * 7);
            const bank = p.bank;
            const dx = (.5 - hero.core[0]) * ww, dy = (.5 - hero.core[1]) * hh;
            const sx = p.x + dx * Math.cos(bank) - dy * Math.sin(bank), sy = p.y + dx * Math.sin(bank) + dy * Math.cos(bank);
            this.hero.position.set(sx, Y(sy), 0);
            this.hero.scale.set(ww, hh, 1);
            this.hero.rotation.z = -bank;
            this.hero.material.opacity = p.invulnerable > 0 && p.ultimateTimer <= 0 && state.clearTimer <= 0 && state.transition <= 0 ? (.91 + .09 * Math.sin(t * 18)) : 1;
            this.hero.material.color.set(p.dashIframes > 0 ? '#ffffff' : '#ffffff').multiplyScalar(p.dashIframes > 0 ? 1.6 : 1);
            if ((p.dashTime > 0 && Math.floor(t * 60) % 2 === 0) || (state.rush >= .6 && p.moving > 240 && Math.floor(t * 60) % 5 === 0))
                this.ghostData.push({ x: sx, y: sy, life: .22 });
            for (let i = this.ghostData.length - 1; i >= 0; i--) {
                this.ghostData[i].life -= raw;
                if (this.ghostData[i].life <= 0)
                    this.ghostData.splice(i, 1);
            }
            this.ghosts.forEach((g, i) => { const d = this.ghostData[this.ghostData.length - 1 - i]; g.visible = !!d; if (d) {
                g.material.map = ht;
                g.material.color.copy(hc);
                g.material.opacity = d.life / .25 * .6;
                g.position.set(d.x, Y(d.y), 0);
                g.scale.set(ww, hh, 1);
            } });
            this.lastPlayer.x = p.x;
            this.lastPlayer.y = p.y;
        }
        else
            this.ghosts.forEach(g => g.visible = false);
        if (active) {
            const ringA = focus ? 1 : .78, ringS = focus ? 32 : 22;
            this.b.coreGlow.push(p.x, p.y, ringS * 1.2, ringS * 1.2, 0, col('#7ff6ff'), focus ? .55 : .3);
            this.b.coreRing.push(p.x, p.y, ringS, ringS, t * 3, col('#e9fdff'), ringA);
            this.b.coreDot.push(p.x, p.y, types_1.PLAYER_R * 2 / .8125, types_1.PLAYER_R * 2 / .8125, 0, WHITE);
            if (p.invulnerable > 0 && p.ultimateTimer <= 0)
                this.b.ring.push(p.x, p.y, 42 + 6 * Math.sin(t * 9), 42 + 6 * Math.sin(t * 9), 0, col('#9ffaff'), .55);
            if (focus)
                this.b.grazeRing.push(p.x, p.y, types_1.GRAZE_R * 2 * 1.05, types_1.GRAZE_R * 2 * 1.05, 0, col('#9ffcff'), .35);
        }
        this.b.coreGlow.end();
        this.b.coreRing.end();
        this.b.coreDot.end();
        this.b.grazeRing.end();
        this.shade.visible = active && (p.ultimateTimer > 0 || this.lightning > 0 || state.slow > 0);
        if (this.shade.visible) {
            this.quad(this.shade, cx, H / 2, cw + 60, ch + 60);
            this.shade.material.opacity = p.ultimateTimer > 0 ? .38 : state.slow > 0 ? .18 : 0;
        }
        if (active && p.ultimateTimer > 0 && state.hero === 'arang' && this.elapsed - this.wailAt > .28) {
            this.wailAt = this.elapsed;
            this.add('ring', { x: p.x, y: p.y, life: 1, size: 80, grow: 1900, color: col('#a9c0ff') });
            for (let i = 0; i < 8; i++) {
                const a = Math.random() * TAU;
                this.add('spark', { x: p.x + Math.cos(a) * 40, y: p.y + Math.sin(a) * 40, vx: Math.cos(a) * 520, vy: Math.sin(a) * 520, life: .6, size: 20, color: col('#cfe0ff'), stretch: 2 });
            }
        }
        this.mandala.visible = active && p.ultimateTimer > 0 && state.hero === 'rin';
        if (this.mandala.visible) {
            const k = engine_1.ULT_TIME - p.ultimateTimer, size = 500 + k * 420;
            this.quad(this.mandala, W * .55, H / 2, size, size);
            this.mandala.rotation.z = t * .4;
            this.mandala.material.color.set('#ff8fa3');
            this.mandala.material.opacity = Math.min(1, p.ultimateTimer) * .7;
        }
        if (active && p.ultimateTimer > 0 && state.hero === 'golem') {
            const [ox, oy] = (0, engine_1.muzzleOffset)('golem', p.bank), bx = p.x + ox, by = p.y + oy, len = r - bx + 200, k = engine_1.ULT_TIME - p.ultimateTimer, charge = Math.min(1, k / .25), fade = Math.min(1, p.ultimateTimer / .3);
            const flick = 1 + Math.sin(t * 60) * .08;
            this.b.ultBeamGlow.push(bx + len / 2, by, len, 380 * charge * fade * flick, 0, hc, .9);
            this.b.ultBeamGlow.push(bx + len / 2, by, len, 190 * charge * fade * flick, 0, hc, 1);
            this.b.ultBeamCore.push(bx + len / 2, by, len, 64 * charge * fade * flick, 0, col(hero.glow), .95);
            this.add('flash', { x: bx, y: by, life: .08, size: 180 * charge, grow: 60, color: hc });
            for (let i = 0; i < 2; i++)
                this.add('spark', { x: bx + Math.random() * len * .6, y: by + (Math.random() - .5) * 60, vx: 2200, vy: 0, life: .18, size: 10, color: WHITE, stretch: 8, drag: 0 });
            this.shake = Math.max(this.shake, 4);
            if (Math.random() < .5)
                this.add('ring', { x: bx + Math.random() * len, y: by, life: .3, size: 40, grow: 300, color: hc });
            for (let i = 0; i < 3; i++)
                this.add('spark', { x: bx + Math.random() * len, y: by + (Math.random() - .5) * 200, vx: 900, vy: (Math.random() - .5) * 200, life: .25, size: 14, color: WHITE, stretch: 4 });
        }
        this.b.ultBeamGlow.end();
        this.b.ultBeamCore.end();
        for (let i = this.bloomAt.length - 1; i >= 0; i--) {
            const bl = this.bloomAt[i];
            bl.life -= dt;
            if (bl.life <= 0) {
                this.bloomAt.splice(i, 1);
                continue;
            }
            const s = 180 + (.7 - bl.life) * 500;
            this.b.bloom.push(bl.x, bl.y, s, s, t, col('#ff8fa8'), bl.life / .7);
        }
        this.b.bloom.end();
        for (let i = this.bolts.length - 1; i >= 0; i--) {
            const bo = this.bolts[i];
            bo.life -= raw;
            if (bo.life <= 0) {
                this.bolts.splice(i, 1);
                continue;
            }
            const a = bo.life / bo.max;
            for (let j = 1; j < bo.pts.length; j++) {
                const [x1, y1] = bo.pts[j - 1], [x2, y2] = bo.pts[j];
                const jx = (Math.random() - .5) * 10;
                const len = Math.hypot(x2 - x1, y2 - y1), ang = Math.atan2(y2 - y1, x2 - x1);
                this.b.bolt.push((x1 + x2) / 2 + jx, (y1 + y2) / 2, len + 6, 46, ang, col('#ffd84a'), a);
                this.b.boltCore.push((x1 + x2) / 2 + jx, (y1 + y2) / 2, len + 4, 7, ang, WHITE, a);
            }
        }
        this.b.bolt.end();
        this.b.boltCore.end();
        const step = (list, batch, tex) => {
            for (let i = list.length - 1; i >= 0; i--) {
                const q = list[i];
                if (tex === 'petal' && state.player.ultimateTimer <= 0)
                    q.life = 0;
                q.life -= dt;
                if (q.life <= 0) {
                    list.splice(i, 1);
                    continue;
                }
                if (tex === 'petal') {
                    const k = q.vx, phase = k * .137 + t * 2.2, rad = 120 + ((k * 37) % 420) + Math.sin(t * 3 + k) * 40;
                    q.x = W * .52 + Math.cos(phase) * rad * 1.5;
                    q.y = H / 2 + Math.sin(phase) * rad * .85;
                    q.rot += q.vr * dt;
                }
                else {
                    q.x += q.vx * dt;
                    q.y += q.vy * dt;
                    q.vx *= Math.exp(-dt * q.drag);
                    q.vy *= Math.exp(-dt * q.drag);
                    q.rot += q.vr * dt;
                }
                const k = q.life / q.max, size = q.size + q.grow * (1 - k);
                const a = tex === 'smoke' ? q.alpha * k : tex === 'ring' ? k * .9 : tex === 'flash' ? k : tex === 'petal' ? Math.min(1, q.life * 2) : k;
                if (tex === 'spark' && q.stretch > 1) {
                    const sp = Math.hypot(q.vx, q.vy);
                    batch.push(q.x, q.y, size * Math.max(1, Math.min(q.stretch, sp / 120)), size * .6, Math.atan2(q.vy, q.vx), q.color, a);
                }
                else
                    batch.push(q.x, q.y, size, size, q.rot, q.color, a);
            }
            batch.end();
        };
        step(this.particles.spark, this.b.spark, 'spark');
        step(this.particles.smoke, this.b.smoke, 'smoke');
        step(this.particles.flash, this.b.flash, 'flash');
        step(this.particles.ring, this.b.ring, 'ring');
        step(this.particles.petal, this.b.petal, 'petal');
        for (let i = this.swings.length - 1; i >= 0; i--) {
            const w = this.swings[i];
            w.life -= raw;
            if (w.life <= 0) {
                this.swings.splice(i, 1);
                continue;
            }
            const k = w.life / w.max, size = (state.hero === 'golem' ? 190 : state.hero === 'ryu' ? 120 : 230) * (1.15 - k * .35) * w.s;
            this.b.slash.push(w.x - 20 + (1 - k) * 30, w.y, size, size * 1.15, w.a, hc, k);
            this.b.slashCore.push(w.x - 14 + (1 - k) * 30, w.y, size * .8, size * .92, w.a, col(hero.glow), k);
        }
        this.b.slash.end();
        this.b.slashCore.end();
        if (this.showHitboxes) {
            const red = col('#ff3040'), green = col('#40ff70'), yellow = col('#ffe040');
            for (const e of state.enemies)
                for (const [x, y, rr] of (0, engine_1.hitCircles)(e))
                    this.b.debug.push(x, y, rr * 2 / .95, rr * 2 / .95, 0, red);
            for (const bl of state.bullets)
                this.b.debug.push(bl.x, bl.y, bl.r * 2 / .95, bl.r * 2 / .95, 0, yellow);
            this.b.debug.push(p.x, p.y, types_1.PLAYER_R * 2 / .95, types_1.PLAYER_R * 2 / .95, 0, green);
            this.b.debug.push(p.x, p.y, types_1.GRAZE_R * 2 / .95, types_1.GRAZE_R * 2 / .95, 0, green, .4);
            for (const ls of state.lasers)
                if (ls.age >= ls.warn) {
                    const core = ls.width * .3;
                    for (let d = 0; d < ls.length; d += core * 2)
                        this.b.debug.push(ls.x + Math.cos(ls.angle) * d, ls.y + Math.sin(ls.angle) * d, core * 2, core * 2, 0, yellow, .6);
                }
            this.b.debug.end();
        }
        const fl = Math.max(this.flash, this.lightning * .35);
        this.flashQuad.visible = fl > 0.01 && !this.reducedMotion || fl > .3;
        if (this.flashQuad.visible) {
            this.quad(this.flashQuad, cx, H / 2, cw + 80, ch + 80);
            this.flashQuad.material.color.copy(this.lightning > this.flash ? col('#c9c4ff') : this.flashColor).multiplyScalar(this.reducedMotion ? fl * .2 : fl * .45);
        }
        this.renderer.render(this.scene, this.camera);
        if (raw > 0) {
            this.frameTimes.push(raw * 1000);
            if (this.frameTimes.length > 120)
                this.frameTimes.shift();
        }
    }
    diagnostics(state) {
        return { renderer: this.renderer.info, state: { phase: state.phase, time: state.time, stage: state.stage, hero: state.hero, score: state.score, enemies: state.enemies.length, bullets: state.bullets.length, player: state.player, assets: this.texturePaths, stats: state.stats },
            performance: { meanFrameMs: this.frameTimes.reduce((a, b) => a + b, 0) / Math.max(1, this.frameTimes.length), dpr: this.renderer.getPixelRatio() } };
    }
}
exports.GameRenderer = GameRenderer;
},
"audio":function(exports,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AudioSystem = void 0;
const SCALES = [[293.66, 349.23, 392, 440, 523.25, 587.33], [329.63, 392, 440, 493.88, 587.33, 659.25], [261.63, 311.13, 349.23, 392, 466.16, 523.25], [220, 261.63, 293.66, 329.63, 392, 440], [293.66, 329.63, 392, 440, 493.88, 587.33], [349.23, 415.3, 466.16, 523.25, 622.25, 698.46], [207.65, 246.94, 277.18, 311.13, 369.99, 415.3], [246.94, 293.66, 329.63, 369.99, 440, 493.88]];
const TEMPO = [.2, .18, .19, .17, .18, .165, .17, .15];
const MELODY = [0, 2, 3, 4, 3, 2, 1, 2, 0, 2, 4, 5, 4, 3, 2, 3];
const BOSS_MELODY = [0, 0, 3, 0, 4, 3, 1, 2, 0, 0, 5, 4, 3, 4, 2, 1];
class AudioSystem {
    context;
    master;
    sfx;
    music;
    noise;
    muted = false;
    active = false;
    beat = 0;
    clock = 0;
    last = {};
    async unlock() {
        if (!this.context) {
            this.context = new AudioContext();
            this.master = this.context.createGain();
            this.master.gain.value = 0;
            const comp = this.context.createDynamicsCompressor();
            comp.threshold.value = -14;
            comp.ratio.value = 4;
            this.master.connect(comp).connect(this.context.destination);
            this.sfx = this.context.createGain();
            this.sfx.gain.value = 1;
            this.sfx.connect(this.master);
            this.music = this.context.createGain();
            this.music.gain.value = .55;
            this.music.connect(this.master);
            const len = this.context.sampleRate;
            this.noise = this.context.createBuffer(1, len, this.context.sampleRate);
            const d = this.noise.getChannelData(0);
            for (let i = 0; i < len; i++)
                d[i] = Math.random() * 2 - 1;
        }
        if (this.context.state === 'suspended')
            await this.context.resume();
        this.setActive(true);
    }
    setActive(value) {
        this.active = value;
        if (this.context && this.master)
            this.master.gain.setTargetAtTime(value && !this.muted ? .26 : 0, this.context.currentTime, .035);
    }
    setMuted(value) { this.muted = value; this.setActive(this.active); }
    reset() { this.clock = 0; this.beat = 0; }
    ok() { return !!this.context && this.active && !this.muted; }
    throttle(key, gap) { const t = this.context.currentTime; if (t - (this.last[key] ?? -1) < gap)
        return false; this.last[key] = t; return true; }
    tone(freq, duration, type = 'sine', volume = .2, slide = 1, bus = 'sfx', delay = 0) {
        if (!this.ok())
            return;
        const c = this.context, o = c.createOscillator(), g = c.createGain(), t = c.currentTime + delay;
        o.type = type;
        o.frequency.setValueAtTime(freq, t);
        o.frequency.exponentialRampToValueAtTime(Math.max(20, freq * slide), t + duration);
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(volume, t + .006);
        g.gain.exponentialRampToValueAtTime(.0001, t + duration);
        o.connect(g).connect(bus === 'sfx' ? this.sfx : this.music);
        o.start(t);
        o.stop(t + duration + .03);
        o.onended = () => { o.disconnect(); g.disconnect(); };
    }
    hiss(duration, volume, from, to, type = 'bandpass', bus = 'sfx', delay = 0) {
        if (!this.ok() || !this.noise)
            return;
        const c = this.context, src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime + delay;
        src.buffer = this.noise;
        f.type = type;
        f.frequency.setValueAtTime(from, t);
        f.frequency.exponentialRampToValueAtTime(Math.max(30, to), t + duration);
        f.Q.value = 1.2;
        g.gain.setValueAtTime(volume, t);
        g.gain.exponentialRampToValueAtTime(.0001, t + duration);
        src.connect(f).connect(g).connect(bus === 'sfx' ? this.sfx : this.music);
        src.start(t, Math.random() * .5);
        src.stop(t + duration + .02);
        src.onended = () => { src.disconnect(); f.disconnect(); g.disconnect(); };
    }
    tick(dt, s) {
        if (!this.ok())
            return;
        this.clock -= dt;
        if (this.clock > 0)
            return;
        const stage = Math.min(SCALES.length - 1, s.stage), boss = s.bossActive, scale = SCALES[stage];
        this.clock += TEMPO[stage] * (boss ? .8 : .88) * (1 - .12 * s.rush) * (s.bossRage ? .9 : 1);
        const n = this.beat++, mel = boss ? BOSS_MELODY : MELODY;
        if (s.clearTimer > 0 || s.transition > 0) {
            if (n % 4 === 0)
                this.tone(scale[(n / 4 | 0) % scale.length] * 2, .5, 'triangle', .06, 1, 'music');
            return;
        }
        if (n % 2 === 0)
            this.tone(scale[mel[(n / 2 | 0) % mel.length]] * (boss && n % 16 > 7 ? 2 : 1), .36, 'triangle', .07, 1, 'music');
        if (n % 4 === 0)
            this.tone(scale[0] / 2, .32, 'sawtooth', .05, .98, 'music');
        if (n % 4 === 0)
            this.tone(64, .22, 'sine', .5, .35, 'music');
        if (n % 4 === 2)
            this.hiss(.09, .12, 2400, 1800, 'highpass', 'music');
        if (boss && n % 2 === 1)
            this.hiss(.04, .05, 7000, 6000, 'highpass', 'music');
        if (n % 8 === 6)
            this.hiss(.14, .18, 1400, 700, 'bandpass', 'music');
    }
    event(e, hero, stage = 0) {
        if (!this.ok())
            return;
        switch (e.kind) {
            case 'shot':
                if (this.throttle('shot', .09))
                    this.tone(hero === 'golem' ? 240 : hero === 'ryu' ? 320 : hero === 'hanui' ? 980 : hero === 'arang' ? 470 : 720, .05, 'triangle', .04, .5);
                break;
            case 'hit':
                if (this.throttle('hit', .06))
                    this.tone(1200 + Math.random() * 300, .025, 'square', .018, .6);
                break;
            case 'kill':
                if (e.big) {
                    this.hiss(.5, .45, 900, 80, 'lowpass');
                    this.tone(70, .4, 'sine', .5, .4);
                }
                else if (this.throttle('kill', .04)) {
                    this.hiss(.18, .22, 1800, 200, 'lowpass');
                    this.tone(140, .12, 'triangle', .12, .3);
                }
                break;
            case 'explode':
                this.hiss(1.6, .6, 600, 40, 'lowpass');
                this.tone(50, 1.4, 'sine', .8, .4);
                break;
            case 'hurt':
                this.tone(220, .42, 'sawtooth', .2, .15);
                this.tone(70, .5, 'sine', .6, .35);
                this.hiss(.4, .3, 1200, 100, 'lowpass');
                break;
            case 'graze':
                if (this.throttle('graze', .035))
                    this.tone(2300 + Math.random() * 400, .03, 'sine', .035, .8);
                break;
            case 'perfect':
                [1318, 1760, 2637].forEach((f, i) => this.tone(f, .35, 'sine', .1, 1, 'sfx', i * .04));
                this.hiss(.3, .15, 4000, 9000, 'highpass');
                break;
            case 'dash':
                this.hiss(.18, .22, 600, 3200, 'bandpass');
                break;
            case 'pickup':
                if (e.big) {
                    this.tone(880, .12, 'sine', .18);
                    this.tone(1320, .22, 'triangle', .1, 1, 'sfx', .05);
                }
                else if (this.throttle('coin', .05))
                    this.tone(1760 + Math.random() * 200, .05, 'sine', .04);
                break;
            case 'charge':
                this.tone(230, .3, 'sawtooth', .1, 3);
                this.tone(110, .4, 'sine', .45, .25);
                break;
            case 'near':
                if (this.throttle('near', .08)) {
                    this.hiss(.08, .25, 3000, 800, 'bandpass');
                    this.tone(160, .1, 'square', .08, .3);
                }
                break;
            case 'ultimate':
                this.tone(60, 2.2, 'sine', .8, .3);
                this.tone(330, 1, 'sawtooth', .1, 3);
                this.tone(880, 1.5, 'triangle', .1, .5);
                this.hiss(1.5, .3, 300, 6000, 'bandpass');
                break;
            case 'strike':
                this.hiss(.35, .5, 5000, 300, 'lowpass');
                this.tone(55, .3, 'sine', .5, .5);
                break;
            case 'bloom':
                if (this.throttle('bloom', .1))
                    this.tone([1047, 1175, 1319, 1568][Math.floor(Math.random() * 4)], .4, 'sine', .08);
                break;
            case 'cancel':
                if (this.throttle('cancel', .2))
                    for (let i = 0; i < 5; i++)
                        this.tone(1500 + i * 220, .12, 'sine', .05, 1, 'sfx', i * .03);
                break;
            case 'phase':
                this.hiss(.8, .4, 1500, 60, 'lowpass');
                this.tone(98, .8, 'sawtooth', .12, .5);
                break;
            case 'attack':
                this.tone(587, .18, 'triangle', .06);
                this.tone(880, .25, 'triangle', .05, 1, 'sfx', .08);
                break;
            case 'warning':
                for (let i = 0; i < 3; i++) {
                    this.tone(440, .2, 'square', .07, 1, 'sfx', i * .42);
                    this.tone(415, .2, 'square', .07, 1, 'sfx', i * .42 + .21);
                }
                break;
            case 'rage':
                this.tone(82, .7, 'sawtooth', .2, 1.8);
                this.tone(660, .18, 'square', .07);
                this.tone(660, .18, 'square', .07, 1, 'sfx', .24);
                this.hiss(.5, .3, 400, 4000, 'bandpass');
                break;
            case 'boss':
                this.tone(55, 1.5, 'sawtooth', .14);
                this.tone(58, 1.5, 'sawtooth', .12);
                break;
            case 'stage':
                [0, 2, 4].forEach((k, i) => this.tone(SCALES[Math.min(SCALES.length - 1, stage)][k] * 2, .6, 'triangle', .08, 1, 'sfx', i * .12));
                break;
            case 'stageclear':
            case 'victory':
                [0, 2, 4, 5].forEach((k, i) => this.tone(SCALES[Math.min(SCALES.length - 1, stage)][k] * 2, 1.2, 'triangle', .11, 1, 'sfx', i * .14));
                break;
            case 'extend':
                [0, 2, 4].forEach((k, i) => this.tone(SCALES[0][k] * 4, .3, 'sine', .1, 1, 'sfx', i * .07));
                break;
            case 'awaken':
                [0, 2, 4, 5].forEach((k, i) => { this.tone(SCALES[0][k] * 3, .7, 'triangle', .1, 1, 'sfx', i * .12); });
                break;
            case 'encounter':
                this.tone(392, .16, 'triangle', .08);
                this.tone(587, .22, 'triangle', .07, 1, 'sfx', .14);
                break;
        }
    }
}
exports.AudioSystem = AudioSystem;
},
"ranking-model":function(exports,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validNickname = validNickname;
exports.validRun = validRun;
exports.fromState = fromState;
exports.compareRecords = compareRecords;
const integerBetween = (value, min, max) => typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max;
function validNickname(name) {
    return typeof name === 'string' && /^[가-힣ㄱ-ㅎㅏ-ㅣA-Za-z0-9 _.-]{1,12}$/.test(name) && /[^ ]/.test(name);
}
function validRun(value) {
    if (!value || typeof value !== 'object' || Array.isArray(value))
        return false;
    const run = value;
    return (run.hero === 'rin' || run.hero === 'golem' || run.hero === 'ryu' || run.hero === 'hanui' || run.hero === 'arang') &&
        (run.difficulty === 'normal' || run.difficulty === 'story') &&
        integerBetween(run.score, 1, 9999999) && integerBetween(run.durationMs, 10000, 3600000) &&
        integerBetween(run.kills, 0, 1000) && integerBetween(run.graze, 0, 100000) && typeof run.cleared === 'boolean';
}
function fromState(state) {
    if (state.practice || (state.phase !== 'gameover' && state.phase !== 'victory') || state.time < 10 || state.score <= 0)
        return null;
    const run = { hero: state.hero, difficulty: state.difficulty, score: state.score,
        durationMs: Number.isFinite(state.time) ? Math.min(3600000, Math.floor(state.time * 1000)) : NaN, kills: state.stats.kills, graze: state.graze,
        cleared: state.phase === 'victory' && (state.startStage ?? 0) === 0 };
    return validRun(run) ? run : null;
}
function compareRecords(a, b) {
    return b.score - a.score || a.submittedAt - b.submittedAt || (a.uid < b.uid ? -1 : a.uid > b.uid ? 1 : 0);
}
},
"ranking-api":function(exports,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.loadOnline = loadOnline;
exports.publishOnline = publishOnline;
exports.deleteOnline = deleteOnline;
const ranking_model_1 = __r("ranking-model");
const config = {
    projectId: 'jpmathlab',
    apiKey: 'AIzaSyD9mHiQ8Cyh4zJKbyhW_oYZkcu3WPMYw3k',
    authDomain: 'jpmathlab.firebaseapp.com',
    appId: '1:1061208248935:web:839fa3cc986bc687cebac2'
};
const root = 'https://jpmathlab-default-rtdb.asia-southeast1.firebasedatabase.app/cheonroeV1';
const seasons = { gale: 'season-20261231-2', first: 'season-20261120-1' };
const boardUrl = (season) => `${root}/${seasons[season]}`;
const appSdkUrl = 'https://www.gstatic.com/firebasejs/12.16.0/firebase-app.js';
const authSdkUrl = 'https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js';
const heroes = ['rin', 'golem', 'ryu', 'hanui', 'arang'];
const payloadFields = ['nickname', 'hero', 'difficulty', 'score', 'durationMs', 'kills', 'graze', 'cleared', 'submittedAt'];
let session;
function scope(difficulty, hero) {
    if ((difficulty !== 'normal' && difficulty !== 'story') || !heroes.includes(hero))
        throw new Error('랭킹 분류를 확인하지 못했어요. 다시 선택해 주세요.');
}
async function identity() {
    if (!session)
        session = (async () => {
            const [appSdk, authSdk] = await Promise.all([
                import(appSdkUrl), import(authSdkUrl)
            ]);
            const app = appSdk.getApps().find((candidate) => candidate.name === 'cheonroe-ranking-v1') || appSdk.initializeApp(config, 'cheonroe-ranking-v1');
            const auth = authSdk.getAuth(app);
            await auth.authStateReady();
            if (!auth.currentUser)
                await authSdk.signInAnonymously(auth);
            if (!auth.currentUser)
                throw new Error('No ranking identity');
            return auth.currentUser;
        })().catch(() => {
            session = undefined;
            throw new Error('랭킹 로그인에 연결하지 못했어요. 다시 시도해 주세요.');
        });
    return session;
}
async function request(url, options = {}, allowConflict = false) {
    let response;
    try {
        response = await fetch(url, { credentials: 'omit', cache: 'no-store', ...options, signal: AbortSignal.timeout(12000) });
    }
    catch {
        throw new Error('온라인 랭킹에 연결하지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요.');
    }
    if (allowConflict && response.status === 412)
        return response;
    if (response.status === 401 || response.status === 403)
        throw new Error('순위판이 아직 열리지 않았어요. 내 기록은 이 기기에 남아 있으니, 열린 뒤에 등록할 수 있어요.');
    if (response.status === 429)
        throw new Error('랭킹 요청이 많아요. 잠시 기다린 뒤 다시 시도해 주세요.');
    if (!response.ok)
        throw new Error('랭킹 요청에 실패했어요. 다시 시도해 주세요.');
    return response;
}
async function json(response) {
    try {
        return await response.json();
    }
    catch {
        throw new Error('랭킹 응답을 읽지 못했어요. 다시 불러와 주세요.');
    }
}
function publicRecord(value, uid, difficulty, hero) {
    if (!value || typeof value !== 'object' || Array.isArray(value) || !/^[A-Za-z0-9_-]{1,128}$/.test(uid))
        return null;
    const data = value;
    if (Object.keys(data).length !== payloadFields.length || !Object.keys(data).every(key => payloadFields.includes(key)))
        return null;
    if (!(0, ranking_model_1.validRun)(data) || data.difficulty !== difficulty || data.hero !== hero || typeof data.nickname !== 'string' || !(0, ranking_model_1.validNickname)(data.nickname) ||
        typeof data.submittedAt !== 'number' || !Number.isSafeInteger(data.submittedAt) || data.submittedAt <= 0)
        return null;
    return { hero: data.hero, difficulty: data.difficulty, score: data.score, durationMs: data.durationMs, kills: data.kills, graze: data.graze, cleared: data.cleared,
        nickname: data.nickname, submittedAt: data.submittedAt, uid };
}
async function loadOnline(difficulty, hero, season = 'gale') {
    const selected = hero === 'all' ? heroes : [hero];
    for (const id of selected)
        scope(difficulty, id);
    const query = new URLSearchParams({ orderBy: JSON.stringify('score'), limitToLast: '100' });
    let failed = null, failures = 0;
    const boards = await Promise.all(selected.map(async (id) => {
        let data;
        try {
            data = await json(await request(`${boardUrl(season)}/${difficulty}/${id}.json?${query}`));
        }
        catch (error) {
            failed = error;
            failures++;
            return [];
        }
        if (data === null)
            return [];
        if (!data || typeof data !== 'object' || Array.isArray(data))
            throw new Error('랭킹 목록을 읽지 못했어요. 다시 불러와 주세요.');
        return Object.entries(data).map(([uid, value]) => publicRecord(value, uid, difficulty, id)).filter((row) => row !== null);
    }));
    if (failures === selected.length)
        throw failed;
    return boards.flat().sort(ranking_model_1.compareRecords).slice(0, 100);
}
function payload(run, nickname) {
    return { nickname, hero: run.hero, difficulty: run.difficulty, score: run.score, durationMs: run.durationMs, kills: run.kills, graze: run.graze, cleared: run.cleared,
        submittedAt: { '.sv': 'timestamp' } };
}
async function publishOnline(run, nickname, onOwner) {
    if (!(0, ranking_model_1.validRun)(run))
        throw new Error('10초 이상 플레이한 완료 기록만 등록할 수 있어요.');
    if (!(0, ranking_model_1.validNickname)(nickname))
        throw new Error('별명은 한글, 영문, 숫자, 공백, _ . - 로 1~12자 입력해 주세요.');
    scope(run.difficulty, run.hero);
    const user = await identity();
    onOwner(user.uid);
    let token;
    try {
        token = await user.getIdToken();
    }
    catch {
        throw new Error('랭킹 로그인을 갱신하지 못했어요. 다시 등록해 주세요.');
    }
    const url = `${boardUrl('gale')}/${run.difficulty}/${run.hero}/${encodeURIComponent(user.uid)}.json?auth=${encodeURIComponent(token)}`;
    for (let attempt = 0; attempt < 3; attempt++) {
        const previousResponse = await request(url, { headers: { 'X-Firebase-ETag': 'true' } });
        const raw = await json(previousResponse);
        const previous = raw === null ? null : publicRecord(raw, user.uid, run.difficulty, run.hero);
        if (raw !== null && !previous)
            throw new Error('기존 기록을 확인하지 못했어요. 내 기록을 삭제한 뒤 다시 등록해 주세요.');
        const kept = !!previous && previous.score >= run.score;
        if (kept && previous.nickname === nickname)
            return { kept: true, uid: user.uid };
        if (previous) {
            const serverHeader = previousResponse.headers.get('date');
            const serverNow = serverHeader ? Date.parse(serverHeader) : Date.now();
            const age = (Number.isFinite(serverNow) ? serverNow : Date.now()) - previous.submittedAt;
            if (age < 10000)
                throw new Error(`기록은 10초 간격으로 갱신할 수 있어요. ${Math.max(1, Math.min(10, Math.ceil((10000 - age) / 1000)))}초 후 다시 시도해 주세요.`);
        }
        const etag = previousResponse.headers.get('etag');
        if (!etag)
            throw new Error('기록 갱신 상태를 확인하지 못했어요. 다시 등록해 주세요.');
        const response = await request(url, { method: 'PUT', headers: { 'Content-Type': 'application/json', 'if-match': etag }, body: JSON.stringify(payload(kept ? previous : run, nickname)) }, true);
        if (response.status !== 412)
            return { kept, uid: user.uid };
    }
    throw new Error('다른 창에서 기록이 바뀌었어요. 랭킹을 새로 불러온 뒤 다시 등록해 주세요.');
}
async function deleteOnline(difficulty, hero, season = 'gale') {
    scope(difficulty, hero);
    const user = await identity();
    let token;
    try {
        token = await user.getIdToken();
    }
    catch {
        throw new Error('랭킹 로그인을 갱신하지 못했어요. 다시 시도해 주세요.');
    }
    await request(`${boardUrl(season)}/${difficulty}/${hero}/${encodeURIComponent(user.uid)}.json?auth=${encodeURIComponent(token)}`, { method: 'DELETE' });
}
},
"ranking":function(exports,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.bindRanking = bindRanking;
const types_1 = __r("types");
const ranking_model_1 = __r("ranking-model");
const ranking_api_1 = __r("ranking-api");
{};
const key = 'jp-math-lab:cheonroe:v2:runs', profile = 'jp-math-lab:cheonroe:v1:ranking-profile';
const heroName = (id) => types_1.HEROES.find(h => h.id === id).name;
const modeName = (id) => id === 'normal' ? '아케이드' : '수련';
const read = (name) => { try {
    return localStorage.getItem(name);
}
catch {
    return null;
} };
const write = (name, value) => { try {
    localStorage.setItem(name, value);
    return true;
}
catch {
    return false;
} };
function json(name) { try {
    const v = JSON.parse(read(name) || '{}');
    return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
}
catch {
    return {};
} }
function bindRanking(options) {
    document.body.insertAdjacentHTML('beforeend', `<dialog id="ranking-dialog" class="ranking-dialog" aria-labelledby="ranking-title">
   <div class="rank-heading"><div><p class="eyebrow">JP MATH LAB · 천뢰 시즌 2 · 질풍</p><h2 id="ranking-title">철화전선 랭킹</h2></div><button type="button" class="icon-btn" id="rank-close" aria-label="랭킹 닫기">×</button></div>
   <div class="rank-modes" role="group" aria-label="랭킹 종류"><button data-rank-scope="online" aria-pressed="true">공개 랭킹</button><button data-rank-scope="past" aria-pressed="false">지난 시즌</button><button data-rank-scope="local" aria-pressed="false">내 기록</button><button id="rank-refresh" class="rank-refresh" type="button">새로고침 ↻</button></div>
   <div class="rank-filters"><label>난이도<select id="rank-difficulty"><option value="normal">아케이드 · 목숨 3</option><option value="story">수련 · 목숨 5</option></select></label><label>전사<select id="rank-hero"><option value="all">전체 전사</option>${types_1.HEROES.map(h => `<option value="${h.id}">${h.name} · ${h.epithet}</option>`).join('')}</select></label></div>
   <p class="rank-scope-note" id="rank-scope-note">난이도별 상위 100개 · 같은 점수는 공동 순위</p>
   <p class="rank-status" id="rank-status" role="status" aria-live="polite"></p>
   <div class="rank-list-wrap"><table class="rank-table" id="rank-table"><thead><tr><th scope="col">순위</th><th scope="col">닉네임 / 전사</th><th scope="col" aria-sort="descending">점수</th><th scope="col">결과</th></tr></thead><tbody id="rank-rows"></tbody></table><p id="rank-empty" class="rank-empty">아직 등록된 기록이 없어요.</p></div>
   <form id="rank-form" class="rank-form"><div class="rank-best" id="rank-best"></div><div class="rank-register-row"><label>공개 닉네임<input id="rank-nickname" maxlength="12" autocomplete="nickname" required placeholder="최대 12자"></label><button id="rank-submit" class="primary" type="submit">최고 점수 등록 <span>↗</span></button></div><p class="rank-publish-note" id="rank-publish-note">닉네임·전사·점수가 공개돼요. 난이도·전사별 최고 기록 1개를 보관합니다.</p></form>
   <div class="rank-footer"><span>한 판이 끝나면 점수를 등록할 수 있어요.</span><button type="button" id="rank-delete">내 공개 기록 삭제</button></div>
  </dialog>`);
    const $ = (id) => document.getElementById(id);
    const dialog = $('ranking-dialog'), difficulty = $('rank-difficulty'), hero = $('rank-hero');
    const nickname = $('rank-nickname'), submit = $('rank-submit'), remove = $('rank-delete');
    const cachedProfile = json(profile);
    nickname.value = typeof cachedProfile.nickname === 'string' ? cachedProfile.nickname : '';
    let owner = typeof cachedProfile.uid === 'string' ? cachedProfile.uid : '', scope = 'online', busy = false, requestId = 0, rows = [], status = '', closeAction = () => { };
    let memory = {};
    function localRuns() { const best = new Map(); for (const value of [...Object.values(json(key)), ...Object.values(memory)])
        if ((0, ranking_model_1.validRun)(value)) {
            const k = `${value.difficulty}:${value.hero}`, old = best.get(k);
            if (!old || value.score > old.score)
                best.set(k, value);
        } return [...best.values()]; }
    function candidate() { return localRuns().filter(r => r.difficulty === difficulty.value && (hero.value === 'all' || r.hero === hero.value)).sort((a, b) => b.score - a.score)[0]; }
    function markOwner(uid) { owner = uid; write(profile, JSON.stringify({ uid, nickname: nickname.value.trim() })); }
    function render() {
        const selected = candidate(), mode = difficulty.value, local = scope === 'local', past = scope === 'past';
        const list = local ? localRuns().filter(r => r.difficulty === mode && (hero.value === 'all' || r.hero === hero.value)).sort((a, b) => b.score - a.score).map(r => ({ ...r, nickname: '내 기록', submittedAt: 0, uid: r.hero })) : rows;
        $('rank-status').textContent = status;
        $('rank-empty').hidden = Boolean(list.length) || Boolean(status);
        $('rank-empty').textContent = local ? '아직 완주하거나 도전한 기록이 없어요.' : past ? '이 난이도와 전사에는 지난 시즌 기록이 없어요.' : '아직 공개 기록이 없어요. 첫 번째 점수에 도전하세요.';
        $('rank-table').hidden = !list.length;
        $('rank-form').classList.toggle('hidden', local || past);
        $('rank-scope-note').textContent = `${modeName(mode)} · ${hero.value === 'all' ? '전체 전사' : heroName(hero.value)} · ${local ? '이 브라우저의 기록' : past ? '질풍 전의 기록 / 지금 점수와는 따로 봐요' : '상위 100개 / 같은 점수는 공동 순위'}`;
        document.querySelectorAll('[data-rank-scope]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.rankScope === scope)); b.disabled = busy; });
        let last = -1, rank = 0;
        const children = list.map((r, index) => {
            if (r.score !== last)
                rank = index + 1;
            last = r.score;
            const tr = document.createElement('tr');
            if (!local && owner === r.uid)
                tr.classList.add('rank-own');
            const n = document.createElement('td');
            n.className = 'rank-place';
            n.textContent = String(rank).padStart(2, '0');
            const who = document.createElement('td'), name = document.createElement('strong'), details = document.createElement('span');
            name.textContent = r.nickname + (!local && owner === r.uid ? ' · 나' : '');
            details.textContent = `${heroName(r.hero)} · ${r.kills}격파 · 스친 탄 ${r.graze}`;
            who.append(name, details);
            const score = document.createElement('td');
            score.className = 'rank-score';
            score.textContent = r.score.toLocaleString();
            const result = document.createElement('td');
            result.className = r.cleared ? 'rank-clear' : '';
            result.textContent = r.cleared ? '클리어' : '도전';
            tr.append(n, who, score, result);
            return tr;
        });
        $('rank-rows').replaceChildren(...children);
        $('rank-best').textContent = selected ? `내 최고 · ${heroName(selected.hero)}  ${selected.score.toLocaleString()}점${selected.cleared ? ' · 클리어' : ''}` : '10초 이상 플레이한 뒤 한 판을 마치면 최고 기록이 남아요.';
        submit.disabled = busy || !selected || !options.canPublish;
        nickname.disabled = busy;
        difficulty.disabled = busy;
        hero.disabled = busy;
        $('rank-refresh').disabled = busy;
        remove.hidden = local || !owner;
        remove.disabled = busy || hero.value === 'all' || !options.canPublish;
        remove.title = hero.value === 'all' ? '전사를 선택하면 해당 전사의 공개 기록을 삭제할 수 있어요.' : '';
        $('rank-publish-note').textContent = !options.canPublish ? '검수 모드에서는 공개 기록을 등록하지 않습니다.' : '닉네임·전사·점수가 공개돼요. 난이도·전사별 최고 1개를 보관하며, 갱신은 10초 간격입니다.';
    }
    async function refresh() {
        const id = ++requestId, mode = difficulty.value, filter = hero.value;
        rows = [];
        if (scope === 'local') {
            status = '';
            render();
            return;
        }
        status = scope === 'past' ? '지난 시즌을 불러오는 중…' : '공개 랭킹을 불러오는 중…';
        render();
        try {
            const result = await (0, ranking_api_1.loadOnline)(mode, filter, scope === 'past' ? 'first' : 'gale');
            if (id !== requestId || !dialog.open)
                return;
            rows = result;
            status = '';
        }
        catch (error) {
            if (id !== requestId || !dialog.open)
                return;
            status = error instanceof Error ? error.message : '순위표에 연결하지 못했어요. 다시 시도해 주세요.';
        }
        render();
    }
    function open() { const current = options.getSelection(); difficulty.value = current.difficulty; hero.value = 'all'; scope = 'online'; closeAction = options.beforeOpen(); dialog.showModal(); void refresh(); }
    function close() { ++requestId; dialog.close(); closeAction(); closeAction = () => { }; }
    $('rank-close').onclick = close;
    dialog.addEventListener('cancel', e => { e.preventDefault(); close(); });
    $('rank-refresh').onclick = () => void refresh();
    difficulty.onchange = () => void refresh();
    hero.onchange = () => void refresh();
    document.querySelectorAll('[data-rank-scope]').forEach(b => b.onclick = () => { scope = b.dataset.rankScope; void refresh(); });
    nickname.oninput = () => nickname.setCustomValidity('');
    $('rank-form').onsubmit = async (e) => {
        e.preventDefault();
        const run = candidate(), name = nickname.value.trim();
        nickname.setCustomValidity((0, ranking_model_1.validNickname)(name) ? '' : '닉네임은 한글·영문·숫자와 공백 _ . - 를 사용해 1~12자로 입력해 주세요.');
        if (busy || !run || !options.canPublish || !$('rank-form').reportValidity())
            return;
        busy = true;
        status = '최고 점수를 등록하는 중…';
        render();
        try {
            const result = await (0, ranking_api_1.publishOnline)({ ...run }, name, markOwner);
            write(profile, JSON.stringify({ uid: result.uid, nickname: name }));
            await refresh();
            status = result.kept ? '더 높은 공개 기록이 있어 기존 점수를 보관했어요.' : '공개 랭킹에 등록했어요.';
        }
        catch (error) {
            status = error instanceof Error ? error.message : '등록하지 못했어요. 내 기록은 보관돼 있어요.';
        }
        finally {
            busy = false;
            render();
        }
    };
    remove.onclick = async () => {
        if (busy || hero.value === 'all' || !options.canPublish)
            return;
        const mode = difficulty.value, id = hero.value;
        busy = true;
        status = '내 공개 기록을 삭제하는 중…';
        render();
        try {
            await (0, ranking_api_1.deleteOnline)(mode, id, scope === 'past' ? 'first' : 'gale');
            await refresh();
            status = '선택한 전사의 공개 기록을 삭제했어요. 내 기록은 보관돼 있어요.';
        }
        catch (error) {
            status = error instanceof Error ? error.message : '삭제하지 못했어요. 다시 시도해 주세요.';
        }
        finally {
            busy = false;
            render();
        }
    };
    addEventListener('storage', e => { if (e.key === key && dialog.open)
        render(); });
    return {
        open,
        get isOpen() { return dialog.open; },
        record(state) {
            if (!options.canPublish)
                return;
            const run = (0, ranking_model_1.fromState)(state);
            if (!run)
                return;
            const store = () => { const latest = Object.fromEntries(localRuns().map(r => [`${r.difficulty}:${r.hero}`, r])); const k = `${run.difficulty}:${run.hero}`; if (!latest[k] || run.score > latest[k].score)
                latest[k] = { ...run }; memory = latest; write(key, JSON.stringify(latest)); };
            if (navigator.locks?.request)
                void navigator.locks.request(key, store).catch(store);
            else
                store();
        }
    };
}
},
"main":function(exports,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const practice_1 = __r("practice");
{};
{};
const engine_1 = __r("engine");
const renderer_1 = __r("renderer");
const audio_1 = __r("audio");
const ranking_1 = __r("ranking");
const stages_1 = __r("stages");
const progression_1 = __r("progression");
const types_1 = __r("types");
const icons = { sound: '<path d="m11 5-6 4H2v6h3l6 4V5Z"/><path d="M15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>', muted: '<path d="m11 5-6 4H2v6h3l6 4V5Z"/><path d="m16 9 6 6m0-6-6 6"/>',
    full: '<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>', exit: '<path d="M3 8h5V3m8 0v5h5M3 16h5v5m8 0v-5h5"/>', pause: '<path d="M8 5v14M16 5v14"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2m0 3h.01"/>', arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>', close: '<path d="m6 6 12 12M18 6 6 18"/>',
    rank: '<path d="M8 21h8m-4-4v4M7 4h10v5a5 5 0 0 1-10 0V4Z"/><path d="M7 6H4a3 3 0 0 0 3 4m10-4h3a3 3 0 0 1-3 4"/>', back: '<path d="M20 12H5m6-6-6 6 6 6"/>' };
const icon = (key) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[key]}</svg>`;
const asset = (name) => `${"./"}assets/${name}`;
const saved = (key, fallback) => { try {
    return localStorage.getItem(key) || fallback;
}
catch {
    return fallback;
} };
const save = (key, value) => { try {
    localStorage.setItem(key, value);
}
catch { } };
const params = new URLSearchParams(location.search), qaMode = params.get('qa') === '1';
const trial = window.__CHEONROE_TRIAL__ === true;
const BEST_KEY = 'cheonroe-best-gale';
const pad = (n) => String(Math.round(n)).padStart(7, '0');
const MARKS = ['꽃', '쇠', '뢰', '활', '혼'];
let selected = saved('cheonroe-hero', 'rin'), difficulty = saved('cheonroe-difficulty', 'normal'), chosenStage = 0;
if (!types_1.HEROES.some(h => h.id === selected))
    selected = 'rin';
if (difficulty !== 'normal' && difficulty !== 'story')
    difficulty = 'normal';
let best = Number(saved(BEST_KEY, '0')) || 0, ready = false, lastPhase = 'menu', screenshotPaused = false, lastStamp = 0, accumulator = 0, hudAt = 0;
const keys = new Set();
let dragDX = 0, dragDY = 0, touchCharge = false, dashPending = false, ultimatePending = false, touchFocus = false;
const engine = new engine_1.Engine(20261120), audio = new audio_1.AudioSystem();
audio.muted = saved('cheonroe-muted', 'false') === 'true';
const touch = matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;
document.body.classList.toggle('touch-device', touch);
document.querySelector('#app').innerHTML = `
<div id="stage-host" class="stage-host"></div>
<div id="world-labels" class="world-labels" aria-hidden="true"></div>
<div id="hud" class="hud hidden" aria-label="전투 정보">
 <div class="hud-left">
  <div class="pilot"><span class="pilot-seal" id="pilot-seal">꽃</span><div><span class="pilot-name" id="pilot-name">린</span><div id="lives" class="lives" aria-label="남은 목숨"></div></div><span class="power" id="power">강화 1</span></div>
  <div class="meter ult-meter"><span class="meter-label">필살 <b id="ult-name">홍련만개</b></span><div class="gauge"><i class="gauge-fill" id="gauge-fill"></i><i class="tick" style="left:33.3%"></i><i class="tick" style="left:66.6%"></i></div><b class="stock" id="gauge-stock">×1</b></div>
  <div class="meter"><span class="meter-label">회피</span><div id="dash-pips" class="dash-pips"></div><span class="meter-label">차지</span><div class="charge"><i id="charge-fill"></i></div></div>
  <div class="growth-status" id="growth-status"><div><b id="awakening-name">초심 · 1단</b><span id="awakening-damage">공격력 ×1.00</span></div><div id="awakening-pips" class="awakening-pips"></div><span id="awakening-skill"></span></div>
 </div>
 <div class="hud-center"><div class="stage-line"><span id="stage-num">첫째 마당</span><strong id="stage-name">붉은 달의 계곡</strong></div><div class="stage-progress"><i id="stage-fill"></i></div><div class="stage-tactic" id="stage-tactic"><b id="tactic-title"></b><span id="tactic-hint"></span></div></div>
 <div class="hud-right"><div class="score"><span>점수</span><b id="score">0000000</b><small>최고 <b id="hi">0000000</b></small></div>
  <div class="hud-buttons"><button id="practice-retry" class="tool-btn hidden">다시 수련</button><button id="pause" class="icon-btn" aria-label="일시 정지">${icon('pause')}</button><button id="fullscreen" class="icon-btn fs-btn" aria-label="전체 화면">${icon('full')}</button></div></div>
 <div id="boss-hud" class="boss-hud hidden"><div class="boss-names"><span id="boss-mark"></span><strong id="boss-title"></strong><span id="boss-phase" class="boss-phase"></span></div><div class="boss-track"><i id="boss-fill"></i></div><div id="attack-name" class="attack-name"></div><div id="attack-hint" class="attack-hint"></div></div>
 <div id="rush" class="rush" data-level="0" aria-label="기세"><b>기세</b><i><u id="rush-fill"></u></i><span id="rush-note"></span></div>
 <div id="combo" class="combo hidden"><strong>0</strong><span>연속</span></div>
 <div class="graze-chip"><span>스친 탄</span><b id="graze">0</b></div>
</div>
<div id="stage-intro" class="stage-intro hidden"><small id="intro-num">첫째 마당</small><h2 id="intro-name">붉은 달의 계곡</h2><span id="intro-sub"></span></div>
<div id="warning" class="warning hidden"><span>경고</span><strong id="warning-name">수호신 접근</strong><small>탄 사이의 틈을 놓치지 마라</small></div>
<div id="clear-panel" class="clear-panel hidden"><small>마당 돌파</small><h2 id="clear-name"></h2><p id="clear-bonus"></p><span id="clear-detail"></span><div id="clear-growth" class="clear-growth hidden"><b id="clear-growth-name"></b><span id="clear-growth-skill"></span><small id="clear-growth-stats"></small></div></div>
<div id="encounter-cue" class="encounter-cue hidden" role="status"><b id="encounter-title"></b><span id="encounter-hint"></span></div>
<div id="ultimate-cut" class="ultimate-cut hidden"><img id="ultimate-portrait" alt=""><div><small id="ultimate-en"></small><strong id="ultimate-name"></strong><span>적의 탄막이 모두 금화로</span></div></div>
<div id="notification" class="notification hidden" aria-live="polite"></div>
<div id="touch-controls" class="touch-controls hidden">
 <button id="touch-focus" class="touch-btn small" aria-pressed="false">집중</button>
 <div class="touch-cluster"><button id="touch-ult" class="touch-btn ult">필살<small id="touch-stock">×1</small></button><button id="touch-charge" class="touch-btn">차지</button><button id="touch-dash" class="touch-btn dash">회피</button></div>
</div>
<section id="menu" class="menu" aria-labelledby="title">
 <div class="menu-top"><a class="back-link" href="../">${icon('back')}<span>게임 목록</span></a><div class="menu-tools"><button class="tool-btn" id="open-practice" disabled>보스 패턴 수련</button><button class="tool-btn" id="open-ranking">${icon('rank')}<span>랭킹</span></button><button class="icon-btn" id="sound" aria-label="소리">${icon('sound')}</button><button class="icon-btn" id="help" aria-label="조작 방법">${icon('help')}</button><button class="icon-btn fs-btn" id="menu-fullscreen" aria-label="전체 화면">${icon('full')}</button></div></div>
 <div class="menu-body">
  <div class="title-block"><span class="seal">천<br>뢰</span><div><p class="eyebrow">제이피매쓰랩 오리지널 탄막 슈팅</p><h1 id="title">천뢰 <i>철화전선</i></h1><p class="tagline">멈추면 진다. 여덟 수호신을 단숨에 꿰뚫어라.</p></div></div>
  <div class="hero-row" role="group" aria-label="전사 선택">${types_1.HEROES.map((h, i) => `
   <button class="hero-card" data-hero="${h.id}" aria-pressed="false" style="--hero:${h.color}">
    <span class="hero-mark">${MARKS[i]}</span><img src="${asset(h.asset)}" alt="${h.epithet} ${h.name}" draggable="false">
    <span class="hero-info"><span class="hero-role">${h.role}</span><strong>${h.name}<small>${h.english}</small></strong><span class="hero-ult">필살 ${h.ultimate}</span></span>
   </button>`).join('')}</div>
  <div class="deploy">
   <div class="hero-copy"><b id="chosen-quote"></b><span id="chosen-ability"></span></div>
   <div class="mode" role="group" aria-label="난이도"><button data-difficulty="normal">아케이드<small>목숨 3 · 완주 6분 안팎</small></button><button data-difficulty="story">수련<small>목숨 5 · 마당 선택</small></button></div>
   <div class="chapters" id="chapters" role="group" aria-label="시작할 마당">${stages_1.STAGES.map((s, i) => `<button data-stage="${i}" title="${s.chapter} ${s.name}"><span>${s.mark}</span><small>${s.chapter}</small></button>`).join('')}</div>
   <p id="stage-preview" class="stage-preview"></p>
   <button id="start" class="start" disabled><span id="start-label">전장 준비 중</span>${icon('arrow')}</button>
  </div>
  <p class="menu-foot"><span>최고 기록 <b id="best">0000000</b></span><span class="key-hint"><kbd>방향키</kbd> 이동 <kbd>Shift</kbd> 집중 <kbd>C</kbd> 회피 <kbd>Z</kbd> 차지 <kbd>X</kbd> 필살 <kbd>F</kbd> 전체화면</span></p>
 </div>
</section>
<div id="overlay" class="game-overlay hidden"><div class="result-panel"><p class="eyebrow" id="result-eyebrow"></p><h2 id="result-title"></h2><p id="result-copy"></p><div id="result-stats" class="result-stats"></div>
 <div class="result-actions"><button id="resume" class="primary hidden">전장으로 돌아가기 ${icon('arrow')}</button><button id="retry" class="primary">다시 출격 <kbd>R</kbd> ${icon('arrow')}</button><button id="result-ranking" class="result-rank" aria-haspopup="dialog">점수 등록 · 랭킹</button></div>
 <button id="return" class="text-btn">전사 다시 선택</button></div></div>
<div id="rotate-hint" class="rotate-hint"><span>⟲</span>가로로 돌려 주세요</div>
<dialog id="help-dialog"><button id="help-close" class="icon-btn dialog-close" aria-label="도움말 닫기">${icon('close')}</button><p class="eyebrow">전투 안내</p><h2>탄막 속에도 길은 있다.</h2>
 <p class="help-lead">사격은 자동입니다. 피하는 데 집중하세요. 판정은 전사 가슴의 <b>작은 흰 점</b> 하나뿐입니다.</p>
 <dl><div><dt>이동</dt><dd>방향키 / WASD · 모바일은 화면 아무 곳이나 드래그(손가락은 전사를 가리지 않아요)</dd></div>
 <div><dt>집중</dt><dd>Shift를 누르는 동안 천천히 움직이고 스침 범위가 보입니다. 린은 부채탄이 한 줄로 모여 보스에게 강해집니다.</dd></div>
 <div><dt>회피</dt><dd>C(또는 K) · 이동 방향으로 순간 돌진하며 잠깐 무적. 2회 저장, 1.7초마다 회복. 탄을 아슬아슬하게 넘기면 <b>완벽 회피</b> — 시간이 느려지고 회피가 바로 돌아옵니다.</dd></div>
 <div><dt>스침</dt><dd>탄이 몸 가까이 스치면 점수와 필살 게이지가 찹니다.</dd></div>
 <div><dt>기세</dt><dd>적을 끊임없이 격파하고 탄을 스치면 기세가 오릅니다. 세상이 더 빨라지는 대신 공격력과 격파 점수가 커져요. 맞으면 바로 꺼집니다.</dd></div>
 <div><dt>붉은 선</dt><dd>붉은 예고선이나 띠가 뜨면 곧 그 자리로 돌격해 옵니다. 선 자체는 아프지 않으니 위아래로 비켜나세요.</dd></div>
 <div><dt>근접</dt><dd>적에게 바짝 붙으면 <b>근접 공격</b>이 저절로 나가 추가 피해를 줍니다. 근접 격파는 점수 ×1.5. <b>근접 공격은 탄을 막지 않으니</b> 회피와 필살기로 빠져나오세요. 무진이 가장 멀리 닿아요.</dd></div>
 <div><dt>차지</dt><dd>Z를 누르고 있다가 떼면 강한 공격. 각성할수록 모으는 속도와 위력이 높아집니다.</dd></div>
 <div><dt>각성</dt><dd>마당 돌파마다 각성 +1. 동행 무기와 비전이 열리고 공격력이 높아집니다. 피격 시에도 각성은 유지됩니다. 새로 출격하면 1단부터, 수련은 선택한 마당에 맞는 각성으로 시작합니다.</dd></div>
 <div><dt>필살기</dt><dd>X / Space · 게이지 100마다 1회. 화면의 탄을 모두 금화로 바꾸고 잠시 무적.</dd></div></dl>
 <p class="manual-note">아케이드: 목숨 3, 첫째 마당부터 끝까지 · 수련: 목숨 5, 느린 탄, 원하는 마당부터<br>P 일시 정지 · F 전체 화면 · 마당마다 다른 공략 · 돌파마다 각성 상승 · 여덟 수호신 격파 시 클리어 · 화면을 빨리 비우면 다음 적이 바로 옵니다</p>
 <button id="help-play" class="primary">알겠어 ${icon('arrow')}</button></dialog>`;
const $ = (id) => document.getElementById(id);
const view = new renderer_1.GameRenderer($('stage-host'));
view.showHitboxes = params.get('hitbox') === '1';
const ranking = (0, ranking_1.bindRanking)({ getSelection: () => ({ hero: selected, difficulty }), canPublish: !qaMode && !trial, beforeOpen: () => { const wasPlaying = engine.state.phase === 'playing'; if (wasPlaying)
        togglePause(); return () => { if (wasPlaying && engine.state.phase === 'paused')
        togglePause(); }; } });
$('open-ranking').onclick = ranking.open;
$('result-ranking').onclick = ranking.open;
if (trial) {
    $('open-ranking').remove();
    $('result-ranking').style.display = 'none';
    document.querySelector('.back-link')?.remove();
    document.querySelector('.menu-top').insertAdjacentHTML('afterbegin', '<span class="trial-tag">시험판 · 순위에는 올라가지 않아요</span>');
}
let reducedMotion = saved('cheonroe-motion', String(view.reducedMotion)) === 'true';
view.reducedMotion = reducedMotion;
function worldWidth() { return Math.max(1040, Math.min(1520, types_1.HEIGHT * innerWidth / Math.max(1, innerHeight))); }
function syncWorld() { const w = worldWidth(); engine.setWorld(w); view.setWorld(engine.W); }
syncWorld();
addEventListener('resize', syncWorld);
function updateSettings() {
    $('sound').innerHTML = icon(audio.muted ? 'muted' : 'sound');
    $('sound').setAttribute('aria-label', audio.muted ? '소리 켜기' : '소리 끄기');
    const fs = !!document.fullscreenElement;
    document.querySelectorAll('.fs-btn').forEach(b => { b.innerHTML = icon(fs ? 'exit' : 'full'); b.setAttribute('aria-label', fs ? '전체 화면 끝내기' : '전체 화면'); });
    document.documentElement.classList.toggle('reduced-motion', reducedMotion);
}
updateSettings();
document.addEventListener('fullscreenchange', () => { updateSettings(); if (!document.fullscreenElement && engine.state.phase === 'playing')
    togglePause(); });
$('sound').onclick = () => { audio.setMuted(!audio.muted); save('cheonroe-muted', String(audio.muted)); updateSettings(); };
async function enterFullscreen() {
    if (document.fullscreenElement || !document.documentElement.requestFullscreen)
        return;
    try {
        await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
    }
    catch { }
    try {
        await screen.orientation.lock?.('landscape');
    }
    catch { }
}
function toggleFullscreen() { if (document.fullscreenElement)
    void document.exitFullscreen();
else
    void enterFullscreen(); }
$('fullscreen').onclick = toggleFullscreen;
$('menu-fullscreen').onclick = toggleFullscreen;
let helpWasPlaying = false;
function openHelp() { helpWasPlaying = engine.state.phase === 'playing'; if (helpWasPlaying)
    togglePause(); $('help-dialog').showModal(); }
function closeHelp() { $('help-dialog').close(); if (helpWasPlaying && engine.state.phase === 'paused')
    togglePause(); helpWasPlaying = false; }
$('help').onclick = openHelp;
$('help-close').onclick = closeHelp;
$('help-play').onclick = closeHelp;
$('help-dialog').addEventListener('cancel', e => { e.preventDefault(); closeHelp(); });
function selectHero(id) {
    selected = id;
    save('cheonroe-hero', id);
    const h = (0, types_1.heroDef)(id);
    document.querySelectorAll('[data-hero]').forEach(c => { const on = c.dataset.hero === id; c.classList.toggle('selected', on); c.setAttribute('aria-pressed', String(on)); });
    $('chosen-quote').textContent = h.description;
    $('chosen-ability').textContent = h.ability;
    document.documentElement.style.setProperty('--accent', h.color);
}
function selectDifficulty(d) {
    difficulty = d;
    save('cheonroe-difficulty', d);
    document.querySelectorAll('[data-difficulty]').forEach(b => { const on = b.dataset.difficulty === d; b.classList.toggle('active', on); b.setAttribute('aria-pressed', String(on)); });
    $('chapters').classList.toggle('locked', d === 'normal');
    if (d === 'normal')
        chosenStage = 0;
    selectStage(chosenStage);
}
function selectStage(i) {
    chosenStage = difficulty === 'normal' ? 0 : i;
    document.querySelectorAll('[data-stage]').forEach(b => { const on = Number(b.dataset.stage) === chosenStage; b.classList.toggle('active', on); b.setAttribute('aria-pressed', String(on)); b.disabled = difficulty === 'normal' && b.dataset.stage !== '0'; });
    if (engine.state.phase === 'menu') {
        engine.state.stage = chosenStage;
    }
    const tactic = stages_1.STAGE_TACTICS[chosenStage], growth = (0, progression_1.getAwakening)(selected, difficulty === 'story' ? chosenStage + 1 : 1);
    $('stage-preview').textContent = `${tactic.title} · ${tactic.hint} / 출격 각성 ${growth.rank}단`;
}
document.querySelectorAll('[data-hero]').forEach(c => c.onclick = () => selectHero(c.dataset.hero));
document.querySelectorAll('[data-difficulty]').forEach(b => b.onclick = () => selectDifficulty(b.dataset.difficulty));
document.querySelectorAll('[data-stage]').forEach(b => b.onclick = () => selectStage(Number(b.dataset.stage)));
selectHero(selected);
selectDifficulty(difficulty);
$('best').textContent = pad(best);
$('hi').textContent = pad(best);
function clearInputs() { keys.clear(); dragDX = 0; dragDY = 0; touchCharge = false; dashPending = false; ultimatePending = false; movePointer = null; document.querySelectorAll('.touch-btn.pressed').forEach(el => el.classList.remove('pressed')); }
let introUntil = 0, warningUntil = 0, cutUntil = 0, clearUntil = 0, notifyAt = 0, nearLabelAt = 0, encounterUntil = 0;
function clearOverlays() { for (const id of ['stage-intro', 'warning', 'ultimate-cut', 'notification', 'clear-panel', 'clear-growth', 'encounter-cue'])
    $(id).classList.add('hidden'); introUntil = warningUntil = cutUntil = clearUntil = notifyAt = encounterUntil = 0; $('world-labels').replaceChildren(); }
let shownRush = 0;
let drill = null;
const practiceUI = (0, practice_1.bindPractice)(asset, settings => { drill = settings; startGame(); });
$('open-practice').onclick = () => practiceUI.open(drill?.hero ?? selected);
$('practice-retry').onclick = () => startGame();
function startGame() {
    if (!ready)
        return;
    clearInputs();
    clearOverlays();
    void enterFullscreen();
    syncWorld();
    engine.seed(drill || qaMode ? 20261120 : (Date.now() ^ (Math.random() * 0x7fffffff)) >>> 0);
    engine.start(drill?.hero ?? selected, drill?.speed ?? difficulty, chosenStage, drill);
    $('practice-retry').classList.toggle('hidden', !drill);
    $('hi').textContent = pad(best);
    view.reset();
    audio.reset();
    void audio.unlock();
    document.body.classList.add('in-game');
    $('menu').classList.add('hidden');
    $('hud').classList.remove('hidden');
    $('overlay').classList.add('hidden');
    $('touch-controls').classList.toggle('hidden', !touch);
    if (drill) {
        const stage = stages_1.STAGES[drill.stage];
        $('stage-num').textContent = stage.chapter;
        $('stage-name').textContent = stage.name;
    }
    lastPhase = 'playing';
    screenshotPaused = false;
    accumulator = 0;
    const h = (0, types_1.heroDef)(engine.state.hero);
    $('pilot-name').textContent = `${h.name} · ${h.epithet}`;
    $('pilot-seal').textContent = MARKS[types_1.HEROES.indexOf(h)];
    $('ult-name').textContent = h.ultimate;
    for (const e of engine.state.events.splice(0))
        onEvent(e);
    updateHud();
    $('start').blur();
}
$('start').onclick = () => { drill = null; startGame(); };
$('retry').onclick = startGame;
function menu() {
    drill = null;
    clearInputs();
    clearOverlays();
    engine.start(selected, difficulty, chosenStage);
    engine.state.phase = 'menu';
    engine.state.events = [];
    audio.setActive(false);
    view.reset();
    document.body.classList.remove('in-game');
    $('menu').classList.remove('hidden');
    $('hud').classList.add('hidden');
    $('overlay').classList.add('hidden');
    $('touch-controls').classList.add('hidden');
    lastPhase = 'menu';
}
$('return').onclick = menu;
function togglePause() {
    const s = engine.state;
    if (s.phase !== 'playing' && s.phase !== 'paused')
        return;
    const paused = s.phase === 'playing';
    engine.pause(paused);
    clearInputs();
    audio.setActive(!paused);
    syncPhase();
}
$('pause').onclick = togglePause;
$('resume').onclick = togglePause;
const handled = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'KeyZ', 'KeyX', 'KeyC', 'KeyK', 'ShiftLeft', 'ShiftRight', 'KeyP', 'Escape', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyF']);
addEventListener('keydown', e => {
    if (practiceUI.dialog.open || $('help-dialog').open || ranking.isOpen)
        return;
    const playing = engine.state.phase === 'playing';
    if (engine.state.phase !== 'menu' && handled.has(e.code))
        e.preventDefault();
    if (drill && !e.repeat && e.code === 'KeyR') {
        startGame();
        return;
    }
    if (!e.repeat && e.code === 'KeyF') {
        toggleFullscreen();
        return;
    }
    if (!e.repeat && (e.code === 'KeyP' || e.code === 'Escape')) {
        togglePause();
        return;
    }
    if (!e.repeat && playing && (e.code === 'KeyX' || e.code === 'Space'))
        ultimatePending = true;
    if (!e.repeat && playing && (e.code === 'KeyC' || e.code === 'KeyK'))
        dashPending = true;
    if (engine.state.phase === 'menu' && e.code === 'Enter') {
        if (!(e.target instanceof HTMLElement) || !e.target.closest('button,a,input,select,textarea'))
            startGame();
        return;
    }
    if ((engine.state.phase === 'gameover' || engine.state.phase === 'victory') && e.code === 'KeyR') {
        startGame();
        return;
    }
    keys.add(e.code);
});
addEventListener('keyup', e => keys.delete(e.code));
addEventListener('blur', () => { clearInputs(); if (engine.state.phase === 'playing')
    togglePause(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) {
    clearInputs();
    if (engine.state.phase === 'playing')
        togglePause();
} });
const host = $('stage-host');
let movePointer = null, lastX = 0, lastY = 0;
host.addEventListener('pointerdown', e => { if (engine.state.phase !== 'playing')
    return; e.preventDefault(); movePointer = e.pointerId; host.setPointerCapture(e.pointerId); lastX = e.clientX; lastY = e.clientY; void audio.unlock(); });
host.addEventListener('pointermove', e => { if (movePointer !== e.pointerId)
    return; const k = view.worldPerPixel() * (e.pointerType === 'mouse' ? 1 : 1.25); dragDX += (e.clientX - lastX) * k; dragDY += (e.clientY - lastY) * k; lastX = e.clientX; lastY = e.clientY; });
for (const name of ['pointerup', 'pointercancel', 'lostpointercapture'])
    host.addEventListener(name, e => { if (e.pointerId === movePointer)
        movePointer = null; });
function holdButton(id, on) { const b = $(id); b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); b.setPointerCapture(e.pointerId); on(true); b.classList.add('pressed'); }); for (const name of ['pointerup', 'pointercancel', 'lostpointercapture'])
    b.addEventListener(name, () => { on(false); b.classList.remove('pressed'); }); }
holdButton('touch-charge', v => touchCharge = v);
holdButton('touch-dash', v => { if (v)
    dashPending = true; });
holdButton('touch-ult', v => { if (v)
    ultimatePending = true; });
$('touch-focus').onclick = () => { touchFocus = !touchFocus; $('touch-focus').setAttribute('aria-pressed', String(touchFocus)); };
function notice(text, duration = 1400) { $('notification').textContent = text; $('notification').classList.remove('hidden'); notifyAt = performance.now() + duration; }
function label(x, y, text, cls = '') {
    const box = $('world-labels');
    if (box.childElementCount > 18)
        return;
    const { left, top } = view.toScreen(x, y);
    const span = document.createElement('span');
    span.className = `floating ${cls}`;
    span.textContent = text;
    span.style.left = `${left * 100}%`;
    span.style.top = `${top * 100}%`;
    box.append(span);
    setTimeout(() => span.remove(), cls ? 1100 : 800);
}
function retrigger(el) { el.classList.remove('show'); void el.offsetWidth; el.classList.add('show'); }
function onEvent(e) {
    const s = engine.state;
    view.event(e, s);
    audio.event(e, s.hero, s.stage);
    switch (e.kind) {
        case 'kill':
            if (e.value && (e.big || Math.random() < .35))
                label(e.x, e.y, `${e.text ? e.text + '  ' : ''}+${e.value.toLocaleString()}`);
            break;
        case 'pickup':
            if (e.text)
                label(e.x, e.y - 30, e.text, 'item');
            break;
        case 'perfect':
            label(e.x, e.y - 70, '완벽 회피!', 'perfect');
            break;
        case 'near': {
            const now = performance.now();
            if (now - nearLabelAt > 1400) {
                nearLabelAt = now;
                label(e.x + 10, e.y - 56, ['베기!', '쾅!', '연타!', '찌르기!', '휘감기!'][types_1.HEROES.findIndex(h => h.id === s.hero)], 'item');
            }
            break;
        }
        case 'hurt':
            notice(s.player.hp > 0 ? '피격! 잠시 무적 · 흰 점만 피하면 돼요' : '격추', 1300);
            break;
        case 'extend':
            notice('목숨 +1', 1600);
            break;
        case 'encounter':
            $('encounter-title').textContent = e.text || '';
            $('encounter-hint').textContent = e.sub || '';
            $('encounter-cue').classList.remove('hidden');
            retrigger($('encounter-cue'));
            encounterUntil = performance.now() + 1900;
            break;
        case 'awaken': {
            const growth = (0, progression_1.getAwakening)(s.hero, s.player.awakening, s.player.power);
            $('clear-growth-name').textContent = `${growth.name} · 각성 ${growth.rank}단`;
            $('clear-growth-skill').textContent = growth.unlock;
            $('clear-growth-stats').textContent = `공격력 ×${growth.damageMultiplier.toFixed(2)} · 피격 시에도 유지`;
            $('clear-growth').classList.remove('hidden');
            break;
        }
        case 'stage': {
            const st = stages_1.STAGES[e.value ?? 0];
            $('intro-num').textContent = st.chapter;
            $('intro-name').textContent = st.name;
            $('intro-sub').textContent = st.sub;
            $('stage-num').textContent = st.chapter;
            $('stage-name').textContent = st.name;
            $('encounter-cue').classList.add('hidden');
            encounterUntil = 0;
            $('stage-intro').classList.remove('hidden');
            retrigger($('stage-intro'));
            introUntil = performance.now() + 1300;
            break;
        }
        case 'warning':
            $('warning-name').textContent = `${e.text} · ${e.sub}`;
            $('warning').classList.remove('hidden');
            warningUntil = performance.now() + 1500;
            break;
        case 'attack':
        case 'phase': {
            const el = $('attack-name');
            el.textContent = e.text || '';
            retrigger(el);
            $('attack-hint').textContent = stages_1.STAGES[s.stage].boss.phases.flatMap(p => p.attacks).find(a => a.name === e.text)?.hint ?? '';
            if (e.kind === 'phase')
                notice('수호신의 형태가 바뀐다', 1100);
            break;
        }
        case 'rage':
            notice('수호신 폭주! 지금 몰아치세요', 1500);
            break;
        case 'boss': {
            $('encounter-cue').classList.add('hidden');
            encounterUntil = 0;
            const el = $('attack-name');
            el.textContent = s.attackName;
            retrigger(el);
            $('attack-hint').textContent = '';
            break;
        }
        case 'stageclear':
            $('encounter-cue').classList.add('hidden');
            encounterUntil = 0;
            $('clear-name').textContent = e.text || '';
            $('clear-bonus').textContent = `+${(e.value ?? 0).toLocaleString()}`;
            $('clear-detail').textContent = e.sub || '';
            $('clear-panel').classList.remove('hidden');
            retrigger($('clear-panel'));
            clearUntil = performance.now() + 2300;
            break;
        case 'ultimate': {
            $('stage-intro').classList.add('hidden');
            introUntil = 0;
            const h = (0, types_1.heroDef)(s.hero);
            $('ultimate-en').textContent = h.ultimateEn;
            $('ultimate-name').textContent = h.ultimate;
            $('ultimate-portrait').setAttribute('src', asset(h.asset));
            $('ultimate-cut').classList.remove('hidden');
            retrigger($('ultimate-cut'));
            cutUntil = performance.now() + (reducedMotion ? 500 : 800);
            break;
        }
    }
}
function syncPhase() {
    const s = engine.state;
    if (s.phase === lastPhase)
        return;
    lastPhase = s.phase;
    const overlay = $('overlay');
    if (s.phase === 'playing') {
        overlay.classList.add('hidden');
        audio.setActive(true);
        return;
    }
    if (s.phase === 'menu')
        return;
    overlay.classList.remove('hidden');
    const paused = s.phase === 'paused', won = s.phase === 'victory';
    $('result-eyebrow').textContent = paused ? '일시 정지 · 잠시 숨 고르기' : won ? '모든 마당 돌파 · 천뢰 완' : `${stages_1.STAGES[s.stage].chapter} · ${stages_1.STAGES[s.stage].name}`;
    $('result-title').textContent = paused ? '멈춘 시간.' : won ? '하늘에 고요가 돌아왔다.' : '다시, 탄막 속으로.';
    $('result-copy').textContent = paused ? `각성 ${s.player.awakening}단 · ${(0, progression_1.getAwakening)(s.hero, s.player.awakening).unlock}` : won ? '여덟 수호신을 모두 쓰러뜨렸습니다.' : '회피(C)로 탄 사이를 뚫고, 위험하면 필살기로 탄막을 지우세요.';
    $('resume').classList.toggle('hidden', !paused);
    $('retry').classList.toggle('hidden', paused && !drill);
    $('result-stats').classList.toggle('hidden', paused);
    $('result-ranking').classList.toggle('hidden', !!drill);
    if (drill) {
        $('result-eyebrow').textContent = '보스 패턴 수련';
        $('result-title').textContent = paused ? '수련 일시 정지' : won ? '수련 성공' : '다시 도전';
        $('result-copy').textContent = s.attackName + ' · 같은 조건으로 다시 수련할 수 있습니다.';
    }
    if (!paused) {
        if (!drill)
            ranking.record(s);
        $('result-stats').innerHTML = `<div><span>점수</span><strong>${s.score.toLocaleString()}</strong></div><div><span>도달</span><strong>${s.stats.stagesCleared >= stages_1.STAGES.length ? '완주' : stages_1.STAGES[s.stage].chapter}</strong></div><div><span>격파</span><strong>${s.stats.kills}</strong></div><div><span>스친 탄</span><strong>${s.graze}</strong></div><div><span>완벽 회피</span><strong>${s.stats.perfects}</strong></div><div><span>시간</span><strong>${Math.floor(s.time / 60)}:${String(Math.floor(s.time % 60)).padStart(2, '0')}</strong></div>`;
        if (!drill && s.score > best) {
            best = s.score;
            save(BEST_KEY, String(best));
            $('best').textContent = pad(best);
            $('hi').textContent = pad(best);
        }
        if (won)
            setTimeout(() => { if (engine.state.phase === 'victory')
                audio.setActive(false); }, 2400);
        else
            audio.setActive(false);
    }
}
function updateHud() {
    const s = engine.state, p = s.player;
    $('score').textContent = pad(s.score);
    if (!drill && s.score > best)
        $('hi').textContent = pad(s.score);
    $('lives').innerHTML = Array.from({ length: Math.max(p.maxHp, p.hp) }, (_, i) => `<span class="life ${i >= p.hp ? 'lost' : ''}">◆</span>`).join('');
    $('lives').setAttribute('aria-label', `남은 목숨 ${p.hp}개`);
    $('power').textContent = `사격 ${p.power}`;
    const growth = (0, progression_1.getAwakening)(s.hero, p.awakening, p.power);
    $('awakening-name').textContent = `${growth.name} · ${growth.rank}단`;
    $('awakening-damage').textContent = `공격력 ×${growth.damageMultiplier.toFixed(2)}`;
    $('awakening-pips').innerHTML = Array.from({ length: 8 }, (_, i) => `<i class="${i < growth.rank ? 'filled' : ''}"></i>`).join('');
    $('awakening-skill').textContent = growth.rank >= 4 ? `${growth.supportCount}기 동행 · ${growth.chargeName}` : growth.rank >= 2 ? `${growth.supportCount}기 동행 · 다음 각성에 더 강하게` : '수호신 격파 → 동행 무기 개방';
    $('growth-status').title = growth.nextUnlock;
    $('gauge-fill').style.width = `${p.gauge / types_1.GAUGE_MAX * 100}%`;
    const stock = Math.floor(p.gauge / types_1.GAUGE_PER_STOCK);
    $('gauge-stock').textContent = `×${stock}`;
    $('gauge-stock').classList.toggle('ready', stock > 0);
    $('touch-stock').textContent = `×${stock}`;
    $('touch-ult').classList.toggle('ready', stock > 0 && p.ultimateTimer <= 0);
    $('dash-pips').innerHTML = Array.from({ length: engine_1.DASH_MAX }, (_, i) => { const fill = i < p.dashCharges ? 1 : i === p.dashCharges ? 1 - p.dashRecharge / engine_1.DASH_RECHARGE : 0; return `<i style="--f:${fill}" class="${i < p.dashCharges ? 'full' : ''}"></i>`; }).join('');
    $('touch-dash').classList.toggle('ready', p.dashCharges > 0);
    $('charge-fill').style.width = `${p.charge / 1.2 * 100}%`;
    $('graze').textContent = String(s.graze);
    const st = stages_1.STAGES[s.stage];
    $('stage-fill').style.width = `${Math.min(100, s.bossDefeated ? 100 : s.stageTime / st.bossAt * 100)}%`;
    const tactic = stages_1.STAGE_TACTICS[s.stage];
    $('tactic-title').textContent = tactic.title;
    $('tactic-hint').textContent = tactic.hint;
    $('stage-tactic').classList.toggle('hidden', s.bossActive || s.bossDefeated);
    const boss = s.enemies.find(e => e.boss);
    $('boss-hud').classList.toggle('hidden', !boss);
    if (boss) {
        $('boss-fill').style.width = `${Math.max(0, boss.hp / boss.maxHp * 100)}%`;
        const attack = st.boss.phases[boss.phase].attacks[boss.attack];
        const tempo = stages_1.bossTempo[attack.tempo], extra = s.stage === 0 ? .15 : 0;
        const beat = boss.shield > 0 ? '등장' : boss.attackTime < tempo.warning + extra ? (attack.cue ?? tempo.cue) : boss.attackTime >= attack.dur - tempo.recovery - extra ? '반격 기회' : '';
        $('boss-mark').textContent = beat || st.boss.mark;
        $('boss-title').textContent = `${st.boss.name} · ${st.boss.title}`;
        $('boss-phase').textContent = '◆'.repeat(Math.max(0, s.bossPhases - boss.phase - 1)) + '◇'.repeat(Math.min(s.bossPhases, boss.phase + 1));
    }
    $('boss-hud').classList.toggle('raging', s.bossRage);
    const level = (0, types_1.rushLevel)(s.rush), rushBox = $('rush');
    rushBox.dataset.level = String(level);
    $('rush-fill').style.width = `${s.rush * 100}%`;
    $('rush-note').textContent = level ? `공격 +${Math.round(s.rush * 25)}% · 점수 ×${(1 + s.rush).toFixed(1)}` : '';
    if (level > shownRush && level >= 2)
        notice(level === 3 ? '기세 최고조!' : '기세가 오른다!', 700);
    shownRush = level;
    $('combo').classList.toggle('hidden', s.combo < 5);
    $('combo').querySelector('strong').textContent = String(s.combo);
}
function frame(now) {
    const dt = Math.min(.05, (now - lastStamp) / 1000 || .016);
    lastStamp = now;
    const playing = engine.state.phase === 'playing' && !screenshotPaused;
    const input = {
        x: Number(keys.has('ArrowRight') || keys.has('KeyD')) - Number(keys.has('ArrowLeft') || keys.has('KeyA')),
        y: Number(keys.has('ArrowDown') || keys.has('KeyS')) - Number(keys.has('ArrowUp') || keys.has('KeyW')),
        focus: keys.has('ShiftLeft') || keys.has('ShiftRight') || touchFocus, charge: keys.has('KeyZ') || touchCharge,
        ultimate: keys.has('KeyX') || keys.has('Space') || ultimatePending, dash: keys.has('KeyC') || keys.has('KeyK') || dashPending,
        drag: { dx: dragDX, dy: dragDY }
    };
    if (playing) {
        accumulator += dt;
        let stepped = false;
        while (accumulator >= 1 / 120) {
            engine.step(1 / 120, input);
            accumulator -= 1 / 120;
            if (!stepped) {
                stepped = true;
                input.drag = { dx: 0, dy: 0 };
                dragDX = 0;
                dragDY = 0;
            }
        }
        if (stepped && engine.state.hitstop <= 0) {
            ultimatePending = false;
            dashPending = false;
        }
        audio.tick(dt, engine.state);
    }
    else {
        accumulator = 0;
        dragDX = 0;
        dragDY = 0;
    }
    for (const e of engine.state.events.splice(0))
        onEvent(e);
    if (now - hudAt > 60) {
        updateHud();
        hudAt = now;
    }
    syncPhase();
    if (introUntil && now > introUntil) {
        $('stage-intro').classList.add('hidden');
        introUntil = 0;
    }
    if (warningUntil && now > warningUntil) {
        $('warning').classList.add('hidden');
        warningUntil = 0;
    }
    if (cutUntil && now > cutUntil) {
        $('ultimate-cut').classList.add('hidden');
        cutUntil = 0;
    }
    if (clearUntil && now > clearUntil) {
        $('clear-panel').classList.add('hidden');
        clearUntil = 0;
    }
    if (notifyAt && now > notifyAt) {
        $('notification').classList.add('hidden');
        notifyAt = 0;
    }
    if (encounterUntil && now > encounterUntil) {
        $('encounter-cue').classList.add('hidden');
        encounterUntil = 0;
    }
    view.render(engine.state, playing || engine.state.phase === 'menu' ? dt : 0, input.focus, screenshotPaused || engine.state.phase === 'paused');
    requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
async function init() {
    try {
        await view.load(n => { $('start-label').textContent = `전장 준비 ${Math.round(n * 100)}%`; });
        ready = true;
        $('open-practice').disabled = false;
        $('start').disabled = false;
        $('start-label').textContent = '출격';
    }
    catch (error) {
        $('start-label').textContent = '새로고침해 다시 불러오기';
        $('chosen-ability').textContent = '원화를 불러오지 못했습니다. 연결을 확인하고 새로고침해 주세요.';
        console.error(error);
    }
}
void init();
if (qaMode) {
    const win = window;
    win.__CHEONROE_VIEW__ = view;
    win.__THREE_GAME_DIAGNOSTICS__ = { get renderer() { return { ...view.renderer.info, ...view.renderer.info.render, ...view.renderer.info.memory }; }, get state() { return view.diagnostics(engine.state).state; }, get performance() { return view.diagnostics(engine.state).performance; } };
    const advance = (seconds, intent = {}, invulnerable = false) => {
        const empty = { x: 0, y: 0, focus: false, charge: false, ultimate: false, dash: false, ...intent };
        for (let t = 0; t < seconds; t += 1 / 120) {
            if (invulnerable)
                engine.state.player.invulnerable = Math.max(engine.state.player.invulnerable, .5);
            engine.step(1 / 120, empty);
            if (engine.state.events.length > 400)
                engine.state.events.splice(0, 300);
        }
        for (const e of engine.state.events.splice(0))
            if (['stage', 'boss', 'attack', 'phase', 'warning', 'awaken', 'stageclear', 'encounter'].includes(e.kind))
                onEvent(e);
        updateHud();
        syncPhase();
    };
    win.__THREE_GAME_TEST_HOOKS__ = {
        seed: (n) => engine.seed(n),
        async setState(name, opts = {}) {
            while (!ready)
                await new Promise(r => setTimeout(r, 40));
            screenshotPaused = false;
            if (name === 'menu') {
                menu();
                return { state: name };
            }
            const stage = opts.stage ?? 0;
            selectHero(opts.hero ?? (name.startsWith('ultimate-') ? name.slice(9) : 'rin'));
            selectDifficulty(stage > 0 ? 'story' : 'normal');
            selectStage(stage);
            startGame();
            if (opts.awakening !== undefined)
                engine.state.player.awakening = Math.max(1, Math.min(8, opts.awakening));
            if (opts.power !== undefined)
                engine.state.player.power = Math.max(1, Math.min(4, opts.power));
            if (opts.seconds === undefined && name.startsWith('boss')) {
                for (let k = 0; k < 90 && !engine.state.bossActive; k++)
                    advance(.5, {}, true);
                advance(2.2, {}, true);
            }
            else
                advance(opts.seconds ?? 10, {}, true);
            if (opts.bossPhase !== undefined) {
                const b = engine.state.enemies.find(e => e.boss);
                if (!b)
                    throw Error('Boss inspection requires a spawned boss');
                const phases = engine.stageDef.boss.phases, phase = Math.max(0, Math.min(phases.length - 1, opts.bossPhase | 0));
                b.phase = phase;
                b.attack = Math.max(0, Math.min(phases[phase].attacks.length - 1, opts.bossAttack ?? 0));
                b.attackTime = 0;
                b.shield = 0;
                b.hp = b.maxHp * ((phase === 0 ? 1 : phases[phase - 1].until) + phases[phase].until) / 2;
                engine.state.attackName = phases[phase].attacks[b.attack].name;
                $('attack-name').textContent = engine.state.attackName;
                engine.state.attackTime = 0;
                engine.state.bullets = [];
                engine.state.shots = [];
                engine.state.lasers = [];
            }
            if (name === 'boss-phase2' || name === 'boss-phase3') {
                const boss = engine.state.enemies.find(e => e.boss);
                boss.hp = boss.maxHp * (name === 'boss-phase2' ? .6 : .3) + 1;
                advance(.1, {}, true);
                boss.hp -= 2;
                engine.state.shots.push({ id: 9e6, kind: 'shot', x: boss.x, y: boss.y, vx: 1, vy: 0, r: 200, damage: 1, age: 0, life: 1, pierce: false });
                advance(2.5, {}, true);
            }
            if (name.startsWith('ultimate-')) {
                engine.state.player.gauge = 300;
                engine.step(1 / 120, { x: 0, y: 0, focus: false, charge: false, ultimate: true, dash: false });
                for (const e of engine.state.events.splice(0))
                    onEvent(e);
            }
            if (name === 'paused')
                togglePause();
            if (name === 'gameover') {
                engine.state.player.hp = 0;
                engine.state.phase = 'gameover';
                syncPhase();
            }
            if (name === 'victory') {
                engine.state.phase = 'victory';
                syncPhase();
            }
            $('stage-intro').classList.add('hidden');
            $('warning').classList.add('hidden');
            updateHud();
            return { state: name };
        },
        setPausedForScreenshot: (value) => { screenshotPaused = value; if (value)
            view.stabilizeForCapture(); },
        setReducedMotion: (value) => { view.reducedMotion = value; reducedMotion = value; updateSettings(); },
        showHitboxes: (value) => { view.showHitboxes = value; },
        renderFrames: (n = 30, play = false, intent = {}) => { for (let i = 0; i < n; i++) {
            if (play) {
                engine.step(1 / 60, { x: 0, y: 0, focus: false, charge: false, ultimate: false, dash: false, ...intent });
                for (const e of engine.state.events.splice(0))
                    onEvent(e);
            }
            view.render(engine.state, 1 / 60, !!intent.focus, false);
        } updateHud(); },
        defeatBoss: () => { const b = engine.state.enemies.find(e => e.boss); if (!b)
            return false; b.phase = engine.stageDef.boss.phases.length - 1; b.shield = 0; b.hp = 1; engine.state.shots.push({ id: 9e7, kind: 'shot', x: b.x, y: b.y, vx: 1, vy: 0, r: 300, damage: 5, age: 0, life: 1, pierce: false }); return true; },
        advance,
        getState: () => structuredClone(engine.state),
        getAudio: () => ({ state: audio.context?.state, active: audio.active, muted: audio.muted }),
    };
}
}},__c={};function __r(k){if(__c[k])return __c[k].exports;const m=__c[k]={exports:{}};__m[k](m.exports,m);return m.exports;}
__r('main');
