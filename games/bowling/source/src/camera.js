import { CameraSwing, handSample, READY_LINE } from './camera-swing.js';
import { CameraSignal } from './camera-signal.js';

const WASM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.3.0/wasm';
const MODEL = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';
const swingLabels = {
  seek: '손을 프레임 안 아래쪽에 두세요.',
  arming: '손이 보여요. 잠깐 유지하세요.',
  ready: '준비 완료. 아래에서 위로 팔을 뻗으세요.',
  swing: '스윙 중',
  lost: '손이 잠깐 가려졌어요.',
  return: '투구 완료. 손을 다시 아래로 내려 주세요.',
  wait: '다음 투구를 기다리는 중이에요.',
};

const signalLabels = {
  seek: '편한 위치에 손을 보여 주세요.',
  open: '엄지와 검지를 떼어 준비하세요.',
  arming: '손을 잠깐 고정하세요.',
  ready: '손으로 조준하고 엄지와 검지를 붙여 던지세요.',
  signal: '손 신호 확인 중',
  return: '투구 완료. 손가락을 다시 떼어 주세요.',
  lost: swingLabels.lost,
  wait: swingLabels.wait,
};

export function cameraControl({ video, panel, marker, progressBar, mode, aimStatus, status, toggle, canPlay, onStroke, onCancel, onTracking, onChange }) {
  const swing = new CameraSwing();
  const signal = new CameraSignal();
  let controller = signal;
  let labels = signalLabels;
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
  panel.style.setProperty('--ready-line', READY_LINE * 100 + '%');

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
    controller.reset();
    wasPlaying = false;
    confirmedUntil = 0;
    marker.hidden = true;
    aimStatus.hidden = true;
    panel.hidden = !message;
    panel.dataset.tracking = 'false';
    show(message ? 'error' : 'idle', message);
    toggle.setAttribute('aria-pressed', 'false');
    if (wasTracking) onCancel();
    onChange();
  }

  function show(phase, message = labels[phase], progress = 0) {
    if (panel.dataset.phase !== phase) panel.dataset.phase = phase;
    if (message !== status.textContent) status.textContent = message;
    progressBar.style.setProperty('--swing-progress', progress);
  }

  mode.addEventListener('change', () => {
    controller.reset();
    const useSwing = mode.value === 'swing';
    controller = useSwing ? swing : signal;
    labels = useSwing ? swingLabels : signalLabels;
    panel.dataset.control = mode.value;
    marker.hidden = true;
    aimStatus.hidden = true;
    confirmedUntil = 0;
    if (tracking) {
      onCancel();
      show(canPlay() ? 'seek' : 'wait');
    }
  });

  function frame(now) {
    if (!active) return;
    frameId = requestAnimationFrame(frame);
    if (!canPlay()) {
      if (wasPlaying) {
        controller.reset();
        marker.hidden = true;
        aimStatus.hidden = true;
        onCancel();
        wasPlaying = false;
      }
      if (now >= confirmedUntil && panel.dataset.phase !== 'wait') show('wait');
      return;
    }
    wasPlaying = true;
    if (now - lastCheck < 27 || video.readyState < 2 || video.currentTime === lastVideoTime) return;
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
      const { phase, stroke, released, progress } = controller.track(hand, now);
      show(phase, labels[phase], progress);
      aimStatus.hidden = controller !== signal || !stroke || Boolean(released);
      if (!aimStatus.hidden) {
        const direction = stroke.aim < -0.045 ? '왼쪽' : stroke.aim > 0.045 ? '오른쪽' : '중앙';
        const info = direction + ' · 힘 ' + Math.round(stroke.power * 100) + '%';
        if (info !== aimStatus.textContent) aimStatus.textContent = info;
      }
      if (released) confirmedUntil = now + 650;
      if (stroke) onStroke(stroke, released);
      else if (phase !== 'lost') onCancel();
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
      stop(failures[error.name] ?? '손 인식을 시작할 수 없어요. 연결을 확인하거나 공을 직접 밀어 주세요.');
    }
  }

  return { get active() { return active; }, get tracking() { return tracking; }, start, stop };
}
