import { armSample, bowlingStance, CameraGrip } from './camera-swing.js';
import { clamp } from './stroke.js';

const WASM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.3.0/wasm';
const MODEL = 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';
const ARM_PREFERENCE = 'jp-lane-21-throwing-arm';
const swingLabels = {
  lower: '공을 잡으려면 팔을 아래로 내려요.',
  arming: '팔을 잠깐 유지해 공을 잡아요.',
  ready: '공을 잡았어요. 몸을 옆으로 옮겨 위치를 맞춰요.',
  back: '그대로 앞으로 굴려요.',
  swing: '스윙 중',
  lost: '팔이 잠깐 가려졌어요.',
  short: '팔을 내리고 앞으로 한 번 더 스윙해요.',
  return: '투구 완료',
  wait: '다음 투구를 기다리는 중이에요.',
};

export function cameraControl({ video, panel, overlay, armSelect, progressBar, shotInfo, status, toggle, canPlay, onStroke, onStance, onTracking, onChange }) {
  const grip = new CameraGrip();
  const paint = overlay.getContext('2d');
  let active = false;
  let tracking = false;
  let generation = 0;
  let frameId = 0;
  let stream = null;
  let landmarker = null;
  let wasPlaying = false;
  let aspect = 1;
  let lastCheck = -Infinity;
  let lastVideoTime = -1;
  let confirmedUntil = 0;
  let center = null;
  let board = 0;
  try {
    if (localStorage.getItem(ARM_PREFERENCE) === 'left') armSelect.value = 'left';
  } catch { /* The choice still works for this tab. */ }

  function drawArm(arm, phase) {
    if (!paint) return;
    const { width, height } = overlay;
    paint.clearRect(0, 0, width, height);
    if (!arm) return;
    const ready = phase === 'ready' || phase === 'back' || phase === 'swing' || phase === 'return';
    paint.beginPath();
    for (const point of arm.joints) paint.lineTo((1 - point.x) * width, point.y * height);
    paint.lineJoin = paint.lineCap = 'round';
    paint.lineWidth = width * 0.021;
    paint.strokeStyle = '#10251d';
    paint.stroke();
    paint.lineWidth = width * 0.012;
    paint.strokeStyle = ready ? '#b8f58a' : '#d4e4d7aa';
    paint.stroke();
    for (const point of arm.joints) {
      paint.beginPath();
      paint.arc((1 - point.x) * width, point.y * height, width * 0.013, 0, 2 * Math.PI);
      paint.fillStyle = paint.strokeStyle;
      paint.fill();
    }
  }

  function resetStance() {
    center = null;
    board = 0;
  }

  function stop(message = '') {
    if (!active) {
      if (message) status.textContent = message;
      return;
    }
    active = false;
    const wasTracking = tracking;
    tracking = false;
    generation++;
    cancelAnimationFrame(frameId);
    stream?.getTracks().forEach(track => track.stop());
    stream = null;
    video.srcObject = null;
    landmarker?.close();
    landmarker = null;
    grip.reset();
    resetStance();
    wasPlaying = false;
    confirmedUntil = 0;
    drawArm(null);
    shotInfo.hidden = true;
    panel.hidden = !message;
    panel.dataset.tracking = 'false';
    show(message ? 'error' : 'idle', message);
    toggle.setAttribute('aria-pressed', 'false');
    if (wasTracking) onStance(0);
    onChange();
  }

  function show(phase, message, progress = 0) {
    const sideLabel = armSelect.value === 'left' ? '왼팔' : '오른팔';
    message ??= phase === 'seek' ? sideLabel + '의 어깨부터 손목까지 보여 주세요.' : swingLabels[phase];
    if (panel.dataset.phase !== phase) panel.dataset.phase = phase;
    if (message !== status.textContent) status.textContent = message;
    progressBar.style.setProperty('--swing-progress', progress);
  }

  armSelect.addEventListener('change', () => {
    try { localStorage.setItem(ARM_PREFERENCE, armSelect.value); } catch { /* Optional persistence. */ }
    grip.reset();
    drawArm(null);
    if (tracking && canPlay()) {
      onStance(board);
      shotInfo.hidden = true;
      show('seek');
    }
  });

  function frame(now) {
    if (!active) return;
    frameId = requestAnimationFrame(frame);
    if (!canPlay()) {
      if (wasPlaying) {
        onStance(board);
        grip.reset();
        resetStance();
        drawArm(null);
        wasPlaying = false;
      }
      if (now >= confirmedUntil && panel.dataset.phase !== 'wait') {
        shotInfo.hidden = true;
        show('wait');
      }
      return;
    }
    wasPlaying = true;
    if (now - lastCheck < 27 || video.readyState < 2 || video.currentTime === lastVideoTime) return;
    lastCheck = now;
    lastVideoTime = video.currentTime;

    try {
      const result = landmarker.detectForVideo(video, now);
      const pose = result.landmarks[0];
      const arm = armSample(pose, aspect, armSelect.value, result.worldLandmarks?.[0]);
      const { phase, stroke, released, progress, holding } = grip.track(arm, now);
      drawArm(arm, phase);
      show(phase, undefined, progress);
      const standing = phase === 'ready' || phase === 'back';
      if (phase === 'ready') {
        const stance = bowlingStance(pose);
        if (stance) {
          center ??= stance;
          const shift = (stance.x - center.x) / center.width;
          const target = clamp((shift - clamp(shift, -0.07, 0.07)) * 0.47, -0.44, 0.44);
          board += (target - board) * 0.40;
          if (Math.abs(target - board) < 0.004) board = target;
        }
      }
      shotInfo.hidden = !stroke && !standing;
      if (stroke) {
        const turn = stroke.hook < -0.04 ? '왼쪽 훅' : stroke.hook > 0.04 ? '오른쪽 훅' : '직구';
        const info = turn + ' · 힘 ' + Math.round(stroke.power * 100) + '%';
        if (info !== shotInfo.textContent) shotInfo.textContent = info;
      } else if (standing && shotInfo.textContent !== '아래에서 앞으로 한 번에 스윙해요.') {
        shotInfo.textContent = '아래에서 앞으로 한 번에 스윙해요.';
      }
      if (released) confirmedUntil = now + 650;
      if (stroke) onStroke({ ...stroke, x: board, aim: clamp(board + stroke.aim, -0.82, 0.82) }, released);
      else if (phase !== 'lost') onStance(board, Boolean(holding));
    } catch {
      stop('팔을 인식할 수 없어요. 카메라를 다시 켜거나 공을 직접 밀어 주세요.');
    }
  }

  async function start() {
    if (active) return;
    if (!navigator.mediaDevices?.getUserMedia) {
      panel.hidden = false;
      show('error', '카메라를 쓰려면 HTTPS 또는 localhost에서 게임을 열어 주세요.');
      return;
    }
    active = true;
    const request = ++generation;
    panel.hidden = false;
    toggle.setAttribute('aria-pressed', 'true');
    show('loading', '카메라 권한을 확인하는 중이에요.');
    onChange();

    try {
      const opened = await navigator.mediaDevices.getUserMedia({
        audio: false, video: { facingMode: 'user', width: { ideal: 480 }, height: { ideal: 360 },
          frameRate: { ideal: 30, max: 30 } },
      });
      if (request !== generation) {
        opened.getTracks().forEach(track => track.stop());
        return;
      }
      stream = opened;
      for (const track of stream.getVideoTracks()) {
        track.addEventListener('ended', () => {
          if (request === generation) stop('카메라 연결이 끊겼어요. 다시 켜거나 공을 직접 밀어 주세요.');
        });
      }
      video.srcObject = stream;
      await video.play();
      if (request !== generation) return;
      aspect = video.videoWidth / video.videoHeight || 4 / 3;
      video.style.aspectRatio = String(aspect);
      panel.style.setProperty('--camera-aspect', aspect);
      overlay.width = video.videoWidth;
      overlay.height = video.videoHeight;
      show('loading', '팔 동작 인식을 준비하는 중이에요.');
      const { FilesetResolver, PoseLandmarker } = await import('@mediapipe/tasks-vision');
      const files = await FilesetResolver.forVisionTasks(WASM);
      if (request !== generation) return;
      const detector = await PoseLandmarker.createFromOptions(files, {
        baseOptions: { modelAssetPath: MODEL, delegate: 'CPU' },
        runningMode: 'VIDEO', numPoses: 1,
        minPoseDetectionConfidence: 0.45, minPosePresenceConfidence: 0.45, minTrackingConfidence: 0.5,
      });
      if (request !== generation) {
        detector.close();
        return;
      }
      landmarker = detector;
      tracking = true;
      panel.dataset.tracking = 'true';
      onTracking();
      onChange();
      lastCheck = -Infinity;
      lastVideoTime = -1;
      show(canPlay() ? 'seek' : 'wait');
      frameId = requestAnimationFrame(frame);
    } catch (error) {
      if (request !== generation) return;
      const failures = {
        NotAllowedError: '카메라 권한이 꺼져 있어요. 브라우저에서 허용하거나 공을 직접 밀어 주세요.',
        NotFoundError: '카메라가 연결되지 않았어요. 공을 직접 밀어 던질 수 있어요.',
        NotReadableError: '카메라를 읽을 수 없어요. 다른 앱의 카메라를 끄고 다시 시도해 주세요.',
      };
      stop(failures[error.name] ?? '팔 동작 인식을 시작할 수 없어요. 연결을 확인하거나 공을 직접 밀어 주세요.');
    }
  }

  return { get active() { return active; }, get tracking() { return tracking; }, start, stop };
}
