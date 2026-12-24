/* Configuration, Themes, Tracks, Persistence & Share URL Encoding */
(function () {
  const GCT = (window.GCT = window.GCT || {});

  GCT.MAX_PHOTOS = 25;
  GCT.STORAGE_KEYS = {
    theme: 'gct_theme_v1',
    greeting: 'gct_greeting_v1',
    greetingSub: 'gct_greeting_sub_v1',
    blessing: 'gct_blessing_v1',
    shares: 'gct_shares_v1',
    track: 'gct_track_v1',
    customVersion: 'gct_custom_ver_v1'
  };

  const custom = window.GCT_CUSTOM || {};
  GCT.CUSTOM_VERSION = Number(custom.configVersion || 1);
  GCT.DEFAULT_THEME = custom.defaultTheme || 'classic';
  GCT.AUTO_SHOW_BLESSING = Boolean(custom.autoShowBlessing);
  GCT.POLAROID_CAPTION =
    typeof custom.polaroidCaption === 'string' && custom.polaroidCaption.trim()
      ? custom.polaroidCaption.trim()
      : 'Merry Christmas Rachel';
  GCT.PRESET_PHOTOS = Array.isArray(custom.presetPhotos)
    ? custom.presetPhotos.filter((p) => typeof p === 'string' && p.trim().length > 0)
    : [];

  GCT.DEFAULT_GREETING =
    typeof custom.greeting === 'string' && custom.greeting.trim()
      ? custom.greeting.trim()
      : 'Merry Christmas Rachel';

  GCT.DEFAULT_GREETING_SUB =
    typeof custom.greetingSub === 'string'
      ? custom.greetingSub.trim()
      : '希望你快乐 不止圣诞';

  GCT.DEFAULT_BLESSING = {
    to: custom.blessing?.to ?? 'TO: Rachel',
    body:
      custom.blessing?.body ??
      [
        '圣诞快乐！',
        '希望你快乐，不止圣诞。',
        '但愿这个冬天，爱与好运同在，',
        '在无法预料的未来里，',
        '我们平安就好。',
        '祝眉目舒展，顺问冬安。'
      ].join('\n'),
    sender: custom.blessing?.sender ?? '',
    fireworkText: custom.blessing?.fireworkText ?? '圣诞快乐'
  };

  GCT.TRACKS =
    Array.isArray(custom.tracks) && custom.tracks.length > 0
      ? custom.tracks
      : [
          { id: 'sendMyHeart', name: '💌 Send My Heart With a Kiss', src: '' },
          { id: 'onlyGirl', name: '🌹 Only Girl', src: '' }
        ];

  // Four meticulously tuned palettes matching the reference visuals
  GCT.THEMES = {
    classic: {
      id: 'classic',
      label: '经典绿金',
      bgHex: '#020105',
      treePrimary: ['#0e5c2c', '#1c8542', '#3aa856', '#72cc76'],
      treeRibbonEdge: ['#f5e0a8', '#e6bd6a', '#c9e0a6'],
      treeCore: ['#0a381d', '#14542d', '#5c4e24'],
      garland: ['#fff0c2', '#f0bf62', '#d4f0a8'],
      ornaments: ['#e84a3c', '#f5bc56', '#fff2cc', '#e87e38', '#42c972', '#ff705c'],
      galaxyInner: ['#f5dc9c', '#d9aa4e', '#5ca864'],
      galaxyOuter: ['#b08a3e', '#266938', '#735f2c', '#3d7d45'],
      starColor: '#ffeeb8',
      starGlow: '#f2bd5c',
      sparkleTint: ['#fff0b8', '#f5c258', '#6ee898', '#ff7d6b', '#88dfff'],
      snowTint: '#dcebff',
      bokehColors: ['#997c3d', '#2e6e40', '#bfa46b'],
      fireworkColors: ['#ffd875', '#ff6e59', '#7ef2a6', '#fff2c9', '#ff9b59', '#88e8ff'],
      bloomStrength: 0.56,
      posterBg: ['#060c09', '#09070d', '#14120c'],
      posterAccent: '#f2d590'
    },
    pinkGold: {
      id: 'pinkGold',
      label: '粉金星河',
      bgHex: '#040106',
      treePrimary: ['#a83260', '#d95889', '#f28cb3', '#ffc2d9'],
      treeRibbonEdge: ['#ffe8d6', '#f2bd88', '#f5a6c7'],
      treeCore: ['#4d1430', '#7d284d', '#99644d'],
      garland: ['#fff0db', '#f5be84', '#ffa8cd'],
      ornaments: ['#fff0d6', '#f5ba6e', '#f5568d', '#ff9ec4', '#f28366', '#cc80f2'],
      galaxyInner: ['#ffe6c7', '#f09ebb', '#e6b275'],
      galaxyOuter: ['#a84c77', '#b57b51', '#692447', '#bf6b8c'],
      starColor: '#ffebd9',
      starGlow: '#f28fb0',
      sparkleTint: ['#ffebd6', '#ff8fb8', '#ffbe78', '#d99eff', '#ffffff'],
      snowTint: '#ffe8f0',
      bokehColors: ['#a65674', '#b0875a', '#80345c'],
      fireworkColors: ['#ffadc8', '#ffe1a8', '#fff5eb', '#f57aa8', '#e0a8ff', '#ffd099'],
      bloomStrength: 0.58,
      posterBg: ['#140810', '#0a050d', '#1a0c12'],
      posterAccent: '#ffc2d4'
    },
    iceBlue: {
      id: 'iceBlue',
      label: '冰蓝极光',
      bgHex: '#010308',
      treePrimary: ['#0e4f7a', '#1d82b5', '#4cb8e6', '#9ce6ff'],
      treeRibbonEdge: ['#e6f8ff', '#8cd9f5', '#9cf2d6'],
      treeCore: ['#082842', '#0f476b', '#176b70'],
      garland: ['#f0fbff', '#8cdfff', '#75f2cb'],
      ornaments: ['#f2fcff', '#6cd4ff', '#f2c46d', '#4ce0ba', '#78a6ff', '#b0eeff'],
      galaxyInner: ['#d9f6ff', '#5ec7f0', '#69e6c9'],
      galaxyOuter: ['#1f6aa3', '#369cb0', '#123666', '#3d8bc9'],
      starColor: '#ebfbff',
      starGlow: '#5cc8f5',
      sparkleTint: ['#ffffff', '#6edbff', '#6ef0cc', '#ffd985', '#99b8ff'],
      snowTint: '#d4f2ff',
      bokehColors: ['#317da3', '#389c8a', '#3c5ea6'],
      fireworkColors: ['#8ee8ff', '#7dffdf', '#ffffff', '#ffd985', '#9cb8ff', '#5cc4ff'],
      bloomStrength: 0.57,
      posterBg: ['#040d18', '#03060f', '#071420'],
      posterAccent: '#a8ebff'
    },
    violetNebula: {
      id: 'violetNebula',
      label: '紫罗兰星云',
      bgHex: '#030108',
      treePrimary: ['#4e1d8a', '#7d3bbf', '#ad6ce6', '#daa8ff'],
      treeRibbonEdge: ['#f8e3ff', '#df88f5', '#f2c484'],
      treeCore: ['#240c47', '#4a1a70', '#732964'],
      garland: ['#fbeaff', '#d682ff', '#f5c78c'],
      ornaments: ['#f5d9ff', '#eb6bc4', '#f2bc6d', '#9e70ff', '#66d9f5', '#de8cff'],
      galaxyInner: ['#f0d6ff', '#b870eb', '#eb73c4'],
      galaxyOuter: ['#5e2699', '#9c3b82', '#341a75', '#823db0'],
      starColor: '#f7e6ff',
      starGlow: '#bb66f5',
      sparkleTint: ['#ffffff', '#d682ff', '#ff73c9', '#73dcff', '#ffd68c'],
      snowTint: '#edd9ff',
      bokehColors: ['#7838a6', '#9e407d', '#545ca8'],
      fireworkColors: ['#e099ff', '#ff8cd4', '#9ce6ff', '#ffe099', '#b38aff', '#ffffff'],
      bloomStrength: 0.6,
      posterBg: ['#10051c', '#07030e', '#170720'],
      posterAccent: '#e0b4ff'
    }
  };

  GCT.THEME_ORDER = ['classic', 'pinkGold', 'iceBlue', 'violetNebula'];

  // Safe localStorage wrappers
  GCT.loadStorage = function (key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  };

  GCT.saveStorage = function (key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {}
  };

  // UTF-8 safe Base64URL encoding for hash sharing
  GCT.encodeSharePayload = function (obj) {
    const json = JSON.stringify(obj);
    const bytes = new TextEncoder().encode(json);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  };

  GCT.decodeSharePayload = function (str) {
    try {
      const pad = str.replace(/-/g, '+').replace(/_/g, '/');
      const padded = pad + '='.repeat((4 - (pad.length % 4)) % 4);
      const bin = atob(padded);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return JSON.parse(new TextDecoder().decode(bytes));
    } catch (_) {
      return null;
    }
  };

  GCT.readShareFromUrl = function () {
    const hash = location.hash || '';
    const match = hash.match(/s=([A-Za-z0-9\-_]+)/);
    if (!match) return null;
    return GCT.decodeSharePayload(match[1]);
  };

  // IndexedDB store for up to 25 personal photos
  const DB_NAME = 'gct_photos_db_v1';
  const STORE_NAME = 'photos';

  function openPhotoDB() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) {
        reject(new Error('IndexedDB unavailable'));
        return;
      }
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  GCT.photoStore = {
    async list() {
      try {
        const db = await openPhotoDB();
        return await new Promise((resolve, reject) => {
          const tx = db.transaction(STORE_NAME, 'readonly');
          const req = tx.objectStore(STORE_NAME).getAll();
          req.onsuccess = () => resolve((req.result || []).sort((a, b) => a.createdAt - b.createdAt));
          req.onerror = () => reject(req.error);
        });
      } catch (_) {
        return [];
      }
    },
    async add(record) {
      try {
        const db = await openPhotoDB();
        await new Promise((resolve, reject) => {
          const tx = db.transaction(STORE_NAME, 'readwrite');
          tx.objectStore(STORE_NAME).put(record);
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        });
      } catch (_) {}
    },
    async remove(id) {
      try {
        const db = await openPhotoDB();
        await new Promise((resolve, reject) => {
          const tx = db.transaction(STORE_NAME, 'readwrite');
          tx.objectStore(STORE_NAME).delete(id);
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        });
      } catch (_) {}
    },
    async clear() {
      try {
        const db = await openPhotoDB();
        await new Promise((resolve, reject) => {
          const tx = db.transaction(STORE_NAME, 'readwrite');
          tx.objectStore(STORE_NAME).clear();
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        });
      } catch (_) {}
    }
  };
})();
