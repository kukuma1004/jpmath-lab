import {audio} from '../audio/audio';
import {ANGLE_SPEED, DT, PLAYER_CHARGE_TIME} from '../config/constants';
import {AIM_KEYS} from '../input/input';
import {WindStreaks, traceWind} from '../render/windStreaks';
import {BANDS, CENTER_SCORE, FAR_DISTANCE, FINAL_TARGET_AMPLITUDE, FINAL_TARGET_PERIOD_MS, FLOOR_HEIGHT, MAX_COURSE_SEED, MAX_POWER, MAX_SCORE, MAX_SHOT_SCORE, MAX_SLOPE, MIN_SLOPE, NEAR_DISTANCE, SLOPE_SCALE, WALL_SPAN, angleDegrees, courseFromSeed, formatTenths, heightAt, isCenter, movingTargetOffset, scoreShot, shotFlightMs, slopeForDegrees, summarize, type TargetAim, type TargetResult, type TargetShot} from './course';
import {BEST_KEY, LADDER_BEST_KEY, ladderBest, targetBest, readLocal, writeLocal} from './records';
import {deleteScore, loadBoard, publishLadder, publishScore, type RecordRow} from './ranking';
import {LADDER_SECTION_SIZE, LADDER_STAGES, LEGACY_LADDER_STAGES, PRECISE_LADDER_CHARGE_MS, summarizeLadder, type LadderResult} from './ladder';
import {drawCliff, drawBarricade, drawGateFace, drawPromotionTarget, drawPracticeTrail} from './rangeArt';
import './range.css';

const WIDTH = 1152;
const HEIGHT = 640;
const MUZZLE_X = 87;
const LINE_Y = 380;
const NEAR_TARGET_X = 840;
const FAR_TARGET_X = 1010;
const SCALE_Y = 0.32;
const CHARGE_MS = PLAYER_CHARGE_TIME * 1000;
const WALL_HINT = '가운데 돌벽을 넘겨 표적을 맞히세요';
const FINAL_HINT = '마지막 발 · 탄이 닿을 때의 표적 위치를 노리세요';
const TAP_MS = 120;
const NICKNAME_KEY = 'jpml.warureu.target.nickname.v1';
const OWNER_KEY = 'jpml.warureu.target.owner.v8';
const LADDER_OWNER_KEY = 'jpml.warureu.ladder.owner.v2';
const LEGACY_LADDER_OWNER_KEY = 'jpml.warureu.ladder.owner.v1';
const TRIALS = [
  ['기초 조준','#78e6ce'], ['성벽 돌파','#8ae6ff'], ['장거리 협곡','#ffad83'],
  ['상하 통로','#b8e0a5'], ['정밀 관문','#d0b6ff'],
] as const;

function missReason(shot: TargetShot): string {
  if (shot.stop === 'ceiling') return '천장에 막혔어요.';
  if (shot.stop === 'wall') return '돌벽에 막혔어요.';
  if (shot.stop === 'floor') return '표적에 닿기 전에 떨어졌어요.';
  return `중심보다 ${formatTenths(shot.distanceTenths)} ${shot.offset < 0 ? '아래' : '위'}로 지나갔어요.`;
}

function shotFeedback(shot: TargetShot): string {
  if (shot.stop === 'wall') return '돌벽에 맞았어요 · +0.0점';
  if (shot.stop === 'ceiling') return '천장에 막혔어요 · +0.0점';
  if (shot.stop === 'floor') return '표적에 닿기 전에 떨어졌어요 · +0.0점';
  const where = shot.distanceTenths === 0 ? '표적 중심' :
    `중심보다 ${formatTenths(shot.distanceTenths)} ${shot.offset < 0 ? '아래' : '위'}`;
  return `${where} · +${formatTenths(shot.points)}점`;
}

function showShot(token: HTMLElement, shot: TargetShot, index: number): void {
  token.textContent = formatTenths(shot.points);
  token.dataset.hit = !shot.points ? 'miss' : isCenter(shot) ? 'center' : shot.points >= 500 ? 'inner' : 'outer';
  token.removeAttribute('aria-current');
  token.title = shotFeedback(shot);
  token.setAttribute('aria-label', `${index + 1}번째 · ${token.title}`);
}

function makeSmokePuff(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const smoke = ctx.createRadialGradient(32, 24.32, 0, 32, 32, 32);
  smoke.addColorStop(0, 'rgba(58,54,56,.69)');
  smoke.addColorStop(.54, 'rgba(87,78,77,.5)');
  smoke.addColorStop(1, 'rgba(128,108,93,0)');
  ctx.fillStyle = smoke;
  ctx.fillRect(0, 0, 64, 64);
  return canvas;
}
type Phase = 'ready' | 'flight' | 'feedback' | 'result';

interface RenderShot {
  shot: TargetShot;
  start: number;
  flightMs: number;
  wind: number;
}

export class TargetRange {
  private readonly root = document.createElement('section');
  private readonly rockTexture = new Image();
  private readonly portrait = new Image();
  private readonly controls = new AbortController();
  private readonly ctx: CanvasRenderingContext2D;
  private readonly canvasSize: ResizeObserver;
  private readonly windCanvas: HTMLCanvasElement;
  private readonly breeze: WindStreaks;
  private readonly board: HTMLDialogElement;
  private readonly reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  private animation = 0;
  private lastFrame = 0;
  private destroyed = false;
  private boardRequest = 0;
  private legacyBoard = false;
  private busy = false;
  private needsPaint = true;
  private objectAspect = 1;
  private phase: Phase = 'ready';
  private aims: TargetAim[] = [];
  private recent: TargetShot[] = [];
  private seed = 0;
  private finalMotionStart = 0;
  private paintedLift = 0;
  private targets = courseFromSeed(1);
  private aim: TargetAim = {power:0, slope:100};
  private aimDegrees = 45;
  private aimInputs = new Map<string, {dir: -1 | 1; repeatAt: number}>();
  private aimButtons: HTMLButtonElement[];
  private hold: {start: number; previousPower: number} | null = null;
  private trajectory: RenderShot | null = null;
  private result: TargetResult | LadderResult | null = null;
  private registration: TargetResult | LadderResult | null = null;
  private practice: {index: number; last: TargetShot; attempts: number; passes: number; originalAngle: number} | null = null;
  private onlineOwner: string;

