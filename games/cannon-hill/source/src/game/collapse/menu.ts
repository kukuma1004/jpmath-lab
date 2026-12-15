import { campaignShots, stageUnlocked } from './progress';
import { CHAPTER_SIZE, MINE_STAGE_COUNT, mineChapters, mineStage, type Box, type MineStage } from './stages';
import { COURSE_VERSION, type CollapseEdition } from './rank';
import { deleteScore, loadBoard, publishCollapse } from '../target/ranking';
import './campaign.css';

const aliasKey = 'jpml.warureu.target.nickname.v1';
const COURSE_TITLES: Record<CollapseEdition,string> = {
  atlas:'시대 횡단', expedition:'이전 정규 코스', canyon:'무작위 협곡', classic:'기존 광산',
};
const saved = (key: string) => {
  try { return localStorage.getItem(key) ?? ''; } catch { return ''; }
};
const save = (key: string, value: string) => {
  try { localStorage.setItem(key, value); } catch { /* Registration can still finish. */ }
};

// Use the same rectangles and seats as the fixed course. No simulator or image downloads.
function stagePreview(stage: MineStage): string {
  const blocks = (boxes: readonly Box[]) => boxes.map(([x, y, end, bottom]) =>
    `M${x} ${y}H${end}V${bottom}H${x}Z`).join('');
  const [start, ...seats] = stage.spawns;
  const {edge,foot} = stage.launchPad!;
  return `<svg class="campaign-preview" viewBox="200 0 1820 1080" aria-hidden="true" focusable="false">
    <path fill="#597087" d="M200 ${start!.y}H${edge}V${foot}H200Z${blocks(stage.core)}"/>
    <path fill="#91a8ba" d="${blocks(stage.rock)}"/>
    <path fill="#f5c478" stroke="#f5c478" stroke-width="11" d="${blocks(stage.wood)}"/>
    <path stroke="#d28c88" stroke-width="13" stroke-dasharray="44 30" d="M200 ${stage.ringOutY}h1820"/>
    <circle fill="#8adfff" cx="${start!.x}" cy="${start!.y-66}" r="60"/>
    ${seats.map(({x,y})=>`<path fill="#ff8774" stroke="#381f2b" stroke-width="12" d="M${x} ${y-10}l-72 -76 72 -76 72 76Z"/>`).join('')}
  </svg>`;
}

export class CollapseMenu {
  private root = document.createElement('section');
  private board: HTMLDialogElement;
  private chapter: number;
  private readonly ownerKey: string;
  private owner: string;
  private busy = false;
  private request = 0;

  constructor(parent: HTMLElement, private progress: readonly number[], private edition: CollapseEdition,
    private start: (stage:number)=>void, private back: ()=>void, switchCourse: (course:CollapseEdition)=>void) {
    const stage = Math.min(this.progress.length+1,MINE_STAGE_COUNT);
    this.ownerKey = `jpml.warureu.collapse.owner-v${COURSE_VERSION[edition]}`;
    this.owner = saved(this.ownerKey);
    this.chapter = Math.floor((stage - 1) / CHAPTER_SIZE);
    this.root.className = 'campaign';
    this.root.dataset.edition = edition;
    this.root.setAttribute('aria-label', '붕괴 도전');
    this.root.innerHTML = `
      <div class="campaign-wrap">
        <header class="campaign-head">
          <button class="btn ghost" data-action="back">← 처음 화면</button>
          <h1>붕괴 도전</h1>
          <button class="btn ghost" data-action="board">누적 순위</button>
        </header>
        <div class="campaign-edition">
          <div><strong>${edition === 'atlas' ? '정규 랭킹' : '이전 코스'}</strong>${edition === 'atlas' || edition === 'expedition' ? '<small>모두 같은 전장과 바람</small>' : ''}</div>
          <select aria-label="코스 선택">${Object.entries(COURSE_TITLES).map(([id,label]) =>
            `<option value="${id}"${id === edition ? ' selected' : ''}>${label}</option>`).join('')}</select>
        </div>
        <div class="campaign-overview">
          <div><small>진행</small><strong>${progress.length} / ${MINE_STAGE_COUNT}단계</strong></div>
          <div><small>누적 사용 탄</small><strong>${campaignShots(progress)}발</strong></div>
          <progress max="${MINE_STAGE_COUNT}" value="${progress.length}" aria-label="전체 진행"></progress>
        </div>
        <nav class="campaign-chapters" aria-label="구역"></nav>
        <div class="campaign-chapter"></div>
      </div>
      <dialog class="campaign-board target-dialog" aria-labelledby="mine-board-title">
        <header><h2 id="mine-board-title">${COURSE_TITLES[edition]} 누적 순위</h2><button class="btn ghost" data-action="dismiss">닫기</button></header>
        <p>통과 단계가 높은 순 · 같은 단계는 누적 사용 탄이 적은 순<br>누적 탄은 각 단계의 최소 클리어 탄 수를 합산합니다.</p>
        <form class="target-submit"${progress.length ? '' : ' hidden'}>
          <label for="collapse-alias">공개 별명</label>
          <input id="collapse-alias" name="nickname" maxlength="12" required autocomplete="off">
          <button class="btn primary">내 기록 등록</button>
        </form>
        <p data-board-status role="status"></p>
        <ol class="target-ranking" aria-label="붕괴 도전 상위 50명"></ol>
        <div class="target-board-actions"><button class="btn ghost" data-action="reload">새로고침</button><button class="btn ghost" data-action="remove" hidden>내 등록 삭제</button></div>
      </dialog>`;
    this.board = this.root.querySelector('dialog')!;
    this.root.addEventListener('click', this.click);
    const courseSelect = this.root.querySelector<HTMLSelectElement>('select')!;
    courseSelect.addEventListener('change', () => switchCourse(courseSelect.value as CollapseEdition));
    this.board.querySelector('form')!.addEventListener('submit', event => {
      event.preventDefault();
      void this.publish();
    });
    parent.append(this.root);
    this.render();
    this.root.querySelector<HTMLButtonElement>('[data-action=back]')?.focus({preventScroll:true});
  }

