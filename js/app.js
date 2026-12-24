/* Main UI Controller: Themes, Greeting, Blessing Typewriter, Photos, Gestures, Share & Shortcuts */
(function () {
  const GCT = (window.GCT = window.GCT || {});

  // If customize.js bumped configVersion, refresh cached defaults cleanly
  const savedCustomVer = Number(GCT.loadStorage(GCT.STORAGE_KEYS.customVersion, 0));
  if (savedCustomVer !== GCT.CUSTOM_VERSION) {
    try {
      localStorage.removeItem(GCT.STORAGE_KEYS.theme);
      localStorage.removeItem(GCT.STORAGE_KEYS.greeting);
      localStorage.removeItem(GCT.STORAGE_KEYS.greetingSub);
      localStorage.removeItem(GCT.STORAGE_KEYS.blessing);
      localStorage.removeItem(GCT.STORAGE_KEYS.track);
    } catch (_) {}
    if (GCT.audio) GCT.audio.trackIndex = 0;
    GCT.saveStorage(GCT.STORAGE_KEYS.customVersion, GCT.CUSTOM_VERSION);
  }

  const state = {
    themeId: GCT.loadStorage(GCT.STORAGE_KEYS.theme, GCT.DEFAULT_THEME),
    greeting: GCT.loadStorage(GCT.STORAGE_KEYS.greeting, GCT.DEFAULT_GREETING),
    greetingSub: GCT.loadStorage(GCT.STORAGE_KEYS.greetingSub, GCT.DEFAULT_GREETING_SUB),
    blessing: Object.assign({}, GCT.DEFAULT_BLESSING, GCT.loadStorage(GCT.STORAGE_KEYS.blessing, {})),
    photos: [],
    shares: GCT.loadStorage(GCT.STORAGE_KEYS.shares, []),
    toolbarOpen: false,
    autoRotate: true,
    landscape: false
  };

  // Hydrate shared link state from URL hash (#s=...)
  const shared = GCT.readShareFromUrl();
  if (shared) {
    if (shared.t && GCT.THEMES[shared.t]) state.themeId = shared.t;
    if (shared.g) state.greeting = String(shared.g).slice(0, 60);
    if (typeof shared.gs === 'string') state.greetingSub = shared.gs.slice(0, 60);
    if (shared.b) {
      state.blessing = {
        to: shared.b.to || GCT.DEFAULT_BLESSING.to,
        body: shared.b.body || GCT.DEFAULT_BLESSING.body,
        sender: shared.b.sender || shared.a || '',
        fireworkText: shared.b.fw || GCT.DEFAULT_BLESSING.fireworkText
      };
    }
  }

  let engine = null;
  let gestureCtrl = null;
  let toastTimer = null;
  let typewriterTimers = [];

  // DOM helpers
  const $ = (id) => document.getElementById(id);

  function showToast(msg, duration = 2200) {
    const el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), duration);
  }

  function setToolbarOpen(open) {
    state.toolbarOpen = Boolean(open);
    const hud = $('hud-bottom');
    if (hud) hud.classList.toggle('toolbar-collapsed', !state.toolbarOpen);
    document.body.classList.toggle('toolbar-open', state.toolbarOpen);
  }

  function updateSoundUI() {
    const btn = $('btn-sound');
    const track = GCT.audio.getCurrentTrack();
    const playing = GCT.audio.enabled;
    btn.classList.toggle('is-muted', !playing);
    btn.classList.toggle('is-playing', playing);
    btn.setAttribute('aria-label', playing ? '关闭音乐与音效' : '开启音乐与音效');
    btn.title = `${playing ? '关闭' : '开启'}音乐与音效 · ${track.name} (M)`;
    $('btn-music-next').title = `切换内置曲目：${track.name} (N)`;
  }

  function applyTheme(themeId, silent = false) {
    if (!GCT.THEMES[themeId]) themeId = 'classic';
    state.themeId = themeId;
    document.body.setAttribute('data-theme', themeId);
    GCT.saveStorage(GCT.STORAGE_KEYS.theme, themeId);

    document.querySelectorAll('.theme-swatch').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.themeId === themeId);
    });

    if (engine) engine.applyTheme(themeId);
    if (!silent) showToast(`已切换：${GCT.THEMES[themeId].label}`, 1500);
  }

  function openModal(id) {
    const m = $(id);
    if (m) m.classList.remove('hidden');
  }

  function closeModal(id) {
    const m = $(id);
    if (m) m.classList.add('hidden');
  }

  // Winter blessing typewriter preview over upper tree sky
  function clearBlessingTimers() {
    typewriterTimers.forEach((t) => clearTimeout(t));
    typewriterTimers = [];
  }

  function playBlessingTypewriter() {
    clearBlessingTimers();
    const overlay = $('blessing-overlay');
    const toEl = $('blessing-to');
    const linesEl = $('blessing-lines');
    const senderEl = $('blessing-sender');

    overlay.classList.remove('hidden');
    overlay.style.opacity = '1';
    toEl.textContent = '';
    linesEl.innerHTML = '';
    senderEl.textContent = '';

    const toText = state.blessing.to || '';
    const bodyLines = (state.blessing.body || '').split('\n').filter((l) => l.trim().length > 0);
    const senderText = state.blessing.sender ? `—— ${state.blessing.sender}` : '';

    let delay = 200;
    const typeText = (el, text, charStep = 75) => {
      typewriterTimers.push(setTimeout(() => { el.classList.add('typing-cursor'); }, delay));
      for (let i = 1; i <= text.length; i++) {
        const sub = text.slice(0, i);
        typewriterTimers.push(setTimeout(() => { el.textContent = sub; }, delay));
        delay += charStep;
      }
      typewriterTimers.push(setTimeout(() => { el.classList.remove('typing-cursor'); }, delay + 80));
      delay += 260;
    };

    if (toText) typeText(toEl, toText, 65);
    bodyLines.forEach((line) => {
      const div = document.createElement('div');
      linesEl.appendChild(div);
      typeText(div, line, 72);
    });
    if (senderText) typeText(senderEl, senderText, 70);

    // Gracefully fade out after reading window
    typewriterTimers.push(
      setTimeout(() => {
        overlay.style.opacity = '0';
        typewriterTimers.push(setTimeout(() => overlay.classList.add('hidden'), 900));
      }, delay + 3600)
    );
  }

  // Photo gallery rendering
  function renderPhotoGrid() {
    const grid = $('photo-grid');
    const empty = $('photo-empty-text');
    const title = $('photo-modal-title');
    const note = $('share-photo-note');

    title.textContent = `星河照片挂件（${state.photos.length} / ${GCT.MAX_PHOTOS}）`;
    empty.classList.toggle('hidden', state.photos.length > 0);
    note.textContent =
      state.photos.length > 0
        ? `已上传 ${state.photos.length} 张照片 · 生成海报时将自动附上精选缩略图`
        : '当前未上传照片 · 可直接分享圣诞树与冬日祝福';

    grid.innerHTML = '';
    state.photos.forEach((rec) => {
      const card = document.createElement('div');
      card.className = 'photo-thumb';
      const img = document.createElement('img');
      img.src = rec.dataUrl;
      img.alt = rec.name || '圣诞照片';
      img.addEventListener('click', () => {
        closeModal('photo-modal');
        if (engine) {
          engine.setNebulaMode(true);
          const idx = state.photos.findIndex((p) => p.id === rec.id);
          if (idx >= 0) setTimeout(() => engine.focusPhoto(idx), 250);
        }
      });

      card.appendChild(img);
      if (rec.isPreset) {
        const badge = document.createElement('span');
        badge.className = 'photo-preset-badge';
        badge.textContent = '预设';
        card.appendChild(badge);
      } else {
        const del = document.createElement('button');
        del.type = 'button';
        del.textContent = '×';
        del.setAttribute('aria-label', '删除照片');
        del.addEventListener('click', async (e) => {
          e.stopPropagation();
          await GCT.photoStore.remove(rec.id);
          state.photos = state.photos.filter((p) => p.id !== rec.id);
          renderPhotoGrid();
          if (engine) engine.setPhotos(state.photos);
        });
        card.appendChild(del);
      }
      grid.appendChild(card);
    });
  }

  async function handlePhotoUpload(fileList) {
    const files = Array.from(fileList || []);
    if (files.length === 0) return;
    const room = GCT.MAX_PHOTOS - state.photos.length;
    if (room <= 0) {
      showToast(`最多可添加 ${GCT.MAX_PHOTOS} 张照片`);
      return;
    }

    const toRead = files.slice(0, room);
    for (const file of toRead) {
      const dataUrl = await compressImageFile(file, 900);
      if (!dataUrl) continue;
      const rec = {
        id: `p_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        name: file.name,
        dataUrl,
        createdAt: Date.now()
      };
      await GCT.photoStore.add(rec);
      state.photos.push(rec);
    }

    renderPhotoGrid();
    if (engine) engine.setPhotos(state.photos);
    showToast(`已添加 ${toRead.length} 张照片挂件`);
  }

  function compressImageFile(file, maxSide) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const ratio = Math.min(1, maxSide / Math.max(img.width, img.height));
          const c = document.createElement('canvas');
          c.width = Math.max(1, Math.round(img.width * ratio));
          c.height = Math.max(1, Math.round(img.height * ratio));
          const ctx = c.getContext('2d');
          ctx.drawImage(img, 0, 0, c.width, c.height);
          resolve(c.toDataURL('image/jpeg', 0.86));
        };
        img.onerror = () => resolve(null);
        img.src = reader.result;
      };
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(file);
    });
  }

  // Share history list
  function renderSharesList() {
    const list = $('shares-list');
    const empty = $('shares-empty');
    empty.classList.toggle('hidden', state.shares.length > 0);
    list.innerHTML = '';

    state.shares.forEach((sh) => {
      const row = document.createElement('div');
      row.className = 'share-item';
      const info = document.createElement('div');
      info.className = 'share-item-info';
      const t = document.createElement('div');
      t.className = 'share-item-title';
      t.textContent = `${sh.greeting} · ${GCT.THEMES[sh.themeId]?.label || sh.themeId}`;
      const m = document.createElement('div');
      m.className = 'share-item-meta';
      m.textContent = `${sh.author ? sh.author + ' · ' : ''}${new Date(sh.createdAt).toLocaleString('zh-CN')}`;
      info.appendChild(t);
      info.appendChild(m);

      const acts = document.createElement('div');
      acts.className = 'share-item-actions';
      const copyBtn = document.createElement('button');
      copyBtn.className = 'pill-btn pill-accent';
      copyBtn.textContent = '复制';
      copyBtn.onclick = () => copyText(sh.url, '分享链接已复制');
      const delBtn = document.createElement('button');
      delBtn.className = 'pill-btn pill-ghost';
      delBtn.textContent = '删';
      delBtn.onclick = () => {
        state.shares = state.shares.filter((x) => x.id !== sh.id);
        GCT.saveStorage(GCT.STORAGE_KEYS.shares, state.shares);
        renderSharesList();
      };
      acts.appendChild(copyBtn);
      acts.appendChild(delBtn);

      row.appendChild(info);
      row.appendChild(acts);
      list.appendChild(row);
    });
  }

  async function copyText(text, okMsg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(okMsg);
    } catch (_) {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      showToast(okMsg);
    }
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => showToast('当前浏览器不支持全屏'));
    } else {
      document.exitFullscreen?.();
    }
  }

  // Bind all UI controls
  function bindUI() {
    // Editable two-line top greeting
    const bindInlineHeading = (el, stateKey, storageKey, fallbackVal) => {
      if (!el) return;
      el.textContent = state[stateKey];
      el.addEventListener('click', () => {
        if (el.getAttribute('contenteditable') === 'true') return;
        el.setAttribute('contenteditable', 'true');
        el.focus();
        const sel = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(el);
        sel.removeAllRanges();
        sel.addRange(range);
      });
      const commit = () => {
        el.setAttribute('contenteditable', 'false');
        const raw = (el.textContent || '').trim();
        const val = raw || fallbackVal;
        el.textContent = val;
        state[stateKey] = val;
        GCT.saveStorage(storageKey, val);
      };
      el.addEventListener('blur', commit);
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          el.blur();
        } else if (e.key === 'Escape') {
          el.textContent = state[stateKey];
          el.blur();
        }
      });
    };

    bindInlineHeading($('greeting'), 'greeting', GCT.STORAGE_KEYS.greeting, GCT.DEFAULT_GREETING);
    bindInlineHeading($('greeting-sub'), 'greetingSub', GCT.STORAGE_KEYS.greetingSub, GCT.DEFAULT_GREETING_SUB);

    // Top-right buttons
    $('btn-toolbar-show').addEventListener('click', () => setToolbarOpen(true));
    $('btn-toolbar-hide').addEventListener('click', () => setToolbarOpen(false));
    $('btn-sound').addEventListener('click', () => {
      const on = GCT.audio.toggle();
      updateSoundUI();
      showToast(on ? `正在播放：${GCT.audio.getCurrentTrack().name}` : '已关闭音乐与音效');
    });

    // Toolbar row 1
    $('btn-rotate').addEventListener('click', () => {
      state.autoRotate = !state.autoRotate;
      if (engine) engine.setAutoRotate(state.autoRotate);
      const b = $('btn-rotate');
      b.textContent = state.autoRotate ? '❚❚' : '▶';
      b.setAttribute('aria-label', state.autoRotate ? '暂停自动旋转' : '继续自动旋转');
    });

    $('btn-replay').addEventListener('click', () => {
      if (engine) engine.replayIntro();
    });

    $('btn-mode').addEventListener('click', () => {
      if (engine) engine.setNebulaMode(!engine.isNebula);
    });

    $('btn-photo-fireworks').addEventListener('click', () => {
      if (!engine) return;
      setToolbarOpen(false);
      engine.startFireworksShow(state.blessing.fireworkText);
    });

    document.querySelectorAll('.theme-swatch').forEach((btn) => {
      btn.addEventListener('click', () => applyTheme(btn.dataset.themeId));
    });

    // Toolbar row 2
    $('btn-cam').addEventListener('click', async () => {
      const panel = $('gesture-panel');
      const dot = $('gesture-dot');
      if (!gestureCtrl) {
        gestureCtrl = new GCT.GestureController({
          onOpenPalm: () => engine && engine.setNebulaMode(true),
          onFist: () => engine && engine.setNebulaMode(false),
          onPinch: (nx, ny) => {
            if (!engine) return;
            if (engine.isNebula && engine.photoMeshes.length > 0) {
              engine.focusNearestPhoto();
            } else {
              engine.spawnBurstAtNDC(nx, ny);
            }
          },
          onOrbit: (dx) => engine && engine.orbitStep(dx),
          onFireworks: () => {
            if (!engine) return;
            setToolbarOpen(false);
            engine.startFireworksShow(state.blessing.fireworkText);
          }
        });
      }
      if (gestureCtrl.active) {
        gestureCtrl.stop();
        panel.classList.add('hidden');
        dot.classList.remove('is-on');
      } else {
        panel.classList.remove('hidden');
        panel.classList.remove('is-collapsed');
        const ok = await gestureCtrl.start();
        dot.classList.toggle('is-on', ok);
      }
    });

    $('btn-gesture-collapse').addEventListener('click', () => {
      const panel = $('gesture-panel');
      const collapsed = panel.classList.toggle('is-collapsed');
      $('btn-gesture-collapse').textContent = collapsed ? '展开' : '收起';
    });

    $('btn-gesture-close').addEventListener('click', () => {
      if (gestureCtrl) gestureCtrl.stop();
      $('gesture-panel').classList.add('hidden');
      $('gesture-dot').classList.remove('is-on');
    });

    $('btn-photos').addEventListener('click', () => {
      renderPhotoGrid();
      openModal('photo-modal');
    });

    $('photo-file-input').addEventListener('change', async (e) => {
      await handlePhotoUpload(e.target.files);
      e.target.value = '';
    });

    $('btn-photos-clear').addEventListener('click', async () => {
      const localCount = state.photos.filter((p) => !p.isPreset).length;
      if (localCount === 0) {
        if (state.photos.length > 0) showToast('预设照片请在 customize.js 中修改');
        return;
      }
      await GCT.photoStore.clear();
      state.photos = state.photos.filter((p) => p.isPreset);
      renderPhotoGrid();
      if (engine) engine.setPhotos(state.photos);
      showToast('已清空本地上传的照片');
    });

    $('btn-open-share').addEventListener('click', () => {
      renderPhotoGrid();
      openModal('share-modal');
    });

    $('btn-open-manage-shares').addEventListener('click', () => {
      renderSharesList();
      openModal('manage-shares-modal');
    });

    // Share Poster
    $('btn-generate-poster').addEventListener('click', async () => {
      const author = ($('input-share-author').value || '').trim();
      const posterCanvas = $('poster-canvas');
      await GCT.renderPoster(posterCanvas, {
        sourceCanvas: $('scene'),
        theme: GCT.THEMES[state.themeId],
        greeting: state.greeting,
        greetingSub: state.greetingSub,
        blessing: state.blessing,
        author,
        photos: state.photos
      });
      $('poster-preview-wrap').classList.remove('hidden');

      const url = GCT.buildShareUrl({
        themeId: state.themeId,
        greeting: state.greeting,
        greetingSub: state.greetingSub,
        blessing: state.blessing,
        author
      });
      state.shares.unshift({
        id: `sh_${Date.now()}`,
        greeting: state.greeting,
        themeId: state.themeId,
        author,
        url,
        createdAt: Date.now()
      });
      state.shares = state.shares.slice(0, 20);
      GCT.saveStorage(GCT.STORAGE_KEYS.shares, state.shares);
      showToast('专属圣诞海报已生成');
    });

    $('btn-download-poster').addEventListener('click', () => {
      const c = $('poster-canvas');
      const a = document.createElement('a');
      a.download = `galaxy-christmas-tree-${Date.now()}.png`;
      a.href = c.toDataURL('image/png');
      a.click();
    });

    $('btn-copy-share-link').addEventListener('click', () => {
      const author = ($('input-share-author').value || '').trim();
      const url = GCT.buildShareUrl({
        themeId: state.themeId,
        greeting: state.greeting,
        greetingSub: state.greetingSub,
        blessing: state.blessing,
        author
      });
      copyText(url, '专属分享链接已复制');
    });

    // Blessing Editor
    $('btn-blessing').addEventListener('click', () => {
      $('input-blessing-to').value = state.blessing.to || '';
      $('input-blessing-body').value = state.blessing.body || '';
      $('input-blessing-sender').value = state.blessing.sender || '';
      $('input-blessing-firework').value = state.blessing.fireworkText || '';
      openModal('blessing-modal');
    });

    $('btn-blessing-save').addEventListener('click', () => {
      state.blessing = {
        to: $('input-blessing-to').value.trim(),
        body: $('input-blessing-body').value,
        sender: $('input-blessing-sender').value.trim(),
        fireworkText: $('input-blessing-firework').value.trim() || '圣诞快乐'
      };
      GCT.saveStorage(GCT.STORAGE_KEYS.blessing, state.blessing);
      closeModal('blessing-modal');
      playBlessingTypewriter();
    });

    $('btn-blessing-reset').addEventListener('click', () => {
      state.blessing = Object.assign({}, GCT.DEFAULT_BLESSING);
      GCT.saveStorage(GCT.STORAGE_KEYS.blessing, state.blessing);
      $('input-blessing-to').value = state.blessing.to;
      $('input-blessing-body').value = state.blessing.body;
      $('input-blessing-sender').value = state.blessing.sender;
      $('input-blessing-firework').value = state.blessing.fireworkText;
      showToast('已恢复默认祝福语');
    });

    $('btn-reset').addEventListener('click', () => {
      if (engine) engine.resetCamera();
      showToast('已重置视角', 1300);
    });

    $('btn-landscape').addEventListener('click', () => {
      state.landscape = !state.landscape;
      document.body.classList.toggle('landscape-preview', state.landscape);
      $('btn-landscape').classList.toggle('is-active', state.landscape);
      setTimeout(() => engine && engine.resize(), 120);
    });

    $('btn-full').addEventListener('click', toggleFullscreen);

    $('btn-music-next').addEventListener('click', () => {
      const track = GCT.audio.nextTrack();
      if (!GCT.audio.enabled) GCT.audio.toggle();
      updateSoundUI();
      showToast(`正在播放：${track.name}`);
    });

    // Modal close buttons & backdrop click
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
    });
    document.querySelectorAll('.modal-backdrop').forEach((bd) => {
      bd.addEventListener('click', (e) => {
        if (e.target === bd) bd.classList.add('hidden');
      });
    });

    // Keyboard shortcuts matching reference
    window.addEventListener('keydown', (e) => {
      const tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || e.target.isContentEditable) return;

      switch (e.key.toLowerCase()) {
        case ' ':
          e.preventDefault();
          $('btn-rotate').click();
          break;
        case 'i':
          $('btn-replay').click();
          break;
        case 'x':
          $('btn-mode').click();
          break;
        case 'r':
          $('btn-reset').click();
          break;
        case 'f':
          toggleFullscreen();
          break;
        case 'h':
          setToolbarOpen(!state.toolbarOpen);
          break;
        case 'm':
          $('btn-sound').click();
          break;
        case 'n':
          $('btn-music-next').click();
          break;
        case 'g':
          $('btn-photos').click();
          break;
        case 'escape':
          document.querySelectorAll('.modal-backdrop').forEach((m) => m.classList.add('hidden'));
          if (engine) engine.unfocusPhoto();
          break;
      }
    });

    updateSoundUI();
  }

  async function initEngine() {
    if (engine) return;
    const canvas = $('scene');
    try {
      engine = new GCT.GalaxyTreeEngine(canvas, {
        onIntroStart: () => {
          $('greeting-wrap').classList.add('is-hidden');
        },
        onIntroEnd: () => {
          if (!engine.isNebula) $('greeting-wrap').classList.remove('is-hidden');
        },
        onModeChange: (isNebula) => {
          const btn = $('btn-mode');
          btn.textContent = isNebula ? '聚合成树' : '星云散开';
          btn.classList.toggle('is-active', isNebula);
          $('greeting-wrap').classList.toggle('is-hidden', isNebula);
        },
        onPhotoFocusChange: (focused) => {
          $('photo-focus-pill').classList.toggle('hidden', !focused);
        },
        onFireworksStart: () => {
          $('greeting-wrap').classList.add('is-hidden');
        },
        onFireworksEnd: () => {
          if (!engine.isNebula) $('greeting-wrap').classList.remove('is-hidden');
        }
      });

      applyTheme(state.themeId, true);

      // Combine preset online photos (from customize.js) + saved local photos (from IndexedDB)
      const presetRecords = (GCT.PRESET_PHOTOS || []).map((url, i) => ({
        id: `preset_${i}`,
        name: `预设照片 ${i + 1}`,
        dataUrl: url,
        isPreset: true,
        createdAt: i
      }));
      const localRecords = await GCT.photoStore.list();
      state.photos = presetRecords.concat(localRecords).slice(0, GCT.MAX_PHOTOS);
      if (state.photos.length > 0) engine.setPhotos(state.photos);

      if (shared) {
        showToast('已打开专属分享圣诞树 🎄', 2600);
        setTimeout(() => playBlessingTypewriter(), 3200);
      } else if (GCT.AUTO_SHOW_BLESSING) {
        setTimeout(() => playBlessingTypewriter(), 3000);
      }
    } catch (err) {
      $('fatal-error').classList.remove('hidden');
      $('fatal-error-msg').textContent = err?.message || String(err);
    }
  }

  bindUI();

  if (window.GCT_THREE) {
    initEngine();
  } else {
    window.addEventListener('gct-three-ready', initEngine, { once: true });
    window.addEventListener('gct-three-error', (e) => {
      $('fatal-error').classList.remove('hidden');
      $('fatal-error-msg').textContent =
        '加载 Three.js r170 失败，请检查网络连接（cdn.jsdelivr.net）后刷新重试。' +
        (e.detail ? ` (${e.detail.message || e.detail})` : '');
    }, { once: true });
  }
})();