  constructor(container: HTMLElement, portrait: string, close: () => void, private readonly ladder = false,
    private readonly cannon?: CanvasImageSource) {
    this.onlineOwner = readLocal(this.ownerKey);
    const title = ladder ? '포격 승급전' : '표적 10발';
    this.root.className = 'target-mode';
    this.root.toggleAttribute('data-ladder', ladder);
    this.root.setAttribute('aria-label', title);
    this.root.innerHTML = `
      <div class="target-shell">
        <header class="target-header">
          <button class="btn ghost target-back" type="button" data-action="close">← 돌아가기</button>
          <div class="target-title"><h1>${title}</h1>${ladder ? '<small data-trial-label></small>' : ''}</div>
          <button class="btn target-board" type="button" data-action="board">누적 순위</button>
        </header>
        <div class="target-scoreboard">
          <span><small>${ladder ? '단계' : '이번 발'}</small><strong data-round></strong></span>
          <span><small>거리 · 높이</small><strong data-distance></strong></span>
          <span><small>바람</small><strong data-wind></strong></span>
          <span><small>${ladder ? '통과 기준' : '합계'}</small><strong data-score></strong></span>
        </div>
        <div class="target-field">
          <canvas class="target-wind" aria-hidden="true"></canvas>
          <canvas width="${WIDTH}" height="${HEIGHT}" aria-label="높낮이가 있는 표적과 엄폐물을 넘겨 쏘는 사격장"></canvas>
          <div class="target-note" data-feedback role="status" aria-live="polite"></div>
          <section class="target-finish" hidden aria-label="도전 결과">
            <div class="target-result-card">
              <p data-course-result>10발 완료</p><strong data-total></strong><p data-best></p>
              ${ladder ? '<div class="target-stage-result" data-stage-result hidden><strong data-stage-gap></strong><p data-stage-points></p><p data-stage-reason hidden></p></div>' : ''}
              <div class="target-result-actions">
                <button class="btn primary" type="button" data-action="submit">순위에 등록</button>
                <button class="btn" type="button" data-action="retry">다시 도전</button>
                ${ladder ? '<button class="btn" type="button" data-action="practice" hidden>이 단계 연습</button>' : ''}
              </div>
            </div>
          </section>
        </div>
        <div class="target-control">
          <ol class="target-shots" aria-label="${ladder ? '단계별 통과 결과' : '10발 득점'}" data-shots></ol>
          ${ladder ? '<div class="practice-stats" hidden><strong>연습 · 순위 제외</strong><span data-practice-count></span><span data-practice-score></span></div>' : ''}
          <div class="target-aim-controls">
            <div class="target-adjust target-angle">
              <button type="button" class="kbtn charge-cancel" data-action="cancel-charge" aria-label="힘 취소" hidden>취소</button>
              <button class="kbtn" type="button" data-angle="-1" aria-label="포신 내리기">▼<small>↓</small></button>
              <div class="angle-read"><output data-slope aria-label="발사 각도" aria-live="off"></output><small>각도</small></div>
              <button class="kbtn" type="button" data-angle="1" aria-label="포신 올리기">▲<small>↑</small></button>
            </div>
            <div class="target-adjust target-charge">
              <label for="target-power">힘 <span data-power aria-hidden="true"></span></label>
              <progress id="target-power" max="${MAX_POWER}" value="0"></progress>
            </div>
          </div>
          <button class="fire target-fire" type="button"><span>힘 시작</span><small>Space</small></button>
        </div>
        <p class="target-tip">↑↓ 각도 · 스페이스바 한 번으로 힘 시작, 다시 눌러 발사</p>
      </div>
      <dialog class="target-dialog" aria-labelledby="target-rank-title">
        <header><h2 id="target-rank-title">${ladder ? '승급전 누적 순위' : '누적 순위'}</h2><button class="btn ghost" type="button" data-action="dismiss">닫기</button></header>
        ${ladder ? `<div class="target-course-options" aria-label="승급전 코스"><button class="btn ghost" type="button" data-action="current-board" aria-pressed="true">${LADDER_STAGES.length}단계</button><button class="btn ghost" type="button" data-action="legacy-board" aria-pressed="false">이전 ${LEGACY_LADDER_STAGES.length}단계</button></div><p class="target-online-status" data-legacy-best hidden></p>` : ''}
        <form class="target-submit" hidden>
          <strong data-register-score></strong>
          <label for="target-nickname">공개 별명</label>
          <input id="target-nickname" name="nickname" maxlength="12" required autocomplete="off" spellcheck="false" placeholder="별명 1~12자">
          <button class="btn primary" type="submit">기록 등록</button>
        </form>
        <p class="target-online-status">${ladder ? '통과 단계순 · 동점은 누적 정확도순 · 둘 다 같으면 공동 순위' : `합계 점수순 · 동점이면 중앙 명중(${formatTenths(CENTER_SCORE)}점 이상) 횟수순 · 둘 다 같으면 공동 순위`}</p>
        <p class="target-online-status" data-online role="status" aria-live="polite"></p>
        <ol class="target-ranking" data-ranking aria-label="상위 50위"></ol>
        <div class="target-board-actions"><button class="btn ghost" type="button" data-action="reload">새로고침</button><button class="btn ghost" type="button" data-action="remove" hidden>내 등록 삭제</button></div>
      </dialog>`;
    container.appendChild(this.root);
    const canvas = this.select<HTMLCanvasElement>('canvas[aria-label]');
    this.ctx = canvas.getContext('2d')!;
    const windCanvas = this.windCanvas = this.select<HTMLCanvasElement>('.target-wind');
    const air = windCanvas.getContext('2d')!;
    this.breeze = new WindStreaks(() => {
      air.clearRect(0, 0, windCanvas.width, windCanvas.height);
      air.fillStyle = '#e0f7ff';
      air.strokeStyle = '#294962';
    }, (x, y, length, bend, thickness, alpha) => {
      air.beginPath();
      traceWind(air, x, y, length, bend, thickness);
      air.globalAlpha = alpha * .55;
      air.lineWidth = Math.max(.85, thickness * .65);
      air.stroke();
      air.globalAlpha = alpha;
      air.fill();
    });
    this.canvasSize = new ResizeObserver(entries => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (!width || !height) continue;
        if (entry.target === windCanvas) {
          const scale = Math.min(1, 1440 / width, 960 / height);
          const rasterWidth = Math.ceil(width * scale);
          const rasterHeight = Math.ceil(height * scale);
          if (windCanvas.width !== rasterWidth) windCanvas.width = rasterWidth;
          if (windCanvas.height !== rasterHeight) windCanvas.height = rasterHeight;
        } else {
          const density = Math.min(devicePixelRatio || 1, matchMedia('(pointer: coarse)').matches ? 1.5 : 2);
          const rasterWidth = Math.min(WIDTH * 2, Math.ceil(width * density));
          const rasterHeight = Math.min(HEIGHT * 2, Math.ceil(height * density));
          if (canvas.width !== rasterWidth || canvas.height !== rasterHeight) {
            canvas.width = rasterWidth;
            canvas.height = rasterHeight;
            this.ctx.setTransform(rasterWidth / WIDTH, 0, 0, rasterHeight / HEIGHT, 0, 0);
            this.sceneryKey = -1;
          }
          this.objectAspect = Math.min(2.6, height * WIDTH / (width * HEIGHT));
          this.needsPaint = true;
        }
      }
    });
    this.canvasSize.observe(canvas);
    this.canvasSize.observe(windCanvas);
    this.board = this.select('dialog');
    const { signal } = this.controls;
    this.board.addEventListener('close', () => {
      this.syncAimButtons();
      if (this.phase === 'ready') this.focusFire();
    }, {signal});
    this.portrait.addEventListener('load', () => { this.needsPaint = true; }, { signal });
    this.rockTexture.addEventListener('load', () => {
      this.sceneryKey = -1;
      this.needsPaint = true;
    }, {signal});
    this.rockTexture.src = new URL('art/bg_quarry.webp', document.baseURI).href;
    if (portrait) this.portrait.src = portrait;
    this.aimButtons = Array.from(this.root.querySelectorAll<HTMLButtonElement>('[data-angle]'));
    const fire = this.select<HTMLButtonElement>('.target-fire');
    for (const button of this.aimButtons) {
      const dir = Number(button.dataset.angle) as -1 | 1;
      button.addEventListener('pointerdown', event => {
        if (event.button !== 0 || !this.canAim()) return;
        event.preventDefault();
        try { button.setPointerCapture(event.pointerId); } catch { /* 일부 브라우저의 합성 입력 */ }
        this.startAim(`pointer:${event.pointerId}`, dir);
        button.classList.add('held');
      }, {signal});
      const end = (event: PointerEvent) => {
        this.aimInputs.delete(`pointer:${event.pointerId}`);
        button.classList.remove('held');
      };
      for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) button.addEventListener(type, end, {signal});
      button.addEventListener('click', event => {
        if (event.detail === 0 && this.canAim()) this.adjustAngle(ANGLE_SPEED * DT * dir);
      }, {signal});
    }
    window.addEventListener('keydown', event => {
      if (this.board.open) return;
      const focusedButton = event.target instanceof Element ? event.target.closest('button') : null;
      const chargeKey = event.code === 'Space';
      if (event.code === 'Escape' && this.hold) {
        event.preventDefault();
        this.cancelCharge();
      } else if (chargeKey) {
        if (focusedButton && focusedButton !== fire) return;
        event.preventDefault();
        if (!event.repeat) this.pressFire();
      } else {
        const key = AIM_KEYS[event.code];
        if (!key) return;
        event.preventDefault();
        if (!event.repeat) this.startAim(event.code, key === 'aimUp' || key === 'aimL' ? 1 : -1);
      }
    }, {signal});
    window.addEventListener('keyup', event => this.aimInputs.delete(event.code), {signal});
    const suspendInput = () => { this.clearAim(); this.endCharge(false); };
    window.addEventListener('blur', suspendInput, {signal});
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) suspendInput();
    }, {signal});
    this.root.addEventListener('click', event => {
      const button = (event.target as HTMLElement).closest<HTMLButtonElement>('button');
      const action = button?.dataset.action;
      if (button === fire) this.pressFire();
      if (action === 'cancel-charge') this.cancelCharge();
      if (action === 'close') {
        if (this.practice) this.leavePractice();
        else {
          suspendInput();
          if (this.phase === 'result' || !this.aims.length || window.confirm('지금 나가면 이번 도전은 끝나요. 처음 화면으로 돌아갈까요?')) close();
          else if (this.phase === 'ready') this.focusFire();
        }
      }
      if (action === 'retry') this.reset();
      if (action === 'practice') this.startPractice();
      if (action === 'board' || action === 'submit') this.openBoard(action === 'submit');
      if ((action === 'legacy-board' || action === 'current-board') && !this.busy) this.showCourseBoard(action === 'legacy-board');
      if (action === 'dismiss') this.board.close();
      if (action === 'reload') void this.refreshBoard();
      if (action === 'remove') void this.removeOnline();
    }, {signal});
    this.select('form').addEventListener('submit', event => { event.preventDefault(); void this.submitOnline(); }, {signal});
    this.reset();
    this.animation = requestAnimationFrame(this.update);
  }

  destroy(): void {
    this.destroyed = true;
    this.endCharge(false);
    this.controls.abort();
    this.canvasSize.disconnect();
    cancelAnimationFrame(this.animation);
    this.root.remove();
  }

  private select<T extends HTMLElement = HTMLElement>(selector: string): T {
    return this.root.querySelector<T>(selector)!;
  }

  private get ownerKey(): string { return this.legacyBoard ? LEGACY_LADDER_OWNER_KEY : this.ladder ? LADDER_OWNER_KEY : OWNER_KEY; }
  private get boardMode() { return this.legacyBoard ? 'legacy-ladder' as const : this.ladder; }

  private get roundIndex(): number {
    if (this.practice) return this.practice.index;
    return Math.min(this.targets.length - 1, this.phase === 'result' ? this.recent.length - 1 : this.recent.length);
  }

  private get target() { return this.targets[this.roundIndex]!; }

  private readyNote(): string {
    if (!this.ladder) return this.target.moving ? FINAL_HINT : WALL_HINT;
    const stage = LADDER_STAGES[this.roundIndex]!;
    if (this.practice) {
      const {last, attempts} = this.practice;
      if (!attempts) return '점선은 직전 궤적이에요 · 이 단계만 반복 연습';
      if (last.points >= stage.passPoints) return `연습 통과! · ${formatTenths(last.points)}점`;
      return `${missReason(last)} · ${formatTenths(stage.passPoints - last.points)}점 부족`;
    }
    if (stage.ceiling) return `${stage.name} · ${stage.wall ? '위아래 엄폐물 사이를 통과하세요' : '천장 아래로 쏘세요'}`;
    return `${stage.name} · 금색 원 안에 맞히면 다음 단계`;
  }
  private get score() { return this.recent.reduce((total, shot) => total + shot.points, 0); }

  private finalPhase(now: number): number {
    return Math.floor(Math.max(0, now - this.finalMotionStart)) % FINAL_TARGET_PERIOD_MS;
  }

  private reset(): void {
    if (this.ladder) {
      this.targets = [...LADDER_STAGES];
    } else {
      const seed = 1 + Math.floor(Math.random() * MAX_COURSE_SEED);
      this.seed = seed === this.seed ? seed % MAX_COURSE_SEED + 1 : seed;
      this.targets = courseFromSeed(this.seed);
    }
    this.finalMotionStart = 0;
    this.paintedLift = 0;
    this.sceneryKey = -1;
    this.phase = 'ready';
    this.root.removeAttribute('data-flight');
    this.clearAim();
    this.aimDegrees = 45;
    this.aim = {power:0, slope:100};
    this.aims = [];
    this.recent = [];
    this.result = null;
    this.trajectory = null;
    this.needsPaint = true;
    this.select('.target-finish').hidden = true;
    delete this.select('[data-feedback]').dataset.impact;
    this.select('[data-feedback]').textContent = this.readyNote();
    this.refreshHud();
    this.focusFire();
  }

  private focusFire(): void {
    this.select<HTMLButtonElement>('.target-fire').focus({preventScroll:true});
  }

  // Keep the completed attempt intact. Practice never appends to aims or recent.
  private startPractice(): void {
    if (this.phase !== 'result' || !this.result || !('cleared' in this.result) || this.result.cleared >= this.targets.length) return;
    const index = this.result.cleared;
    this.practice = {index, last:this.result.shots[index]!, attempts:0, passes:0, originalAngle:this.aimDegrees};
    this.root.setAttribute('data-practice', '');
    this.select('.target-finish').hidden = true;
    this.select('.target-back').textContent = '← 결과로';
    this.select('[data-shots]').hidden = true;
    this.select('.practice-stats').hidden = false;
    this.practiceReady();
  }

  private practiceReady(): void {
    const {attempts, passes, last} = this.practice!;
    this.phase = 'ready';
    this.select('[data-practice-count]').textContent = `${attempts}회 중 ${passes}회 통과`;
    this.select('[data-practice-score]').textContent = `직전 ${formatTenths(last.points)}점`;
    const note = this.select('[data-feedback]');
    delete note.dataset.impact;
    note.textContent = this.readyNote();
    this.refreshHud();
    this.needsPaint = true;
    if (!this.board.open) this.focusFire();
  }

  private leavePractice(): void {
    this.endCharge(false);
    this.clearAim();
    this.aimDegrees = this.practice!.originalAngle;
    const {slope, power} = this.aims.at(-1)!;
    this.aim = {slope, power};
    this.practice = null;
    this.trajectory = null;
    this.phase = 'result';
    this.root.removeAttribute('data-flight');
    this.root.removeAttribute('data-practice');
    this.select('.target-back').textContent = '← 돌아가기';
    this.select('[data-shots]').hidden = false;
    this.select('.practice-stats').hidden = true;
    this.select('.target-finish').hidden = false;
    this.refreshHud();
    this.needsPaint = true;
    this.select<HTMLButtonElement>('[data-action=retry]').focus({preventScroll:true});
  }

  private refreshHud(): void {
    this.select('[data-round]').textContent = `${this.roundIndex + 1} / ${this.targets.length}`;
    const trial = this.ladder ? Math.floor(this.roundIndex / LADDER_SECTION_SIZE) : 0;
    if (this.ladder) {
      this.root.dataset.trial = String(trial);
      this.select('[data-trial-label]').textContent = TRIALS[trial]![0];
    }
    const {distance, height, moving} = this.target;
    const elevation = moving ? '상하 이동' : `${height > 0 ? '+' : ''}${height}`;
    this.select('[data-distance]').textContent = `${distance} · ${elevation}`;
    this.select('[data-wind]').textContent = this.target.wind === 0 ? '잔잔' : `${this.target.wind > 0 ? '밀어줌 →' : '맞바람 ←'} ${Math.abs(this.target.wind)}`;
    this.select('[data-score]').textContent = `${formatTenths(this.ladder ? LADDER_STAGES[this.roundIndex]!.passPoints : this.score)}점`;
    this.syncAimButtons();
    this.select<HTMLButtonElement>('.target-fire').disabled = this.phase !== 'ready';
    this.paintAngle();
    this.paintPower();
    if (this.practice) return;
    const start = trial * LADDER_SECTION_SIZE;
    const slots = this.ladder ? Math.min(LADDER_SECTION_SIZE,this.targets.length-start) : this.targets.length;
    this.select('[data-shots]').replaceChildren(...Array.from({length:slots}, (_, slot) => {
      const index = start + slot;
      const el = document.createElement('li');
      el.dataset.shotIndex = String(index);
      const shot = this.recent[index];
      if (shot) this.paintShot(el, shot, index);
      else {
        el.textContent = String(index + 1);
        if (index === this.recent.length && this.phase !== 'result') el.setAttribute('aria-current', 'step');
        el.setAttribute('aria-label', this.ladder ? `${index + 1}단계 ${this.phase === 'result' ? '미도달' : '대기'}` : `${index + 1}번째 대기`);
      }
      return el;
    }));
  }

  private paintShot(el: HTMLElement, shot: TargetShot, index: number): void {
    showShot(el, shot, index);
    if (this.ladder) {
      const passed = shot.points >= LADDER_STAGES[index]!.passPoints;
      el.dataset.hit = passed ? 'center' : 'miss';
      el.textContent = passed ? '통과' : '실패';
      el.title = `${passed ? '통과' : '탈락'} · ${el.title}`;
      el.setAttribute('aria-label', `${index + 1}단계 · ${el.title}`);
    }
  }

  private canAim(): boolean {
    return this.phase === 'ready' && !this.hold && !this.board.open;
  }

  private startAim(id: string, dir: -1 | 1): void {
    if (!this.canAim() || this.aimInputs.has(id)) return;
    this.aimInputs.set(id, {dir, repeatAt:performance.now() + TAP_MS});
    this.adjustAngle(ANGLE_SPEED * DT * dir);
  }

  private clearAim(): void {
    this.aimInputs.clear();
    for (const button of this.aimButtons) button.classList.remove('held');
  }

  private syncAimButtons(): void {
    for (const button of this.aimButtons) button.disabled = !this.canAim();
  }

  private adjustAngle(delta: number): void {
    this.aimDegrees = Math.max(angleDegrees(MIN_SLOPE), Math.min(angleDegrees(MAX_SLOPE), this.aimDegrees + delta));
    const next = slopeForDegrees(this.aimDegrees);
    if (next === this.aim.slope) return;
    this.aim.slope = next;
    this.paintAngle();
    this.needsPaint = true;
  }

  private paintAngle(): void {
    const degrees = angleDegrees(this.aim.slope);
    this.select('[data-slope]').textContent = `${this.ladder ? degrees.toFixed(1) : Math.round(degrees)}°`;
  }

  private paintPower(): void {
    const power = formatTenths(this.aim.power);
    this.select('[data-power]').textContent = power;
    this.select<HTMLProgressElement>('#target-power').value = this.aim.power;
  }

  private pressFire(): void {
    if (this.phase !== 'ready' || this.board.open) return;
    if (this.hold) {
      this.endCharge(true);
      return;
    }
    this.hold = {start: performance.now(), previousPower: this.aim.power};
    this.clearAim();
    this.syncAimButtons();
    this.aim.power = 0;
    this.paintPower();
    this.root.classList.add('target-charging');
    this.select('[data-action=cancel-charge]').hidden = false;
    delete this.select('[data-feedback]').dataset.impact;
    this.select('.target-fire span').textContent = '발사';
    this.select('[data-feedback]').textContent = this.target.moving ? '표적과 힘을 보고 다시 눌러 발사' : '원하는 힘에서 다시 눌러 발사';
    audio.charge(0);
  }

  private chargePower(now: number, start: number): number {
    const chargeMs = this.ladder && this.roundIndex >= 30 ? PRECISE_LADDER_CHARGE_MS : CHARGE_MS;
    const cycle = (Math.max(0, now - start) / chargeMs) % 2;
    return Math.round((1 - Math.abs(1 - cycle)) * MAX_POWER);
  }

  private cancelCharge(): void {
    if (!this.hold) return;
    this.endCharge(false);
    this.focusFire();
  }

  private endCharge(release: boolean): void {
    const hold = this.hold;
    if (!hold) return;
    const now = performance.now();
    this.hold = null;
    this.aim.power = release ? this.chargePower(now, hold.start) : hold.previousPower;
    this.paintPower();
    this.root.classList.remove('target-charging');
    this.select('[data-action=cancel-charge]').hidden = true;
    audio.charge(null);
    this.select('.target-fire span').textContent = '힘 시작';
    if (release) this.fire(now);
    else {
      this.select('[data-feedback]').textContent = this.readyNote();
      this.syncAimButtons();
    }
  }

  private fire(now: number): void {
    if (this.phase !== 'ready' || this.board.open) return;
    const aim = this.target.moving ? {...this.aim, phase:this.finalPhase(now)} : {...this.aim};
    const shot = scoreShot(this.target, aim);
    if (!this.practice) this.aims.push(aim);
    const flightMs = shotFlightMs(aim.power, shot.impactX / this.target.distance);
    this.trajectory = {shot, start:now, wind:this.target.wind, flightMs};
    this.phase = 'flight';
    this.root.setAttribute('data-flight', '');
    delete this.select('[data-feedback]').dataset.impact;
    this.select('[data-feedback]').textContent = '비행 중';
    this.refreshHud();
    audio.fire('ball');
  }

  private finish(): void {
    this.phase = 'result';
    if (this.ladder) {
      this.finishLadder();
      return;
    }
    this.result = summarize(this.aims, this.seed)!;
    const saved = targetBest();
    const record = !saved || this.result.rank > saved.rank;
    if (record) {
      writeLocal(BEST_KEY, JSON.stringify({seed: this.seed, aims: this.aims}));
    }
    const showsRecord = record && this.result.score > 0;
    const finish = this.select('.target-finish');
    finish.dataset.record = String(showsRecord);
    this.select('[data-course-result]').textContent = showsRecord ? '내 최고 기록 경신!' : '10발 완료';
    this.select('[data-total]').textContent = `${formatTenths(this.result.score)} / ${formatTenths(MAX_SCORE)}점`;
    this.select('[data-best]').textContent = `중앙 명중 ${this.result.centers}발 · 내 최고 ${formatTenths((record ? this.result : saved).score)}점`;
    this.select<HTMLButtonElement>('[data-action=submit]').disabled = this.result.score === 0;
    finish.hidden = false;
    if (showsRecord) audio.victory();
    else audio.draw();
    this.select<HTMLButtonElement>('[data-action=retry]').focus({preventScroll:true});
  }

  private finishLadder(): void {
    const result = summarizeLadder(this.aims)!;
    this.result = result;
    const saved = ladderBest();
    const improved = result.rank > (saved?.rank ?? 0);
    if (improved) writeLocal(LADDER_BEST_KEY, JSON.stringify(this.aims));
    const best = improved ? result : saved ?? result;
    const finish = this.select('.target-finish');
    finish.dataset.record = String(improved);
    const stage = LADDER_STAGES[result.cleared];
    const stageResult = this.select('[data-stage-result]');
    stageResult.hidden = !stage;
    this.select('[data-action=practice]').hidden = !stage;
    this.select('[data-course-result]').textContent = stage ? `${result.cleared + 1}단계 · ${stage.name}` : `${LADDER_STAGES.length}단계 정복`;
    this.select('[data-total]').textContent = `${result.cleared} / ${LADDER_STAGES.length}단계 통과`;
    this.select('[data-best]').textContent = `누적 정확도 ${formatTenths(result.score)}점 · 내 최고 ${best.cleared}단계 통과`;
    if (stage) {
      const shot = result.shots.at(-1)!;
      this.select('[data-stage-gap]').textContent = `${formatTenths(stage.passPoints - shot.points)}점 부족`;
      this.select('[data-stage-points]').textContent = `이번 발 ${formatTenths(shot.points)}점 · 통과선 ${formatTenths(stage.passPoints)}점`;
      const reason = this.select('[data-stage-reason]');
      reason.hidden = false;
      reason.textContent = missReason(shot);
    }
    this.select<HTMLButtonElement>('[data-action=submit]').disabled = result.rank === 0;
    this.refreshHud();
    finish.hidden = false;
    if (improved) audio.victory();
    else audio.draw();
    this.select<HTMLButtonElement>('[data-action=retry]').focus({preventScroll:true});
  }

  private update = (now: number): void => {
    if (this.destroyed) return;
    const dt = this.lastFrame ? Math.min(.1, (now - this.lastFrame) / 1000) : 0;
    this.lastFrame = now;
    if (this.aimInputs.size && this.canAim()) {
      let heldSeconds = 0;
      for (const {dir, repeatAt} of this.aimInputs.values()) {
        heldSeconds += dir * Math.max(0, Math.min(dt, (now - repeatAt) / 1000));
      }
      if (heldSeconds) this.adjustAngle(Math.max(-dt, Math.min(dt, heldSeconds)) * ANGLE_SPEED);
    }
    if (this.hold) {
      this.aim.power = this.chargePower(now, this.hold.start);
      this.paintPower();
      audio.charge(this.aim.power / 10);
    }
    const throwInfo = this.trajectory;
    if (throwInfo && this.phase === 'flight' && now >= throwInfo.start + throwInfo.flightMs) {
      this.phase = 'feedback';
      this.root.removeAttribute('data-flight');
      const {points} = throwInfo.shot;
      const note = this.select('[data-feedback]');
      const index = this.roundIndex;
      const failed = this.ladder && points < LADDER_STAGES[index]!.passPoints;
      if (this.practice) {
        this.practice.attempts++;
        this.practice.last = throwInfo.shot;
        if (!failed) this.practice.passes++;
        note.textContent = this.readyNote();
      } else {
        this.recent.push(throwInfo.shot);
        if (!this.ladder) this.select('[data-score]').textContent = `${formatTenths(this.score)}점`;
        const token = this.select(`[data-shot-index="${index}"]`);
        this.paintShot(token, throwInfo.shot, index);
        token.classList.add('resolved');
        note.textContent = token.title;
      }
      const outcome = throwInfo.shot.stop === 'ceiling' ? 'wall' : throwInfo.shot.stop !== 'target' ? throwInfo.shot.stop : failed ? 'miss' : isCenter(throwInfo.shot) ? 'center' : points ? 'hit' : 'miss';
      note.dataset.impact = outcome;
      audio.targetContact(outcome);
    }
    if (throwInfo && this.phase === 'feedback' && now >= throwInfo.start + throwInfo.flightMs + 680) {
      this.trajectory = null;
      this.needsPaint = true;
      const failed = this.ladder && throwInfo.shot.points < LADDER_STAGES[this.recent.length - 1]!.passPoints;
      if (this.practice) this.practiceReady();
      else if (failed || this.recent.length === this.targets.length) {
        if (!this.ladder) this.paintedLift = movingTargetOffset(throwInfo.shot.phase! + throwInfo.flightMs);
        this.finish();
      } else {
        this.phase = 'ready';
        const feedback = this.select('[data-feedback]');
        if (this.ladder) {
          delete feedback.dataset.impact;
          feedback.textContent = this.readyNote();
        } else if (this.target.moving) {
          this.finalMotionStart = now - this.seed % FINAL_TARGET_PERIOD_MS;
          delete feedback.dataset.impact;
          feedback.textContent = FINAL_HINT;
        } else feedback.textContent = `지난 발 · ${feedback.textContent}`;
        this.refreshHud();
      }
    }
    const targetMoved = this.phase === 'ready' && this.target.moving && !this.board.open &&
      movingTargetOffset(this.finalPhase(now)) !== this.paintedLift;
    if (this.needsPaint || this.trajectory || targetMoved) {
      this.needsPaint = false;
      this.draw(now);
    }
    this.breeze.update(this.trajectory?.wind ?? this.target.wind, this.windCanvas.width, this.windCanvas.height,
      this.board.open || this.phase === 'result' ? 0 : dt);
    this.animation = requestAnimationFrame(this.update);
  };

  private rampartImage?: HTMLCanvasElement;
  private smokePuff?: HTMLCanvasElement;
  private sceneryKey = -1;

  private draw(now: number): void {
    const g = this.ctx;
    const activeRound = this.trajectory && !this.practice ? this.aims.length - 1 : this.roundIndex;
    const target = this.targets[activeRound]!;
    const muzzle = MUZZLE_X + (this.objectAspect - 1) * 64;
    const distanceRatio = (target.distance - NEAR_DISTANCE) / (FAR_DISTANCE - NEAR_DISTANCE);
    const nearX = NEAR_TARGET_X + (this.objectAspect - 1) * 48;
    const targetLine = Math.min(WIDTH - BANDS[2] * SCALE_Y * this.objectAspect - 26, nearX + (FAR_TARGET_X - nearX) * distanceRatio);
    const scaleX = (targetLine - muzzle) / target.distance;
    const targetX = (distance: number) => muzzle + distance * scaleX;
    const targetY = (height: number) => LINE_Y - height * SCALE_Y;
    const x = targetX(target.distance);
    g.clearRect(0, 0, WIDTH, HEIGHT);
    if (!this.rampartImage || this.sceneryKey !== muzzle + activeRound * WIDTH) {
      this.sceneryKey = muzzle + activeRound * WIDTH;
      const scenery = this.rampartImage ??= document.createElement('canvas');
      if (scenery.width !== g.canvas.width || scenery.height !== g.canvas.height) {
        scenery.width = g.canvas.width;
        scenery.height = g.canvas.height;
      }
      const stone = scenery.getContext('2d')!;
      stone.setTransform(scenery.width / WIDTH, 0, 0, scenery.height / HEIGHT, 0, 0);
      stone.clearRect(0, 0, WIDTH, HEIGHT);
      const floor = targetY(FLOOR_HEIGHT);
      const launch = LINE_Y + 25;
      drawCliff(stone, [[0,launch],[muzzle+50,launch],[muzzle+68,floor+30],[muzzle+116,floor+36],[muzzle+150,floor+92],[muzzle+224,floor+105],[muzzle+270,HEIGHT]], this.rockTexture);
      drawCliff(stone, [[x-310,HEIGHT],[x-255,floor+129],[x-209,floor+120],[x-168,floor+70],[x-119,floor+58],[x-90,floor],[WIDTH,floor]], this.rockTexture);
      const accent = TRIALS[Math.floor(activeRound/LADDER_SECTION_SIZE)]![1];
      if (target.ceiling) {
        drawGateFace(stone,targetX(target.ceiling.distance),targetY(target.ceiling.height),WALL_SPAN*scaleX,0,accent);
      }
      if (target.wall && target.ceiling) {
        drawGateFace(stone,targetX(target.wall.distance),targetY(target.wall.height),WALL_SPAN*scaleX,HEIGHT,accent);
      } else if (target.wall) {
        drawBarricade(stone, targetX(target.wall.distance), targetY(target.wall.height), WALL_SPAN * scaleX, HEIGHT, this.rockTexture);
      }
      if (this.ladder) {
        stone.globalCompositeOperation = 'source-atop';
        stone.fillStyle = '#10294763';
        stone.fillRect(0,0,WIDTH,HEIGHT);
        stone.globalCompositeOperation = 'source-over';
      }
    }
    g.drawImage(this.rampartImage,0,0,WIDTH,HEIGHT);
    const elapsed = this.trajectory ? Math.max(0, now - this.trajectory.start) : Infinity;
    const contactAge = this.trajectory ? elapsed - this.trajectory.flightMs : Infinity;
    const boardKick = !this.reducedMotion && this.phase === 'feedback' && (this.trajectory?.shot.points ?? 0) > 0
      ? Math.sin(contactAge / 44) * Math.exp(-contactAge / 135) * .12 : 0;
    if (!target.moving) this.paintedLift = 0;
    else if (this.trajectory) this.paintedLift = movingTargetOffset(this.trajectory.shot.phase! + Math.min(elapsed, this.trajectory.flightMs));
    else if (this.phase !== 'result') this.paintedLift = movingTargetOffset(this.finalPhase(now));
    const boardY = targetY(target.height + this.paintedLift);
    const trackTop = target.moving ? targetY(target.height + FINAL_TARGET_AMPLITUDE) : undefined;
    if (trackTop !== undefined)
      drawTargetTrack(g, x - (BANDS[2] * SCALE_Y + 14) * this.objectAspect, trackTop, targetY(target.height - FINAL_TARGET_AMPLITUDE), boardY);
    if (this.ladder) {
      const passRadius = BANDS[2] * (MAX_SHOT_SCORE - LADDER_STAGES[activeRound]!.passPoints + .5) / MAX_SHOT_SCORE * SCALE_Y;
      drawPromotionTarget(g,x,boardY,targetY(FLOOR_HEIGHT),this.objectAspect,boardKick,BANDS[2]*SCALE_Y,passRadius,TRIALS[Math.floor(activeRound/LADDER_SECTION_SIZE)]![1]);
    } else {
      drawRangeStand(g, x, boardY, targetY(FLOOR_HEIGHT), this.objectAspect, boardKick, trackTop);
      g.save();
      const faceRadius=BANDS[2]*SCALE_Y-5;
      const pivot=Math.min(Math.max(5,targetY(FLOOR_HEIGHT)-boardY)-3,23);
      g.translate(x,boardY);
      g.transform(this.objectAspect,0,boardKick*this.objectAspect,1,-pivot*boardKick*this.objectAspect,0);
      g.beginPath(); g.arc(0,0,faceRadius,0,Math.PI*2); g.clip();
      const glaze=g.createLinearGradient(-faceRadius,0,faceRadius,faceRadius);
      glaze.addColorStop(0,'rgba(214,109,35,.18)'); glaze.addColorStop(.55,'rgba(143,39,14,.19)'); glaze.addColorStop(1,'rgba(49,22,16,.38)');
      g.fillStyle=glaze; g.fillRect(-faceRadius,-faceRadius,2*faceRadius,2*faceRadius);
      for(let i=-18;i<=18;i++) {
        const grain=i*2.5;
        g.strokeStyle=i%3?'rgba(84,36,21,.16)':'rgba(255,212,130,.28)'; g.lineWidth=.55;
        g.beginPath(); g.moveTo(grain,-faceRadius); g.bezierCurveTo(grain-2,0,grain+3,8,grain-2,faceRadius); g.stroke();
      }
      g.restore();
    }
    if (this.practice && this.phase === 'ready') {
      drawPracticeTrail(g, this.practice.last, target.wind, this.objectAspect, targetX, targetY);
    }
    if (this.portrait.complete && this.portrait.naturalWidth) g.drawImage(this.portrait, muzzle-75*this.objectAspect, LINE_Y-68, 96 * this.objectAspect, 96);
    const tangent = this.aim.slope / SLOPE_SCALE;
    // Rotate about the hand in the same aspect-corrected coordinates as the body.
    const direction = Math.atan2(-tangent * SCALE_Y * this.objectAspect, scaleX);
    const barrel = this.cannon ? 36 : 24;
    g.save();
    g.translate(targetX(0), LINE_Y);
    g.scale(this.objectAspect, 1);
    g.rotate(direction);
    g.translate(barrel, 0);
    if (!this.reducedMotion && elapsed < 220 && this.aim.power > 0) {
      const recoil = elapsed < 32 ? elapsed / 32 : (1 - (elapsed - 32) / 188) ** 2;
      g.translate(-10 * recoil, 0);
      if (elapsed < 105) {
        g.save();
        const flash = 1 - elapsed / 105;
        g.globalAlpha = flash;
        g.scale(.45 + flash * .55, .5 + flash * .5);
        g.fillStyle = '#ffae4b';
        g.beginPath(); g.moveTo(0,-5); g.lineTo(16,-12); g.lineTo(13,-5); g.lineTo(38,0);
        g.lineTo(16,4); g.lineTo(20,10); g.lineTo(0,5); g.closePath(); g.fill();
        g.fillStyle = '#fff5bb';
        g.beginPath(); g.moveTo(0,-3); g.lineTo(24,0); g.lineTo(0,3); g.fill();
        g.restore();
      }
    }
    if (this.cannon) {
      g.drawImage(this.cannon, -56,-15,60,31.5);
    } else {
      const iron = g.createLinearGradient(0,-8,0,8);
      iron.addColorStop(0,'#273143'); iron.addColorStop(.28,'#838b92'); iron.addColorStop(.5,'#364756'); iron.addColorStop(1,'#172133');
      g.fillStyle = iron; g.strokeStyle = '#332622'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(-31,-5); g.lineTo(-3,-8); g.lineTo(1,-8); g.lineTo(1,8); g.lineTo(-31,6); g.closePath(); g.fill(); g.stroke();
      for (const band of [-25,-6]) { g.fillStyle='#a06f3e'; g.fillRect(band,-8,5,16); g.fillStyle='#ffe4a0'; g.fillRect(band,-7,2,13); }
    }
    g.restore();

    if (!this.trajectory) return;
    const {shot, wind, start, flightMs} = this.trajectory;
    const progress = Math.min(1, (now-start)/flightMs);
    const emergence = Math.min(.15, barrel / (shot.impactX * Math.hypot(scaleX / this.objectAspect, tangent * SCALE_Y)));
    const position = (t: number) => {
      if (shot.power === 0) return {x:muzzle, y:targetY(FLOOR_HEIGHT * Math.max(0,t) ** 2)};
      const x = (emergence + Math.max(0,t) * (1-emergence)) * shot.impactX;
      return {x:targetX(x), y:targetY(x ? heightAt(x, shot, wind) : 0)};
    };
    if (this.phase === 'flight') {
      if (!this.reducedMotion) {
        // Puffs stay at their emission coordinates while the shell travels ahead.
        const smoke = this.smokePuff ??= makeSmokePuff();
        g.save();
        for (let i=Math.max(0,Math.floor((progress-.24)*120));i<progress*120;i++) {
          const age=(progress-i/120)/.24;
          const puff=position(i/120);
          const size=3+age*(7+3*Math.sin(i));
          const centerY=puff.y-age*(5+Math.sin(i*3.7)*6);
          const halfWidth = size * this.objectAspect;
          g.globalAlpha = Math.max(0, 1 - age);
          g.drawImage(smoke, puff.x - halfWidth, centerY - size, halfWidth * 2, size * 2);
        }
        g.restore();
        const count = 16;
        let prev = position(progress - .10);
        g.save();
        g.lineCap = 'round';
        for (let i = 1; i <= count; i++) {
          const t = i/count;
          const point = position(progress - .10 * (1 - t));
          g.strokeStyle = t>.65 ? '#ffcc69' : 'rgba(91,76,73,'+(t*.75)+')';
          g.lineWidth = (1-t)*7+2;
          g.beginPath(); g.moveTo(prev.x, prev.y); g.lineTo(point.x, point.y); g.stroke();
          prev = point;
        }
        g.restore();
      }
      const ball = position(progress);
      const behind = position(progress - .008);
      g.save();
      g.translate(ball.x,ball.y);
      g.scale(this.objectAspect,1);
      if (!this.reducedMotion) {
        g.rotate(Math.atan2(ball.y-behind.y,(ball.x-behind.x)/this.objectAspect));
        const wake=g.createRadialGradient(3,0,4,2,0,23);
        wake.addColorStop(0,'#ffdd7b'); wake.addColorStop(.48,'rgba(255,143,35,.78)'); wake.addColorStop(1,'rgba(255,132,27,0)');
        g.fillStyle=wake; g.fillRect(-22,-23,48,46);
        for(let i=0;i<8;i++) {
          const offset=(i-3.5)*2;
          g.fillStyle=i%2?'rgba(255,195,102,.8)':'rgba(255,226,160,.7)';
          g.beginPath(); g.moveTo(-4,offset); g.lineTo(-38-(i*17%56),offset*1.7); g.lineTo(-5,offset+1.2); g.fill();
        }
      }
      g.shadowBlur=0;
      const radius=13;
      const shell=g.createRadialGradient(-4,-5,0,0,0,radius);
      shell.addColorStop(0,'#fff5ce'); shell.addColorStop(.32,'#968679'); shell.addColorStop(.74,'#33323a'); shell.addColorStop(1,'#191c24');
      g.fillStyle=shell; g.strokeStyle='#ffbd64'; g.lineWidth=1.4;
      g.beginPath(); g.arc(0,0,radius,0,Math.PI*2); g.fill(); g.stroke();
      if (!this.reducedMotion) {
        g.strokeStyle='#fff1be'; g.lineWidth=2.1;
        g.beginPath(); g.arc(0,0,radius+.3,-1.08,.94); g.stroke();
      }
      for(let i=0;i<23;i++) {
        const angle=i*2.4, radial=Math.sqrt(i/23)*9;
        const px=Math.cos(angle)*radial, py=Math.sin(angle)*radial;
        g.fillStyle=i%3?'rgba(29,26,30,.55)':'rgba(252,211,149,.65)';
        g.beginPath(); g.ellipse(px,py,1+i%3*.4,.7,angle,0,Math.PI*2); g.fill();
      }
      g.restore();
    } else if (this.phase === 'feedback') {
      const landingX = targetX(shot.impactX);
      const landingY = Math.max(12, targetY(shot.impactHeight));
      const fade = Math.max(0, 1 - (now - start - flightMs) / 680);
      const center = isCenter(shot) && (!this.ladder || shot.points >= LADDER_STAGES[activeRound]!.passPoints);
      const spread = this.reducedMotion ? 14 : 14 + (1-fade)*(center ? 42 : 30);
      g.save();
      g.translate(landingX, landingY);
      g.scale(this.objectAspect,1);
      if (shot.stop === 'floor') {
        g.globalAlpha = fade * .85;
        for (let i = 0; i < 7; i++) {
          const drift = (i - 3) * spread * .29;
          const lift = (4 - Math.abs(i - 3)) * spread * .11;
          g.fillStyle = i % 2 ? '#d3b38b' : '#9e8c77';
          g.beginPath();
          g.ellipse(drift,-lift,spread*.21,spread*.11,-.22,0,Math.PI*2);
          g.fill();
        }
      } else if (shot.stop !== 'target' || shot.points > 0) {
        g.globalAlpha = fade;
        g.lineWidth = 3;
        g.strokeStyle = center ? '#ffe89a' : shot.stop === 'wall' ? '#bcd4ea' : '#f1d1a6';
        g.beginPath(); g.ellipse(0, 0, spread, spread*.32, 0, 0, Math.PI*2); g.stroke();
        if (!this.reducedMotion) {
          const flash=g.createRadialGradient(0,0,1,0,0,spread);
          flash.addColorStop(0,shot.stop === 'wall' ? '#c5d8e3' : '#fff4cc');
          flash.addColorStop(.2,shot.stop === 'wall' ? 'rgba(112,136,160,.65)' : 'rgba(255,188,77,.87)');
          flash.addColorStop(1,'rgba(255,164,67,0)');
          g.fillStyle=flash;
          g.fillRect(-spread,-spread,spread*2,spread*2);
          for (let i=0; i<7; i++) {
            const angle = Math.PI*(1.06+i*.145);
            const reach = spread*(i%2 ? .98 : 1.32);
            g.beginPath();
            g.moveTo(Math.cos(angle)*reach*.62, Math.sin(angle)*reach*.62);
            g.lineTo(Math.cos(angle)*reach, Math.sin(angle)*reach);
            g.stroke();
            const chipX=Math.cos(angle)*reach*1.2, chipY=Math.sin(angle)*reach*1.2+(1-fade)**2*19;
            g.fillStyle=shot.stop === 'wall' ? (i%2?'#abc4da':'#576d89') : (i%2?'#d9a866':'#6a5247');
            g.beginPath(); g.moveTo(chipX-3,chipY); g.lineTo(chipX+1,chipY-3);
            g.lineTo(chipX+4,chipY+1); g.lineTo(chipX,chipY+2); g.fill();
          }
        }
      }
      if (center) {
        g.globalAlpha = fade;
        g.lineWidth = 2;
        g.strokeStyle = '#fff5bf';
        const reticle = this.reducedMotion ? 20 : 18 + (1 - fade) * 16;
        for (let i = 0; i < 4; i++) {
          const angle = Math.PI * (i * .5 + .25);
          g.beginPath();
          g.moveTo(Math.cos(angle) * reticle, Math.sin(angle) * reticle);
          g.lineTo(Math.cos(angle) * (reticle + 7), Math.sin(angle) * (reticle + 7));
          g.stroke();
        }
      }
      g.restore();
      // Pin the actual landing coordinate while the transient burst clears.
      g.save();
      g.translate(landingX, landingY);
      g.fillStyle = center ? '#ffda70' : '#fff2cc';
      g.strokeStyle = '#3e2722';
      g.lineWidth = 2;
      g.beginPath(); g.moveTo(0,0); g.lineTo(-5,-10); g.lineTo(5,-10); g.closePath(); g.fill(); g.stroke();
      g.restore();
    }
  }

  private openBoard(submit: boolean): void {
    this.clearAim();
    this.endCharge(false);
    if (this.busy) {
      if (!this.board.open) this.board.showModal();
      return;
    }
    this.registration = this.practice ? null : submit ? this.result : this.ladder ? ladderBest() : targetBest();
    const record = this.registration;
    const score = this.select('[data-register-score]');
    score.textContent = record ? `${submit ? '이번 기록' : '이 기기 최고'} · ${'cleared' in record ? record.cleared + '단계 · ' : ''}${formatTenths(record.score)}점` : '';
    this.select('.target-submit').hidden = !record?.rank;
    this.select<HTMLInputElement>('#target-nickname').value = readLocal(NICKNAME_KEY);
    if (!this.board.open) this.board.showModal();
    this.board.scrollTop = 0;
    if (this.ladder) this.showCourseBoard(false);
    else void this.refreshBoard();
  }

  private showCourseBoard(legacy: boolean): void {
    this.legacyBoard = legacy;
    this.onlineOwner = readLocal(this.ownerKey);
    this.select('.target-submit').hidden = legacy || !this.registration?.rank;
    this.select('[data-action=legacy-board]').setAttribute('aria-pressed',String(legacy));
    this.select('[data-action=current-board]').setAttribute('aria-pressed',String(!legacy));
    const note = this.select('[data-legacy-best]');
    note.hidden = true;
    if (legacy) {
      const best = ladderBest(true);
      if (best) {
        note.textContent = `이 기기의 이전 최고 기록 · ${best.cleared}단계 통과`;
        note.hidden = false;
      }
    }
    void this.refreshBoard();
  }

  private async refreshBoard(message?: string): Promise<void> {
    const request = ++this.boardRequest;
    this.select('[data-ranking]').replaceChildren();
    this.select('[data-action=remove]').hidden = true;
    this.select('[data-online]').textContent = message ?? '순위를 불러오는 중…';
    try {
      const rows = await loadBoard(this.boardMode);
      if (this.destroyed || request !== this.boardRequest) return;
      this.renderBoard(rows);
      this.select('[data-online]').textContent = message ?? (rows.length ? '' : '아직 등록된 기록이 없어요. 첫 기록에 도전해 보세요!');
    } catch (err) {
      if (!this.destroyed && request === this.boardRequest) this.onlineError(err);
    }
  }

  private renderBoard(rows: RecordRow[]): void {
    const onlineOwner = this.onlineOwner;
    let place = 0;
    const entries = rows.map((row, index) => {
      if (!index || row.rank !== rows[index-1]!.rank) place = index+1;
      const item = document.createElement('li');
      const tied = rows[index-1]?.rank === row.rank || rows[index+1]?.rank === row.rank;
      const rank = document.createElement('b'); rank.textContent = tied ? `공동 ${place}위` : `${place}위`;
      const name = document.createElement('span'); name.textContent = row.nickname;
      const score = document.createElement('strong'); score.textContent = this.ladder ? `${row.centers}단계` : `${formatTenths(row.score)}점`;
      const center = document.createElement('small'); center.textContent = this.ladder ? `정확도 ${formatTenths(row.score)}점` : `중앙 ${row.centers}`;
      if (row.uid === onlineOwner) item.classList.add('is-mine');
      item.append(rank,name,score,center);
      return item;
    });
    this.select('[data-ranking]').replaceChildren(...entries);
    this.select('[data-action=remove]').hidden = !onlineOwner;
  }

  private async submitOnline(): Promise<void> {
    if (this.busy || !this.registration?.rank || this.legacyBoard || this.practice) return;
    this.setBusy(true);
    const result = this.registration;
    const ownerKey = this.ownerKey;
    ++this.boardRequest;
    const nickname = this.select<HTMLInputElement>('#target-nickname').value.trim();
    this.select('[data-online]').textContent = '별명과 기록을 등록하는 중…';
    try {
      const response = await ('cleared' in result ? publishLadder(result,nickname) : publishScore(result,nickname));
      writeLocal(ownerKey, response.uid);
      writeLocal(NICKNAME_KEY,nickname);
      if (this.destroyed) return;
      this.onlineOwner = response.uid;
      this.select('.target-submit').hidden = true;
      audio.select();
      await this.refreshBoard(response.kept ? '등록한 최고 기록을 유지했어요.' : '누적 순위에 등록됐어요.');
    } catch (err) { if (!this.destroyed) this.onlineError(err); }
    finally { if (!this.destroyed) this.setBusy(false); }
  }

  private async removeOnline(): Promise<void> {
    if (this.busy || !window.confirm('순위에 등록한 기록을 삭제할까요? 이 기기의 개인 기록은 남아요.')) return;
    this.setBusy(true);
    const ownerKey = this.ownerKey;
    ++this.boardRequest;
    try {
      await deleteScore(this.boardMode);
      writeLocal(ownerKey, '');
      if (this.destroyed) return;
      this.onlineOwner = '';
      await this.refreshBoard('등록한 기록을 삭제했어요.');
    } catch (err) { if (!this.destroyed) this.onlineError(err); }
    finally { if (!this.destroyed) this.setBusy(false); }
  }

  private setBusy(busy: boolean): void {
    this.busy = busy;
    this.board.setAttribute('aria-busy', String(busy));
    for (const button of this.board.querySelectorAll<HTMLButtonElement>('button[type=submit],[data-action=remove],[data-action=reload],.target-course-options button')) button.disabled = busy;
  }

  private onlineError(err: unknown): void {
    this.select('[data-online]').textContent = err instanceof Error ? err.message : '온라인 순위를 처리하지 못했어요.';
  }
}
function drawTargetTrack(g: CanvasRenderingContext2D, x: number, top: number, bottom: number, y: number): void {
  g.save();
  g.lineCap = 'round';
  g.strokeStyle = '#332f37';
  g.lineWidth = 7;
  g.beginPath(); g.moveTo(x, top - 6); g.lineTo(x, bottom + 6); g.stroke();
  g.strokeStyle = '#f3d39b';
  g.lineWidth = 2;
  g.beginPath(); g.moveTo(x, top); g.lineTo(x, bottom);
  for (const mark of [top, (top + bottom) / 2, bottom]) {
    g.moveTo(x - 4, mark); g.lineTo(x + 4, mark);
  }
  g.stroke();
  g.fillStyle = '#fff2c0';
  g.beginPath(); g.moveTo(x + 6, y); g.lineTo(x - 4, y - 5); g.lineTo(x - 4, y + 5); g.closePath(); g.fill();
  g.restore();
}

