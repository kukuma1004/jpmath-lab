import { COURSE_LENGTH, MAX_SCORE, TARGET_RANK_BRANCH, courseFromSeed, isCenter, movingTargetOffset, shotFlightMs, summarize, validNickname, type TargetResult } from './course';
import { firebaseProject } from '../online/firebaseConfig';
import { LADDER_MAX_SCORE, LADDER_RANK_BRANCH, LADDER_RANK_FACTOR, LADDER_STAGES,
  LEGACY_LADDER_MAX_SCORE, LEGACY_LADDER_RANK_BRANCH, LEGACY_LADDER_RANK_FACTOR, LEGACY_LADDER_STAGES,
  ladderShotValue, summarizeLadder, type LadderResult } from './ladder';
import { ATLAS_COLLAPSE_BRANCH, CLASSIC_COLLAPSE_BRANCH, COLLAPSE_BRANCH, EXPEDITION_COLLAPSE_BRANCH, COLLAPSE_RANK_STEP, MINE_STAGE_COUNT, collapseRank, validCollapseRank, type CollapseEdition } from '../collapse/rank';

const COLLAPSE_BOARDS: Record<CollapseEdition,string> = {
  atlas:ATLAS_COLLAPSE_BRANCH, expedition:EXPEDITION_COLLAPSE_BRANCH, canyon:COLLAPSE_BRANCH, classic:CLASSIC_COLLAPSE_BRANCH,
};
type BoardMode = boolean | CollapseEdition | 'legacy-ladder';
const base = (mode: BoardMode) => `${firebaseProject.databaseURL}/${mode === 'legacy-ladder' ? LEGACY_LADDER_RANK_BRANCH
  : typeof mode === 'string' ? COLLAPSE_BOARDS[mode] : mode ? LADDER_RANK_BRANCH : TARGET_RANK_BRANCH}`;
const SDK = 'https://www.gstatic.com/firebasejs/12.16.0';
const config = firebaseProject;
const rankFactor = COURSE_LENGTH + 1;
const APP_NAME = 'warureu-target-v1';
interface User { uid: string; getIdToken(): Promise<string> }
let session: Promise<User> | undefined;

export interface RecordRow {
  uid: string;
  nickname: string;
  score: number;
  centers: number;
  rank: number;
  submittedAt: number;
}

function decode(uid: string, raw: unknown, mode: BoardMode): RecordRow | null {
  if (!/^[A-Za-z0-9_-]{1,128}$/.test(uid) || !raw || typeof raw !== 'object') return null;
  const {rank, nickname, submittedAt} = raw as Record<string, unknown>;
  const legacy = mode === 'legacy-ladder';
  const collapse = typeof mode === 'string' && !legacy;
  const ladderFactor = legacy ? LEGACY_LADDER_RANK_FACTOR : LADDER_RANK_FACTOR;
  const maxLadder = legacy ? LEGACY_LADDER_STAGES.length * ladderFactor + LEGACY_LADDER_MAX_SCORE
    : LADDER_STAGES.length * ladderFactor + LADDER_MAX_SCORE;
  const maxRank = collapse ? collapseRank(MINE_STAGE_COUNT, MINE_STAGE_COUNT)
    : mode ? maxLadder : MAX_SCORE * rankFactor + COURSE_LENGTH;
  if (typeof rank !== 'number' || !Number.isSafeInteger(rank) || rank < 1 || rank > maxRank ||
      typeof nickname !== 'string' || !validNickname(nickname) || typeof submittedAt !== 'number' ||
      !Number.isSafeInteger(submittedAt) || submittedAt <= 0) return null;
  if (collapse) {
    const centers = Math.ceil(rank / COLLAPSE_RANK_STEP);
    const score = collapseRank(centers, 0) - rank;
    return validCollapseRank(centers, score) ? {uid, nickname, rank, submittedAt, centers, score} : null;
  }
  return {uid, nickname, rank, submittedAt, score:mode ? rank % ladderFactor : Math.floor(rank / rankFactor),
    centers:mode ? Math.floor(rank / ladderFactor) : rank % rankFactor};
}

async function identity(create: boolean): Promise<User | null> {
  if (session) return session;
  const versioned = (name: string) => `${SDK}/firebase-${name}.js`;
  const [appSdk, authSdk] = await Promise.all([
    import(/* @vite-ignore */ versioned('app')), import(/* @vite-ignore */ versioned('auth')),
  ]);
  const app = appSdk.getApps().find((candidate: {name: string}) => candidate.name === APP_NAME) ?? appSdk.initializeApp(config, APP_NAME);
  const auth = authSdk.getAuth(app);
  await auth.authStateReady();
  if (auth.currentUser) return auth.currentUser as User;
  if (!create) return null;
  session ??= authSdk.signInAnonymously(auth).then((result: {user:User}) => result.user).catch(() => {
    session = undefined;
    throw new Error('순위 등록에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.');
  });
  return session!;
}

