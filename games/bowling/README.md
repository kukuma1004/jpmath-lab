# 레인 21 배포

## 2026-12-31부터: 화면은 묶지 않는다

지금 열리는 게임은 이 폴더의 `index.html`, `css/`, `js/`다. 묶는 과정 없이 파일을 고쳐 그대로 올린다. 고치면 `index.html`의 `?v=` 숫자를 올린다.

- `js/rules.js`, `cpu.js`, `stroke.js`, `camera-swing.js`는 `source/src/`와 같은 파일이고, `js/physics.js`는 Rapier를 가져오는 주소 한 줄만 다르다. 초대방 서버(`source/server.mjs`)와 결과가 같아야 하므로 한쪽만 고치지 않는다.
- `js/vendor/`: three r180, Rapier 0.21(예전 묶음에서 떼어 냄), 팔 인식기(예전 `assets/vision_bundle-CnUcSwBm.js`와 같음).
- 기록은 `jp-lane-21-club-v1`에 저장하고 예전 최고 점수를 이어받는다.
- 예전 화면의 `assets/`는 옛 HTML을 받아 둔 브라우저를 위해 남긴다. 예전 화면으로 되돌리려면 `index.html`만 이전 커밋 것으로 바꾼다.

아래 「Pages 빌드」는 예전 화면을 다시 묶을 때만 쓴다. `source/`는 초대방 서버가 계속 쓴다.

게임룸은 GitHub Pages의 `games/bowling/`에 있는 빌드 결과물을 사용한다. 초대방은 별도의 Render Node 서비스에서 WebSocket으로 운영한다. 로컬 개발과 조작 방법은 [소스 안내](source/README.md)에 있다.

## Pages 빌드

Node.js 24와 PowerShell에서 이 디렉터리를 기준으로 실행한다.

```powershell
Set-Location source
npm ci
npm run build
Copy-Item -Path 'dist/*' -Destination '..' -Recurse -Force
```

`VITE_BOWLING_ROOM_URL`은 지정하지 않는다. 게시 주소에서는 `main.js`가 `wss://jp-math-lab-lane-21.onrender.com/ws-v2`를 고르며, 이렇게 빌드해야 게시된 자산 해시가 재현된다. `games/bowling/index.html`가 가리키는 해시 자산과 표면 텍스처를 함께 게시한다. 이전 빌드의 HTML을 받은 브라우저가 사용하는 파일도 유지한다.

## 초대방 서비스

Render 무료 Node 웹 서비스의 루트는 `games/bowling/source`, 빌드는 `npm ci --include=dev && npm run build`, 시작은 `HOST=0.0.0.0 npm start`다. 헬스 체크 경로는 `/healthz`이며 `BOWLING_PUBLIC_ORIGIN`은 `https://kukuma1004.github.io`다. 서비스가 대기 상태일 때는 초대방 요청 시 서버가 깨어날 때까지 잠시 걸릴 수 있다. 한 기기 경기는 정적 사이트에서 바로 열린다. [Render 무료 서비스 안내](https://render.com/docs/free)

`/healthz`의 `commit`을 서버 배포 커밋과 대조한다. Pages 링크와 다운로드한 자산 해시를 확인하고 `source`에서 `BOWLING_TEST_URL`을 공개 게임 주소로 지정해 `npm run test:browser`를 실행한다.