  destroy(): void {
    this.request++;
    this.root.remove();
  }

  private render(): void {
    const chapters = this.root.querySelector('.campaign-chapters')!;
    const course = mineChapters(this.edition);
    chapters.innerHTML = course.map(([name], index) => {
      const locked = index * CHAPTER_SIZE > this.progress.length;
      const done = (index+1)*CHAPTER_SIZE <= this.progress.length;
      const state = locked ? 'locked' : done ? 'done' : 'next';
      return `<button class="campaign-tab" data-chapter="${index}" data-state="${state}" aria-label="${index + 1}구역 ${name} ${locked ? '잠김' : done ? '완료' : '진행 중'}" aria-pressed="${index === this.chapter}">${String(index + 1).padStart(2,'0')}</button>`;
    }).join('');
    const [name, description, background, color] = course[this.chapter]!;
    const namedStages = this.edition === 'atlas' || this.edition === 'expedition';
    const base = this.chapter * CHAPTER_SIZE;
    const next = this.progress.length+1;
    const currentChapter = Math.floor((next-1)/CHAPTER_SIZE);
    const section = this.root.querySelector<HTMLElement>('.campaign-chapter')!;
    section.style.setProperty('--chapter-color', color);
    section.innerHTML = `
      <div class="campaign-hero">
        <img alt="" src="${import.meta.env.BASE_URL}art/bg_${background}.webp">
        <div><p>${base + 1}–${base + CHAPTER_SIZE}단계</p><h2>${name}</h2><p>${description}</p></div>
      </div>
      ${next > MINE_STAGE_COUNT ? '' : this.chapter === currentChapter ?
        `<button class="btn primary campaign-continue" data-stage="${next}">${next}단계 · ${namedStages
          ? mineStage(next,this.edition).name : this.edition === 'classic' ? '시작' : '무작위 전장'} →</button>` :
        `<div class="campaign-jump"><span>${this.chapter > currentChapter ? `${base}단계 통과 후 열림` : '구역 완료'}</span>
          <button class="btn" data-return-chapter="${currentChapter}">${next}단계로 돌아가기</button></div>`}
      <ol class="campaign-stages">${Array.from({length:CHAPTER_SIZE}, (_, index) => {
        const number = base + index + 1, stage = mineStage(number,this.edition);
        const shots = this.progress[number - 1], locked = !stageUnlocked(this.progress,number);
        const name = namedStages ? `<span class="campaign-map-name" title="${stage.name}">${stage.name}</span>` : '';
        const preview = this.edition === 'atlas' ? stagePreview(stage) : '';
        return `<li><button type="button" data-stage="${number}" ${locked ? 'disabled' : ''} class="campaign-stage" data-state="${shots ? 'done' : locked ? 'locked' : 'next'}">${preview}<strong>${number}단계</strong>${name}<small>${shots ? `통과 · ${shots}발` : locked ? '잠김' : `최대 ${stage.shots}발`}</small></button></li>`;
      }).join('')}</ol>`;
  }