async function request(endpoint: string, init?: RequestInit): Promise<Response> {
  let response: Response;
  try {
    response = await fetch(endpoint, {...init, cache:'no-store', credentials:'omit', signal:AbortSignal.timeout(8000)});
  } catch {
    throw new Error('온라인 순위에 연결하지 못했어요. 개인 기록은 이 기기에 남아 있어요.');
  }
  if (!response.ok) throw new Error('온라인 순위 요청에 실패했어요. 잠시 후 다시 시도해 주세요.');
  return response;
}

export async function loadBoard(ladder: BoardMode = false): Promise<RecordRow[]> {
  const params = new URLSearchParams({orderBy: JSON.stringify('rank'), limitToLast:'50'});
  const raw: unknown = await (await request(`${base(ladder)}/board.json?${params}`)).json();
  if (raw === null) return [];
  if (typeof raw !== 'object' || Array.isArray(raw)) throw new Error('순위 목록을 읽지 못했어요.');
  return Object.entries(raw).map(([uid, value]) => decode(uid, value, ladder)).filter((row): row is RecordRow => row !== null)
    .sort((a, b) => b.rank - a.rank || a.submittedAt - b.submittedAt || a.uid.localeCompare(b.uid));
}

export async function publishScore(result: TargetResult, nickname: string): Promise<{uid: string; kept: boolean}> {
  const seed = result.seed;
  if (seed === undefined) throw new Error('포격 코스 10발을 완료한 기록을 등록할 수 있어요.');
  const verified = summarize(result.shots, seed);
  if (!verified || verified.rank < 1 || verified.rank !== result.rank) throw new Error('10발을 마친 득점 기록을 등록할 수 있어요.');
  const targets = courseFromSeed(seed);
  const proof = Object.fromEntries(verified.shots.map((shot, index) => {
    const {distance, height, wind, wall} = targets[index]!;
    return [`s${index}`, {
      power:shot.power, slope:shot.slope, value:shot.points * rankFactor + Number(isCenter(shot)),
      distance, height, wind, wallX:wall?.distance ?? 0, wallY:wall?.height ?? 0,
      ...(shot.phase === undefined ? {} : {phase:shot.phase, lift:movingTargetOffset(shot.phase + shotFlightMs(shot.power))}),
    }];
  }));
  return publishRecord(false, nickname, verified.rank, {seed, ...proof});
}

export async function publishLadder(result: LadderResult, nickname: string): Promise<{uid: string; kept: boolean}> {
  const verified = summarizeLadder(result.shots);
  if (!verified || verified.rank < 1 || verified.rank !== result.rank) throw new Error('완료한 승급전 기록을 등록할 수 있어요.');
  const proof = Object.fromEntries(LADDER_STAGES.map((stage, index) => {
    const shot = verified.shots[index];
    return [`s${index}`, shot
      ? {power:shot.power, slope:shot.slope, value:ladderShotValue(shot, stage)}
      : {power:0, slope:0, value:0}];
  }));
  return publishRecord(true, nickname, verified.rank, proof);
}

export function publishCollapse(progress: readonly number[], nickname: string, edition: CollapseEdition): Promise<{uid: string; kept: boolean}> {
  const shots = progress.reduce((total, count) => total + count, 0);
  if (!validCollapseRank(progress.length, shots)) throw new Error('1단계 이상 통과한 기록을 등록할 수 있어요.');
  const stages = Object.fromEntries(Array.from({length:MINE_STAGE_COUNT}, (_, index) => [`s${index+1}`, progress[index] ?? 0]));
  return publishRecord(edition, nickname, collapseRank(progress.length, shots), {cleared:progress.length, ...stages});
}

async function publishRecord(ladder: BoardMode, nickname: string, rank: number, proof: object): Promise<{uid: string; kept: boolean}> {
  if (!validNickname(nickname)) throw new Error('별명은 한글, 영문, 숫자, 공백, _ . - 로 1~12자 입력해 주세요.');
  const user = (await identity(true))!;
  const token = encodeURIComponent(await user.getIdToken());
  const boardBase = base(ladder);
  const rowUrl = `${boardBase}/board/${encodeURIComponent(user.uid)}.json?auth=${token}`;
  const previous = decode(user.uid, await (await request(rowUrl)).json(), ladder);
  if (previous && previous.rank >= rank) return {uid:user.uid, kept:true};
  await request(`${boardBase}.json?auth=${token}`, {
    method:'PATCH', headers:{'Content-Type':'application/json'}, body:JSON.stringify({
      [`proof/${user.uid}`]:{rank, ...proof},
      [`board/${user.uid}`]:{nickname, rank, submittedAt:{'.sv':'timestamp'}},
    }),
  });
  return {uid:user.uid, kept:false};
}

export async function deleteScore(ladder: BoardMode = false): Promise<void> {
  const user = await identity(false);
  if (!user) throw new Error('기록을 등록한 브라우저에서 삭제할 수 있어요.');
  const token = encodeURIComponent(await user.getIdToken());
  await request(`${base(ladder)}.json?auth=${token}`, {
    method:'PATCH', headers:{'Content-Type':'application/json'},
    body:JSON.stringify({[`proof/${user.uid}`]:null, [`board/${user.uid}`]:null}),
  });
}
