import { CameraSwing, handSample } from './camera-swing.js';

const WASM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.3.0/wasm';
const MODEL = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';
const labels = {
  seek: '미리보기 아래쪽에 손을 두세요.',
  ready: '준비됐어요. 아래에서 위로 팔을 뻗으세요.',
  swing: '손의 곡선으로 회전을 주고 있어요.',
};

export function cameraControl({ video, panel, marker, status, toggle, canPlay, onStroke, onCancel, onChange }) {
  const swing = new CameraSwing();
  let active = false;
  let generation = 0;
  let frameId = 0;
  let stream = null;
  let landmarker = null;
  let wasPlaying = false;
  let aspect = 1;
  let lastCheck = -Infinity;
  let lastVideoTime = -1;

  function stop(message = '') {
    if (!active) {
      if (message) status.textContent = message;
      return;
    }
    active = false;
    generation++;
    cancelAnimationFrame(frameId);
    stream?.getTracks().forEach(track => track.stop());
    stream = null;
    video.srcObject = null;
    landmarker?.close();
    landmarker = null;
    swing.reset();
    wasPlaying = false;
    marker.hidden = true;
    panel.hidden = !message;
    panel.dataset.phase = message ? 'error' : 'idle';
    toggle.setAttribute('aria-pressed', 'false');
    status.textContent = message;
    onCancel();
    onChange();
  }

  function show(phase, message) {
    panel.dataset.phase = phase;
    if (message !== status.textContent) status.textContent = message;
  }

  function frame(now) {
    if (!active) return;
    frameId = requestAnimationFrame(frame);
    if (!canPlay()) {
      if (wasPlaying) {
        swing.reset();
        marker.hidden = true;
        show('wait', '내 차례가 되면 손을 아래에 두세요.');
        wasPlaying = false;
      }
      return;
    }
    wasPlaying = true;
    if (now - lastCheck < 42 || video.readyState < 2 || video.currentTime === lastVideoTime) return;
    lastCheck = now;
    lastVideoTime = video.currentTime;

    try {
      const result = landmarker.detectForVideo(video, now);
      const hand = handSample(result.landmarks[0], aspect, now);
      marker.hidden = !hand;
      if (hand) {
        marker.style.left = hand.marker.x * 100 + '%';
        marker.style.top = hand.marker.y * 100 + '%';
      }
      const { phase, stroke, released } = swing.track(hand, now);
      show(phase, labels[phase]);
      if (stroke) onStroke(stroke, released);
      else onCancel();
    } catch {
      stop('손을 인식할 수 없어요. 카메라를 다시 켜거나 공을 직접 밀어 주세요.');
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
        audio: false, video: { facingMode: 'user', width: { ideal: 480 }, height: { ideal: 360 } },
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
      show('loading', '손 인식 모델을 불러오는 중이에요.');
      const { FilesetResolver, HandLandmarker } = await import('@mediapipe/tasks-vision');
      const files = await FilesetResolver.forVisionTasks(WASM);
      if (request !== generation) return;
      const detector = await HandLandmarker.createFromOptions(files, {
        baseOptions: { modelAssetPath: MODEL, delegate: 'CPU' },
        runningMode: 'VIDEO', numHands: 1,
        minHandDetectionConfidence: 0.5, minTrackingConfidence: 0.5,
      });
      if (request !== generation) {
        detector.close();
        return;
      }
      landmarker = detector;
      lastCheck = -Infinity;
      lastVideoTime = -1;
      show(canPlay() ? 'seek' : 'wait', canPlay() ? labels.seek : '내 차례가 되면 손을 아래에 두세요.');
      frameId = requestAnimationFrame(frame);
    } catch (error) {
      if (request !== generation) return;
      const blocked = error.name === 'NotAllowedError';
      stop(blocked ? '카메라 권한이 꺼져 있어요. 브라우저에서 허용하거나 공을 직접 밀어 주세요.'
        : '카메라를 열 수 없어요. 연결을 확인하거나 공을 직접 밀어 주세요.');
    }
  }

  return { get active() { return active; }, start, stop };
}