function drawRangeStand(g: CanvasRenderingContext2D, x: number, y: number, floor: number, aspect: number, kick: number, trackTop?: number): void {
  g.save();
  g.translate(x,y);
  const beam = (x1: number,y1: number,x2: number,y2: number,diameter: number) => {
    g.lineWidth = diameter; g.strokeStyle = '#49362d'; g.beginPath(); g.moveTo(x1,y1); g.lineTo(x2,y2); g.stroke();
    g.lineWidth = diameter*.38; g.strokeStyle = '#b28c5e'; g.beginPath(); g.moveTo(x1-1,y1-1); g.lineTo(x2-1,y2-1); g.stroke();
  };
  const standBottom = Math.max(5, floor-y);
  const standTop = Math.min(standBottom-3, 23);
  const postTop = trackTop === undefined ? standTop : trackTop - y + standTop;
  // The foot shadow and iron shoes seat the target on the quarry shelf.
  g.save();
  g.translate(0,standBottom);
  const shadow = g.createRadialGradient(0,0,0,0,0,1);
  shadow.addColorStop(0,'rgba(36,32,35,.65)');
  shadow.addColorStop(1,'rgba(36,32,35,0)');
  g.scale(56,5);
  g.fillStyle = shadow;
  g.fillRect(-1,-1,2,2);
  g.restore();
  for (const post of [-29,29]) beam(post,postTop,post,standBottom,7);
  if (standBottom - postTop > 10) {
    beam(-29,postTop,29,standBottom,5); beam(29,postTop,-29,standBottom,5);
  }
  beam(-35,standTop,35,standTop,7);
  if (standBottom - standTop > 15) {
    for (const post of [-29,29]) {
      g.fillStyle = '#463e38';
      g.fillRect(post-5,standBottom-9,10,9);
      g.fillStyle = '#d7ac72';
      g.fillRect(post-5,standBottom-9,10,2);
      g.fillRect(post-1,standBottom-5,2,2);
    }
  }
  beam(0,0,0,standTop,7);
  g.save();
  g.transform(1, 0, kick * aspect, 1, -standTop * kick * aspect, 0);
  const rings = [[BANDS[2] * SCALE_Y, '#432c27'], [BANDS[2] * SCALE_Y - 2, '#a84e36'],
    [BANDS[1] * SCALE_Y, '#ffdf9b'], [BANDS[0] * SCALE_Y, '#bb4731']] as const;
  for (const [radius, color] of rings) { g.fillStyle=color; g.beginPath(); g.ellipse(0,0,radius * aspect,radius,0,0,Math.PI*2); g.fill(); }
  g.save(); g.scale(aspect,1);
  const radius = BANDS[2]*SCALE_Y;
  g.save();
  g.beginPath(); g.arc(0,0,radius-4,0,Math.PI*2); g.clip();
  const lacquer = g.createLinearGradient(-radius,-radius,radius,radius);
  lacquer.addColorStop(0,'rgba(255,226,151,.52)'); lacquer.addColorStop(.45,'rgba(255,219,164,.05)'); lacquer.addColorStop(1,'rgba(83,30,21,.46)');
  g.fillStyle=lacquer; g.fillRect(-radius,-radius,radius*2,radius*2);
  for(let i=-3;i<=3;i++) {
    const offset=i*radius*.35;
    g.lineWidth=.85; g.strokeStyle='rgba(70,32,25,.30)';
    g.beginPath(); g.moveTo(offset+6,-radius); g.lineTo(offset,radius*.1); g.lineTo(offset-5,radius); g.stroke();
  }
  g.restore();
  g.strokeStyle='#dfad58'; g.lineWidth=3; g.beginPath(); g.arc(0,0,radius-3,0,Math.PI*2); g.stroke();
  for(let i=0;i<16;i++) {
    const angle=i*Math.PI/8;
    g.fillStyle=i%2?'#6b421c':'#fff1af'; g.beginPath(); g.arc(Math.cos(angle)*(radius-3),Math.sin(angle)*(radius-3),1.4,0,Math.PI*2); g.fill();
  }
  g.restore();
  g.restore();
  g.translate(40*(aspect-1),0);
  beam(40,standTop,40,-53,4);
  g.fillStyle='#953b33'; g.strokeStyle='#d4a158'; g.lineWidth=1.5;
  g.beginPath(); g.moveTo(41,-47); g.lineTo(67,-47); g.lineTo(62,-40); g.lineTo(67,-33); g.lineTo(41,-33); g.closePath(); g.fill(); g.stroke();
  g.fillStyle='#eed18c'; g.beginPath(); g.moveTo(51,-45); g.lineTo(56,-40); g.lineTo(51,-35); g.lineTo(47,-40); g.closePath(); g.fill();
  g.restore();
}
