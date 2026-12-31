// 컴퓨터 상대의 세 단계. 셋 다 같은 눈으로 판을 보고 사와 열린 삼은 꼭 막는다. 몇 수 앞까지 읽는지가 다르다.
import { deep, deepSoft } from './deep.js?v=2';
const LEVEL = [{ depth: 1, loose: 350, read: false }, { depth: 2, loose: 25, read: false }, { ms: 1800 }];
export const think = (board, me, level) => deep(board, me, LEVEL[level]);
export const thinkSoft = (board, me, level) => deepSoft(board, me, LEVEL[level]);      // 화면을 멈추지 않고 나누어 생각하기
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) self.onmessage = e => { const { id, b, me, level } = e.data; self.postMessage({ id, m: think(b, me, level) }); };
