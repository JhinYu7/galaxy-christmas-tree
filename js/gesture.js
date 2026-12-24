/* Lazy-loaded MediaPipe Hand Landmarker Gesture Controller */
(function () {
  const GCT = (window.GCT = window.GCT || {});

  const HAND_CONNECTIONS = [
    [0, 1], [1, 2], [2, 3], [3, 4],
    [0, 5], [5, 6], [6, 7], [7, 8],
    [5, 9], [9, 10], [10, 11], [11, 12],
    [9, 13], [13, 14], [14, 15], [15, 16],
    [13, 17], [17, 18], [18, 19], [19, 20],
    [0, 17]
  ];

  class GestureController {
    constructor(callbacks) {
      this.callbacks = callbacks || {};
      this.active = false;
      this.stream = null;
      this.handLandmarker = null;
      this.rafId = null;
      this.lastVideoTime = -1;
      this.lastGesture = '';
      this.lastPinchAt = 0;
      this.lastModeAt = 0;
      this.lastHandX = null;
      // 3 -> 2 -> 1 countdown gesture sequence detector
      this.countdownState = { expected: 3, lastSeenAt: 0 };

      this.video = document.getElementById('gesture-video');
      this.canvas = document.getElementById('gesture-canvas');
      this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
      this.statusEl = document.getElementById('gesture-status');
      this.emptyEl = document.getElementById('gesture-empty-msg');
    }

    _setStatus(text) {
      if (this.statusEl) this.statusEl.textContent = text;
    }

    async start() {
      if (this.active) return true;
      this.active = true;
      this._setStatus('正在请求摄像头…');
      if (this.emptyEl) this.emptyEl.textContent = '正在加载手势模型…';

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        this._setStatus('当前环境不支持摄像头（请使用 http://localhost）');
        if (this.emptyEl) this.emptyEl.textContent = '请双击「启动圣诞树.bat」后再开启手势';
        this.active = false;
        return false;
      }

      try {
        this.stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 320 }, height: { ideal: 240 } },
          audio: false
        });
        this.video.srcObject = this.stream;
        await this.video.play();
        if (this.emptyEl) this.emptyEl.style.display = 'none';
      } catch (err) {
        this._setStatus('摄像头权限未开启');
        if (this.emptyEl) this.emptyEl.textContent = '未获得摄像头权限';
        this.active = false;
        return false;
      }

      try {
        if (!this.handLandmarker) {
          this._setStatus('加载 AI 手势识别中…');
          const vision = await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/vision_bundle.mjs');
          const fileset = await vision.FilesetResolver.forVisionTasks(
            'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/wasm'
          );
          this.handLandmarker = await vision.HandLandmarker.createFromOptions(fileset, {
            baseOptions: {
              modelAssetPath:
                'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
              delegate: 'GPU'
            },
            runningMode: 'VIDEO',
            numHands: 1
          });
        }
      } catch (_) {
        this._setStatus('AI 模型加载失败（请检查网络）');
        return true; // keep video preview open
      }

      this._setStatus('未检测到手掌');
      this._loop();
      return true;
    }

    stop() {
      this.active = false;
      if (this.rafId) cancelAnimationFrame(this.rafId);
      this.rafId = null;
      if (this.stream) {
        this.stream.getTracks().forEach((t) => t.stop());
        this.stream = null;
      }
      if (this.video) this.video.srcObject = null;
      if (this.ctx && this.canvas) {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      }
      if (this.emptyEl) {
        this.emptyEl.style.display = '';
        this.emptyEl.textContent = '已关闭摄像头';
      }
      this.lastHandX = null;
      this._setStatus('手势已关闭');
    }

    _loop() {
      if (!this.active) return;
      this.rafId = requestAnimationFrame(() => this._loop());
      if (!this.video || this.video.readyState < 2 || !this.handLandmarker) return;

      const ts = performance.now();
      if (this.video.currentTime === this.lastVideoTime) return;
      this.lastVideoTime = this.video.currentTime;

      const w = (this.canvas.width = this.video.videoWidth || 320);
      const h = (this.canvas.height = this.video.videoHeight || 240);
      this.ctx.clearRect(0, 0, w, h);

      let results;
      try {
        results = this.handLandmarker.detectForVideo(this.video, ts);
      } catch (_) {
        return;
      }

      if (!results || !results.landmarks || results.landmarks.length === 0) {
        this._setStatus('未检测到手掌');
        this.lastHandX = null;
        return;
      }

      const lm = results.landmarks[0];
      this._drawSkeleton(lm, w, h);
      this._classify(lm, ts);
    }

    _drawSkeleton(lm, w, h) {
      const ctx = this.ctx;
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 224, 148, 0.85)';
      ctx.lineWidth = 2;
      for (const [a, b] of HAND_CONNECTIONS) {
        ctx.beginPath();
        ctx.moveTo(lm[a].x * w, lm[a].y * h);
        ctx.lineTo(lm[b].x * w, lm[b].y * h);
        ctx.stroke();
      }
      for (let i = 0; i < lm.length; i++) {
        ctx.beginPath();
        ctx.arc(lm[i].x * w, lm[i].y * h, i === 4 || i === 8 ? 4 : 2.5, 0, Math.PI * 2);
        ctx.fillStyle = i === 4 || i === 8 ? '#fff6d6' : '#f2c46d';
        ctx.fill();
      }
      ctx.restore();
    }

    _countExtendedFingers(lm) {
      const tips = [8, 12, 16, 20];
      const pips = [6, 10, 14, 18];
      let count = 0;
      for (let i = 0; i < 4; i++) {
        if (lm[tips[i]].y < lm[pips[i]].y - 0.025) count++;
      }
      // Thumb horizontal spread relative to wrist/index MCP
      const thumbExt = Math.abs(lm[4].x - lm[5].x) > 0.09;
      if (thumbExt) count++;
      return count;
    }

    _classify(lm, now) {
      const palmX = lm[9].x;
      if (this.lastHandX !== null && this.callbacks.onOrbit) {
        const dx = palmX - this.lastHandX;
        if (Math.abs(dx) > 0.008 && Math.abs(dx) < 0.14) {
          this.callbacks.onOrbit(dx * 12);
        }
      }
      this.lastHandX = palmX;

      const pinchDist = Math.hypot(lm[4].x - lm[8].x, lm[4].y - lm[8].y);
      const fingers = this._countExtendedFingers(lm);

      // 3 -> 2 -> 1 Fireworks trigger sequence
      const nonThumbCount =
        (lm[8].y < lm[6].y - 0.03 ? 1 : 0) +
        (lm[12].y < lm[10].y - 0.03 ? 1 : 0) +
        (lm[16].y < lm[14].y - 0.03 ? 1 : 0) +
        (lm[20].y < lm[18].y - 0.03 ? 1 : 0);

      if (now - this.countdownState.lastSeenAt > 3000) {
        this.countdownState.expected = 3;
      }
      if (nonThumbCount === this.countdownState.expected) {
        this.countdownState.lastSeenAt = now;
        if (this.countdownState.expected === 1) {
          this.countdownState.expected = 3;
          this._setStatus('烟花倒计时触发！🎆');
          if (this.callbacks.onFireworks) this.callbacks.onFireworks();
          return;
        }
        this.countdownState.expected--;
      }

      if (pinchDist < 0.055) {
        this._setStatus('捏合 · 撒落星光 / 放大照片');
        if (now - this.lastPinchAt > 650) {
          this.lastPinchAt = now;
          if (this.callbacks.onPinch) this.callbacks.onPinch(1 - lm[8].x * 2, 1 - lm[8].y * 2);
        }
      } else if (fingers >= 4) {
        this._setStatus('张掌 · 星云散开');
        if (now - this.lastModeAt > 1100 && this.lastGesture !== 'open') {
          this.lastGesture = 'open';
          this.lastModeAt = now;
          if (this.callbacks.onOpenPalm) this.callbacks.onOpenPalm();
        }
      } else if (fingers <= 1) {
        this._setStatus('握拳 · 聚合成树');
        if (now - this.lastModeAt > 1100 && this.lastGesture !== 'fist') {
          this.lastGesture = 'fist';
          this.lastModeAt = now;
          if (this.callbacks.onFist) this.callbacks.onFist();
        }
      } else {
        this._setStatus(`检测到 ${fingers} 指`);
      }
    }
  }

  GCT.GestureController = GestureController;
})();