  private click = (event: MouseEvent) => {
    const button = (event.target as Element).closest<HTMLButtonElement>('button');
    if (!button || button.disabled) return;
    const chapter = button.dataset.chapter ?? button.dataset.returnChapter;
    if (chapter !== undefined) {
      this.chapter = Number(chapter);
      this.render();
      this.root.querySelector<HTMLButtonElement>(button.dataset.returnChapter ? '.campaign-continue' : `[data-chapter="${this.chapter}"]`)?.focus({preventScroll:true});
    } else if (button.dataset.stage) {
      this.start(Number(button.dataset.stage));
    } else if (button.dataset.action === 'back') this.back();
    else if (button.dataset.action === 'dismiss') this.board.close();
    else if (button.dataset.action === 'remove') void this.remove();
    else if (button.dataset.action === 'reload' && !this.busy) void this.refresh();
    else if (button.dataset.action === 'board') {
      this.board.querySelector<HTMLInputElement>('input')!.value = saved(aliasKey);
      this.board.showModal();
      if (!this.busy) void this.refresh();
    }
  };

  private status(message: string): void {
    this.board.querySelector('[data-board-status]')!.textContent = message;
  }

  private async refresh(message = ''): Promise<void> {
    const request = ++this.request;
    this.board.querySelector('ol')!.replaceChildren();
    this.board.querySelector<HTMLElement>('[data-action=remove]')!.hidden = true;
    this.status(message || '순위를 불러오는 중…');
    try {
      const rows = await loadBoard(this.edition);
      if (request !== this.request) return;
      const list = this.board.querySelector('ol')!;
      let place = 0;
      list.replaceChildren(...rows.map((row,index) => {
        if (row.rank !== rows[index-1]?.rank) place = index+1;
        const tied = row.rank === rows[index-1]?.rank || row.rank === rows[index+1]?.rank;
        const li = document.createElement('li');
        li.classList.toggle('is-mine', row.uid === this.owner);
        const values = [`${tied ? '공동 ' : ''}${place}위`, row.nickname, `${row.centers}단계`, `${row.score}발`];
        for (const [i,value] of values.entries()) {
          const cell = document.createElement(['b','span','strong','small'][i]!);
          cell.textContent = value;
          li.append(cell);
        }
        return li;
      }));
      this.board.querySelector<HTMLElement>('[data-action=remove]')!.hidden = !this.owner;
      this.status(message || (rows.length ? '' : '아직 등록된 기록이 없어요.'));
    } catch (error) {
      if (request === this.request) this.status((error as Error).message);
    }
  }

  private async publish(): Promise<void> {
    if (this.busy || !this.progress.length) return;
    const name = this.board.querySelector<HTMLInputElement>('input')!.value.trim();
    this.setBusy(true);
    this.status('기록을 등록하는 중…');
    try {
      const response = await publishCollapse(this.progress,name,this.edition);
      this.owner = response.uid;
      save(this.ownerKey,this.owner);
      save(aliasKey,name);
      if (this.root.isConnected) await this.refresh(response.kept ? '등록한 최고 기록을 유지했어요.' : '누적 순위에 등록됐어요.');
    } catch(error) {
      this.status((error as Error).message);
    } finally { this.setBusy(false); }
  }

  private async remove(): Promise<void> {
    if (this.busy || !window.confirm('순위에 등록한 기록을 삭제할까요? 이 기기의 진행 기록은 남아요.')) return;
    this.setBusy(true);
    try {
      await deleteScore(this.edition);
      this.owner = '';
      save(this.ownerKey,'');
      if (this.root.isConnected) await this.refresh('등록을 삭제했어요.');
    } catch(error) {
      this.status((error as Error).message);
    } finally { this.setBusy(false); }
  }

  private setBusy(busy: boolean): void {
    this.busy = busy;
    if (busy) ++this.request;
    this.board.setAttribute('aria-busy', String(busy));
    for (const button of this.board.querySelectorAll<HTMLButtonElement>('form button,.target-board-actions button')) {
      button.disabled = busy;
    }
  }
}
