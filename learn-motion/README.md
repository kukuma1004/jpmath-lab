# 배우기의 움직이는 그림

다섯 과목 76개 단원의 개념을 한 장면씩 보여 준다. 빌드 없이 그대로 쓰는 모듈이다.

| 파일 | 하는 일 |
|---|---|
| `kit.js` | 공통 기준. 선과 점의 굵기, 과목별 색, 글자, 좌표계, 시간표 도구 |
| `calculus.js` `geometry.js` `economy.js` `algebra.js` `statistics.js` | 과목별 장면. `draw(K, t, loop)`은 시간의 함수라 같은 시각이면 같은 화면이다 |
| `player.js` | 돌리고 멈추기. 화면 밖, 다른 탭, 움직임 줄이기에서 멈춘다 |
| `embed.js` `embed.css` | 단원의 큰 액자, 목록 카드, 과목 첫 화면, 홈의 다섯 방에 붙이기 |
| `lab.js` `lab.css` | 대수와 확률과 통계의 실험실. 손잡이, 그림, 식을 이어 준다. 값이 바뀔 때만 그린다 |
| `lab-algebra.js` `lab-statistics.js` | 단원마다 하나씩 있는 실험 22개 |
| `dev/verify.mjs` | 오류, 끊김, 그리는 시간, 수학 검산 |
| `dev/verify-lab.mjs` | 실험실의 식을 다른 방법으로 다시 계산 |

`jp-motion.js` 끝부분이 배우기 다섯 과목과 홈에서만 `embed.js`를 부른다. 단원 파일은 이 폴더를 몰라도 된다.

장면을 고칠 때

1. 해당 과목 파일에서 장면 이름을 찾는다. 단원과 장면의 짝은 `embed.js`의 `FILE`에 있다. 경제수학, 대수, 확률과 통계는 주소의 `id`나 `topic`이 곧 장면 이름이다.
2. 굵기와 색은 숫자로 쓰지 말고 `hero main aux hair`, `line hot alt soft pale` 이름으로 쓴다.
3. `node learn-motion/dev/verify.mjs`를 돌린다.
4. 넓은 액자, 폰 액자, 작은 카드 세 크기를 눈으로 본다. 글자가 선이나 가장자리에 걸리지 않는지 확인한다.
5. `jp-motion.js`에 있는 `embed.js?v=`의 날짜를 올린다.

실험을 고칠 때

- 실험 하나는 `add(이름, 제목, 손잡이, draw(K, x, to), read(to))`이다. `x`는 따라가는 중인 값, `to`는 고른 값이다. 그림은 `x`로, 글자와 식은 `to`로 쓴다.
- 그림 위에서 끌 수 있는 점은 `K.grab`, 눌러 고르는 곳은 `K.tap`으로 알린다. 같은 값을 손잡이로도 바꿀 수 있어야 한다.
- `subject-expansion.js`가 `lab.js?v=`를 부른다. 고치면 이 숫자와 대수, 확률과 통계 여섯 쪽의 `subject-expansion.js?v=`를 함께 올린다.
