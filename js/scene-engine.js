/* Three.js r170 Galaxy Christmas Tree Particle Engine + Fireworks + Photo Ring */
(function () {
  const GCT = (window.GCT = window.GCT || {});

  // Shared custom vertex shader for tree particles (handles intro spiral growth + tree<->nebula morph + twinkling)
  const TREE_VERT = `
    attribute vec3 aNebulaPos;
    attribute vec3 aIntroPos;
    attribute vec3 aColor;
    attribute float aSize;
    attribute float aPhase;
    attribute float aDelay;
    attribute float aKind; // 0=drape, 1=core, 2=garland, 3=ornament

    uniform float uTime;
    uniform float uIntro;
    uniform float uMorph;
    uniform float uPixelRatio;

    varying vec3 vColor;
    varying float vTwinkle;
    varying float vKind;
    varying float vAlpha;

    void main() {
      // Staggered smooth bottom-to-top spiral assembly during intro
      float localIntro = clamp((uIntro - aDelay * 0.68) / 0.34, 0.0, 1.0);
      float easedIntro = 1.0 - pow(1.0 - localIntro, 3.0);

      vec3 treePos = mix(aIntroPos, position, easedIntro);

      // Gentle breathing swirl around Y when assembling
      float swirlAngle = (1.0 - easedIntro) * 3.8;
      float cs = cos(swirlAngle);
      float sn = sin(swirlAngle);
      treePos.xz = mat2(cs, -sn, sn, cs) * treePos.xz;

      // Subtle living shimmer drift
      float breathe = sin(uTime * 0.9 + aPhase * 6.2831) * 0.032;
      treePos.y += breathe * (aKind < 2.5 ? 1.0 : 0.45);

      // Smooth morph to 3D nebula galaxy with slight orbital swirl
      float m = smoothstep(0.0, 1.0, uMorph);
      float morphSwirl = sin(m * 3.14159) * 1.4;
      vec3 neb = aNebulaPos;
      float nAngle = uTime * 0.08 + morphSwirl * 0.35;
      float ncs = cos(nAngle);
      float nsn = sin(nAngle);
      neb.xz = mat2(ncs, -nsn, nsn, ncs) * neb.xz;

      vec3 finalPos = mix(treePos, neb, m);

      vec4 mvPosition = modelViewMatrix * vec4(finalPos, 1.0);
      gl_Position = projectionMatrix * mvPosition;

      float twSpeed = aKind > 2.5 ? 1.7 : (aKind > 1.5 ? 2.8 : 2.1);
      float tw = 0.62 + 0.38 * sin(uTime * twSpeed + aPhase * 28.0);
      float sparkPop = pow(max(0.0, sin(uTime * (twSpeed * 1.35) + aPhase * 52.0)), 14.0);

      float baseSize = aSize * (0.88 + 0.24 * tw + sparkPop * 0.55);
      // Intro starts tiny and blossoms bright
      baseSize *= mix(0.45, 1.0, easedIntro);
      // Slightly larger glowing starfield in nebula mode
      baseSize *= mix(1.0, 1.18, m);

      float dist = max(2.2, -mvPosition.z);
      gl_PointSize = clamp(baseSize * uPixelRatio * (230.0 / dist), 1.3, aKind > 2.5 ? 28.0 : 18.0);

      vColor = aColor * (0.76 + 0.28 * tw + sparkPop * 0.45);
      vTwinkle = tw;
      vKind = aKind;
      vAlpha = clamp(0.16 + easedIntro * 0.84, 0.0, 1.0);
    }
  `;

  const TREE_FRAG = `
    uniform sampler2D uMap;
    varying vec3 vColor;
    varying float vTwinkle;
    varying float vKind;
    varying float vAlpha;

    void main() {
      float d = length(gl_PointCoord - vec2(0.5));
      if (d > 0.5) discard;
      vec4 tex = texture2D(uMap, gl_PointCoord);
      if (tex.a < 0.03) discard;
      float radialMask = smoothstep(0.5, 0.36, d);
      float energy = vKind > 2.5 ? 1.08 : (vKind > 1.5 ? 0.85 : (vKind > 0.5 ? 0.34 : 0.58));
      vec3 col = vColor * tex.rgb * energy;
      float a = tex.a * radialMask * vAlpha * (vKind > 2.5 ? 0.94 : (vKind > 0.5 && vKind < 1.5 ? 0.56 : 0.85));
      gl_FragColor = vec4(col, a);
    }
  `;

  // Shared custom shader for galaxy river floor disk
  const GALAXY_VERT = `
    attribute vec3 aColor;
    attribute float aSize;
    attribute float aPhase;
    attribute float aRadius;

    uniform float uTime;
    uniform float uPixelRatio;
    uniform float uMorph;
    uniform float uIntro;

    varying vec3 vColor;
    varying float vAlpha;

    void main() {
      vec3 pos = position;
      // Gentle living wave across the star river
      pos.y += sin(aRadius * 0.7 - uTime * 0.85 + aPhase * 6.2831) * 0.08;
      // In nebula mode expand slightly outward and lower gently
      float m = smoothstep(0.0, 1.0, uMorph);
      pos.xz *= mix(1.0, 1.25, m);
      pos.y -= m * 1.4;

      vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
      gl_Position = projectionMatrix * mvPosition;

      float tw = 0.56 + 0.44 * sin(uTime * 2.2 + aPhase * 34.0);
      float glint = pow(max(0.0, sin(uTime * 3.1 + aPhase * 61.0)), 16.0);
      float dist = max(2.2, -mvPosition.z);
      gl_PointSize = clamp(aSize * (0.82 + 0.32 * tw + glint * 0.85) * uPixelRatio * (245.0 / dist), 1.4, 19.0);

      float edgeFade = smoothstep(19.5, 4.2, aRadius);
      float introBloom = 0.45 + 0.55 * clamp(uIntro * 1.4, 0.0, 1.0);
      vColor = aColor * (0.88 + 0.38 * tw + glint * 0.75);
      vAlpha = clamp((0.34 + 0.66 * edgeFade) * introBloom * (1.0 - m * 0.25), 0.0, 1.0);
    }
  `;

  const GALAXY_FRAG = `
    uniform sampler2D uMap;
    varying vec3 vColor;
    varying float vAlpha;

    void main() {
      float d = length(gl_PointCoord - vec2(0.5));
      if (d > 0.5) discard;
      vec4 tex = texture2D(uMap, gl_PointCoord);
      if (tex.a < 0.03) discard;
      float radialMask = smoothstep(0.5, 0.36, d);
      gl_FragColor = vec4(vColor * tex.rgb * 0.68, tex.a * radialMask * vAlpha * 0.88);
    }
  `;

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function hexToRgbArray(THREE, list) {
    return list.map((h) => new THREE.Color(h));
  }

  function easeInOutCubic(x) {
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }

  class GalaxyTreeEngine {
    constructor(canvas, callbacks) {
      const { THREE, OrbitControls, EffectComposer, RenderPass, UnrealBloomPass, OutputPass } = window.GCT_THREE;
      this.THREE = THREE;
      this.canvas = canvas;
      this.callbacks = callbacks || {};

      this.theme = GCT.THEMES.classic;
      this.autoRotate = true;
      this.isNebula = false;
      this.targetMorph = 0;
      this.currentMorph = 0;
      this.introProgress = 0;
      this.introActive = true;
      this.introDuration = 2.6;
      this.time = 0;
      this.lastTs = performance.now();
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      // Responsive default camera framing (leaves crisp breathing room for two-line header)
      const initW = this.canvas.clientWidth || window.innerWidth;
      const initH = this.canvas.clientHeight || window.innerHeight;
      this.defaultCamPos = this._computeDefaultCamPos(initW, initH);
      this.defaultTarget = new THREE.Vector3(0, 0.42, 0);

      // Photo gallery state
      this.photoMeshes = [];
      this.focusedPhotoIndex = -1;
      this.photoDataList = [];
      this.raycaster = new THREE.Raycaster();
      this.pointerNDC = new THREE.Vector2();
      this.dragMoved = false;
      this.downPos = { x: 0, y: 0 };

      // Dynamic stardust burst particles
      this.burstParticles = [];
      // Fireworks state
      this.fwActive = false;
      this.fwQueue = [];
      this.fwShells = [];
      this.fwSparks = [];
      this.fwTextParticles = null;
      this.fwCountdownTimer = 0;
      this.fwCountdownStep = -1;
      // Shooting star timer
      this.shootingStars = [];
      this.nextShootAt = 2.6;

      this._initRenderer(EffectComposer, RenderPass, UnrealBloomPass, OutputPass);
      this._initControls(OrbitControls);
      this._initTextures();
      this._initSceneGroups();
      this._buildBackgroundStars();
      this._buildBokeh();
      this._buildSnowflakes();
      this._buildTreeParticles();
      this._buildGalaxyDisk();
      this._buildBaseCore();
      this._buildTopperStar();
      this._buildBurstPool();
      this._buildFireworkPool();
      this._bindEvents();

      this.applyTheme(this.theme.id, true);
      this.replayIntro();
      this._animate();
    }

    _computeDefaultCamPos(w, h) {
      const THREE = this.THREE;
      const aspect = (w || 1) / Math.max(1, h || 1);
      // On narrow mobile portrait viewports, pull back slightly so the full tree skirt & galaxy river fit comfortably
      const z =
        aspect < 0.82
          ? Math.min(25.2, Math.max(18.8, 18.8 * (0.82 / Math.max(0.44, aspect)) * 0.86))
          : 18.8;
      const y = aspect < 0.65 ? 1.6 : 1.45;
      return new THREE.Vector3(0, y, z);
    }

    _initRenderer(EffectComposer, RenderPass, UnrealBloomPass, OutputPass) {
      const THREE = this.THREE;
      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color('#020105');
      this.scene.fog = new THREE.FogExp2('#020105', 0.012);

      const w = this.canvas.clientWidth || window.innerWidth;
      const h = this.canvas.clientHeight || window.innerHeight;

      this.camera = new THREE.PerspectiveCamera(44, w / h, 0.1, 180);
      this.camera.position.copy(this.defaultCamPos);

      this.renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        antialias: true,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: true // needed for high-res poster snapshot
      });
      this.renderer.setPixelRatio(this.dpr);
      this.renderer.setSize(w, h, false);
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 0.96;

      // Selective crisp bloom: only bright highlights & topper star glow softly on pure black sky
      this.composer = null;
      this.bloomPass = null;
      try {
        this.composer = new EffectComposer(this.renderer);
        this.composer.setPixelRatio(this.dpr);
        this.composer.setSize(w, h);
        this.composer.addPass(new RenderPass(this.scene, this.camera));
        this.bloomPass = new UnrealBloomPass(
          new THREE.Vector2(w, h),
          0.56,
          0.44,
          0.46
        );
        this.composer.addPass(this.bloomPass);
        this.composer.addPass(new OutputPass());
      } catch (_) {
        this.composer = null;
      }
    }

    _initControls(OrbitControls) {
      this.controls = new OrbitControls(this.camera, this.canvas);
      this.controls.target.copy(this.defaultTarget);
      this.controls.enableDamping = true;
      this.controls.dampingFactor = 0.055;
      this.controls.enablePan = false;
      this.controls.minDistance = 5.2;
      this.controls.maxDistance = 30.0;
      this.controls.minPolarAngle = 0.35;
      this.controls.maxPolarAngle = Math.PI * 0.54;
      this.controls.autoRotate = true;
      this.controls.autoRotateSpeed = 0.55;
      this.controls.update();
    }

    _initTextures() {
      const THREE = this.THREE;
      this.texGlow = GCT.createGlowTexture(THREE);
      this.texBokeh = GCT.createBokehTexture(THREE);
      this.texStarFlare = GCT.createStarFlareTexture(THREE);
      this.texSnow = [
        GCT.createSnowflakeTexture(THREE, 0),
        GCT.createSnowflakeTexture(THREE, 1),
        GCT.createSnowflakeTexture(THREE, 2)
      ];
    }

    _initSceneGroups() {
      const THREE = this.THREE;
      this.treeGroup = new THREE.Group();
      this.scene.add(this.treeGroup);

      this.photoGroup = new THREE.Group();
      this.scene.add(this.photoGroup);

      this.fxGroup = new THREE.Group();
      this.scene.add(this.fxGroup);
    }

    _buildBackgroundStars() {
      const THREE = this.THREE;
      const count = 2200;
      const pos = new Float32Array(count * 3);
      const col = new Float32Array(count * 3);
      const cWarm = new THREE.Color('#fff2d6');
      const cCool = new THREE.Color('#cde6ff');
      const cGold = new THREE.Color('#ffd896');

      for (let i = 0; i < count; i++) {
        const r = 28 + Math.random() * 64;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        pos[i * 3 + 1] = r * Math.cos(phi) * 0.78 + 4;
        pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

        const c = Math.random() < 0.5 ? cWarm : Math.random() < 0.7 ? cGold : cCool;
        const b = 0.35 + Math.random() * 0.65;
        col[i * 3] = c.r * b;
        col[i * 3 + 1] = c.g * b;
        col[i * 3 + 2] = c.b * b;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
      const mat = new THREE.PointsMaterial({
        size: 0.24,
        map: this.texGlow,
        vertexColors: true,
        transparent: true,
        opacity: 0.78,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      this.bgStars = new THREE.Points(geo, mat);
      this.scene.add(this.bgStars);
    }

    _buildBokeh() {
      const THREE = this.THREE;
      this.bokehSprites = [];
      const group = new THREE.Group();
      for (let i = 0; i < 42; i++) {
        const mat = new THREE.SpriteMaterial({
          map: this.texBokeh,
          color: '#997c3d',
          transparent: true,
          opacity: 0.04 + Math.random() * 0.06,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        const sp = new THREE.Sprite(mat);
        const side = Math.random() < 0.5 ? -1 : 1;
        sp.position.set(
          side * (3.2 + Math.random() * 14.5),
          -2.5 + Math.random() * 12.0,
          -6.0 - Math.random() * 18.0
        );
        const scale = 0.8 + Math.random() * 2.1;
        sp.scale.set(scale, scale, 1);
        sp.userData = {
          baseY: sp.position.y,
          speed: 0.25 + Math.random() * 0.45,
          phase: Math.random() * Math.PI * 2
        };
        group.add(sp);
        this.bokehSprites.push(sp);
      }
      this.scene.add(group);
    }

    _buildSnowflakes() {
      const THREE = this.THREE;
      this.snowflakes = [];
      const group = new THREE.Group();
      for (let i = 0; i < 95; i++) {
        const tex = this.texSnow[i % this.texSnow.length];
        const isHeroCrystal = i < 20;
        const mat = new THREE.SpriteMaterial({
          map: tex,
          color: '#e8f3ff',
          transparent: true,
          opacity: isHeroCrystal ? 0.24 + Math.random() * 0.22 : 0.14 + Math.random() * 0.18,
          depthWrite: false,
          blending: THREE.AdditiveBlending
        });
        const sp = new THREE.Sprite(mat);
        const scale = isHeroCrystal ? 0.55 + Math.random() * 0.9 : 0.22 + Math.random() * 0.34;
        sp.scale.set(scale, scale, 1);
        sp.position.set(
          (Math.random() - 0.5) * 26,
          -5 + Math.random() * 18,
          -8 + Math.random() * 19
        );
        sp.material.rotation = Math.random() * Math.PI * 2;
        sp.userData = {
          fallSpeed: isHeroCrystal ? 0.22 + Math.random() * 0.28 : 0.35 + Math.random() * 0.42,
          swaySpeed: 0.4 + Math.random() * 0.65,
          swayAmp: 0.22 + Math.random() * 0.45,
          rotSpeed: (Math.random() - 0.5) * 0.28,
          baseX: sp.position.x,
          phase: Math.random() * Math.PI * 2
        };
        group.add(sp);
        this.snowflakes.push(sp);
      }
      this.snowGroup = group;
      this.scene.add(group);
    }

    // Sculpted Double-Helix Drape Ribbons + Core Foliage + Fairy Garland + Ornaments
    _buildTreeParticles() {
      const THREE = this.THREE;
      const drapeCount = 15200;
      const coreCount = 5200;
      const garlandCount = 3000;
      const ornamentCount = 460;
      const total = drapeCount + coreCount + garlandCount + ornamentCount;

      const treePos = new Float32Array(total * 3);
      const nebPos = new Float32Array(total * 3);
      const introPos = new Float32Array(total * 3);
      const colors = new Float32Array(total * 3);
      const sizes = new Float32Array(total);
      const phases = new Float32Array(total);
      const delays = new Float32Array(total);
      const kinds = new Float32Array(total);
      const colorRole = new Uint8Array(total); // 0=primary, 1=edge, 2=core, 3=garland, 4=ornament

      const treeHeight = 7.9;
      const baseY = -3.85;
      const turns = 5.4;

      function outerRadius(t) {
        // Classic graceful flared spruce cone silhouette
        const flare = Math.pow(1 - t, 1.08);
        return Math.max(0.05, 3.25 * flare + Math.pow(1 - t, 3.6) * 0.3);
      }

      function fillNebula(idx) {
        const arm = idx % 5;
        const dist = 1.6 + Math.pow(Math.random(), 0.72) * 10.6;
        const angle = (arm * Math.PI * 2) / 5 + dist * 0.42 + (Math.random() - 0.5) * 1.15;
        const ySpread = (Math.random() - 0.5) * (3.6 + (12.2 - dist) * 0.38);
        nebPos[idx * 3] = Math.cos(angle) * dist;
        nebPos[idx * 3 + 1] = ySpread + 0.2;
        nebPos[idx * 3 + 2] = Math.sin(angle) * dist;
      }

      function fillIntro(idx, t) {
        const r = 0.2 + Math.pow(Math.random(), 0.65) * 4.8 * (1 - t * 0.45);
        const a = Math.random() * Math.PI * 2;
        introPos[idx * 3] = Math.cos(a) * r;
        introPos[idx * 3 + 1] = baseY - 0.25 + (Math.random() - 0.5) * 0.35;
        introPos[idx * 3 + 2] = Math.sin(a) * r;
      }

      let cursor = 0;

      // 1. Sculpted spiral bough ribbons (crisp luminous lower lips with rich dark negative space between wraps)
      for (let i = 0; i < drapeCount; i++, cursor++) {
        // Slight bias toward lower skirt where surface area is wider
        const u = Math.pow(Math.random(), 0.85);
        const strand = i % 5 === 0 ? 0.5 : 0.0; // delicate secondary drape tucked behind
        const angle = u * turns * Math.PI * 2 + strand * Math.PI * 2;

        // Cross-section of draped ribbon: dense crisp lip at bottom, feathering gently upward
        const lipRand = Math.pow(Math.random(), 2.35);
        const yScallop = Math.sin(angle * 2.0) * 0.13 * (1 - u * 0.72);
        const y = baseY + u * treeHeight + lipRand * 0.42 * (1 - u * 0.42) + yScallop;
        const t = Math.min(0.995, Math.max(0, (y - baseY) / treeHeight));
        const maxR = outerRadius(t);

        // Concentrate near the ribbon outer ridge for crisp sculptural silhouette
        const edgeTight = Math.pow(Math.random(), 2.5);
        const radial = maxR * (0.8 + (1 - edgeTight) * 0.24) + (Math.random() - 0.5) * 0.16;
        const jitterAngle = (Math.random() - 0.5) * (0.32 + (1 - t) * 0.14);

        const finalA = angle + jitterAngle;
        treePos[cursor * 3] = Math.cos(finalA) * radial;
        treePos[cursor * 3 + 1] = y;
        treePos[cursor * 3 + 2] = Math.sin(finalA) * radial;

        fillNebula(cursor);
        fillIntro(cursor, t);

        const isLip = lipRand < 0.24 && edgeTight < 0.35;
        colorRole[cursor] = isLip ? 1 : 0;
        sizes[cursor] = isLip ? 0.08 + Math.random() * 0.095 : 0.06 + Math.random() * 0.075;
        phases[cursor] = Math.random();
        delays[cursor] = t;
        kinds[cursor] = 0;
      }

      // 2. Inner volumetric foliage dust
      for (let i = 0; i < coreCount; i++, cursor++) {
        const t = Math.pow(Math.random(), 1.15);
        const maxR = outerRadius(t);
        const r = maxR * Math.pow(Math.random(), 0.75) * 0.92;
        const a = Math.random() * Math.PI * 2;
        const y = baseY + t * treeHeight + (Math.random() - 0.5) * 0.18;

        treePos[cursor * 3] = Math.cos(a) * r;
        treePos[cursor * 3 + 1] = y;
        treePos[cursor * 3 + 2] = Math.sin(a) * r;

        fillNebula(cursor);
        fillIntro(cursor, t);

        colorRole[cursor] = 2;
        sizes[cursor] = 0.06 + Math.random() * 0.09;
        phases[cursor] = Math.random();
        delays[cursor] = t;
        kinds[cursor] = 1;
      }

      // 3. Bright spiraling fairy-light garlands
      for (let i = 0; i < garlandCount; i++, cursor++) {
        const strandOffset = i % 2 === 0 ? 0 : Math.PI;
        const t = i / garlandCount;
        const angle = t * turns * Math.PI * 2 + strandOffset;
        const droop = Math.sin(angle * 3.0) * 0.08 * (1 - t);
        const r = outerRadius(t) * (1.03 + (Math.random() - 0.5) * 0.045);
        const y = baseY + t * treeHeight + droop + (Math.random() - 0.5) * 0.11;

        treePos[cursor * 3] = Math.cos(angle) * r;
        treePos[cursor * 3 + 1] = y;
        treePos[cursor * 3 + 2] = Math.sin(angle) * r;

        fillNebula(cursor);
        fillIntro(cursor, t);

        colorRole[cursor] = 3;
        sizes[cursor] = 0.095 + Math.random() * 0.14;
        phases[cursor] = Math.random();
        delays[cursor] = t;
        kinds[cursor] = 2;
      }

      // 4. Warm glowing ornament orbs scattered thoughtfully on spiral boughs
      for (let i = 0; i < ornamentCount; i++, cursor++) {
        const t = 0.03 + Math.pow(Math.random(), 1.1) * 0.89;
        const angle = t * turns * Math.PI * 2 + (Math.random() - 0.5) * 2.2;
        const r = outerRadius(t) * (0.66 + Math.random() * 0.42);
        const y = baseY + t * treeHeight + (Math.random() - 0.5) * 0.25;

        treePos[cursor * 3] = Math.cos(angle) * r;
        treePos[cursor * 3 + 1] = y;
        treePos[cursor * 3 + 2] = Math.sin(angle) * r;

        fillNebula(cursor);
        fillIntro(cursor, t);

        colorRole[cursor] = 4;
        sizes[cursor] = 0.19 + Math.random() * 0.18;
        phases[cursor] = Math.random();
        delays[cursor] = t;
        kinds[cursor] = 3;
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(treePos, 3));
      geo.setAttribute('aNebulaPos', new THREE.BufferAttribute(nebPos, 3));
      geo.setAttribute('aIntroPos', new THREE.BufferAttribute(introPos, 3));
      geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
      geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
      geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
      geo.setAttribute('aDelay', new THREE.BufferAttribute(delays, 1));
      geo.setAttribute('aKind', new THREE.BufferAttribute(kinds, 1));

      this.treeColorRole = colorRole;
      this.treeGeo = geo;
      this.treeMat = new THREE.ShaderMaterial({
        uniforms: {
          uMap: { value: this.texGlow },
          uTime: { value: 0 },
          uIntro: { value: 0 },
          uMorph: { value: 0 },
          uPixelRatio: { value: this.dpr }
        },
        vertexShader: TREE_VERT,
        fragmentShader: TREE_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });

      this.treePoints = new THREE.Points(geo, this.treeMat);
      this.treePoints.frustumCulled = false;
      this.treeGroup.add(this.treePoints);
    }

    // Wide swirling star-river galaxy floor beneath the tree
    _buildGalaxyDisk() {
      const THREE = this.THREE;
      const count = 14800;
      const pos = new Float32Array(count * 3);
      const col = new Float32Array(count * 3);
      const sizes = new Float32Array(count);
      const phases = new Float32Array(count);
      const radii = new Float32Array(count);
      const role = new Uint8Array(count); // 0=inner, 1=outer

      const arms = 4;
      for (let i = 0; i < count; i++) {
        const isMist = Math.random() < 0.45;
        const r = isMist
          ? 0.6 + Math.pow(Math.random(), 0.72) * 18.2
          : 0.45 + Math.pow(Math.random(), 0.85) * 15.8;
        const armAngle = ((i % arms) / arms) * Math.PI * 2;
        const twist = r * 0.44;
        const scatter = (isMist ? 1.5 : 0.68) * (0.4 + r * 0.08) * (Math.random() - 0.5) * 2.0;
        const angle = armAngle + twist + scatter;

        const y = -3.9 + (Math.random() - 0.5) * (isMist ? 0.95 : 0.46) * (0.4 + (1 - Math.min(1, r / 15)) * 0.8);

        pos[i * 3] = Math.cos(angle) * r;
        pos[i * 3 + 1] = y;
        pos[i * 3 + 2] = Math.sin(angle) * r;

        radii[i] = r;
        phases[i] = Math.random();
        sizes[i] = r < 4.5 ? 0.065 + Math.random() * 0.1 : 0.055 + Math.random() * 0.11;
        role[i] = r < 4.2 || Math.random() < 0.25 ? 0 : 1;
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
      geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
      geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
      geo.setAttribute('aRadius', new THREE.BufferAttribute(radii, 1));

      this.galaxyGeo = geo;
      this.galaxyRole = role;
      this.galaxyMat = new THREE.ShaderMaterial({
        uniforms: {
          uMap: { value: this.texGlow },
          uTime: { value: 0 },
          uPixelRatio: { value: this.dpr },
          uMorph: { value: 0 },
          uIntro: { value: 0 }
        },
        vertexShader: GALAXY_VERT,
        fragmentShader: GALAXY_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });

      this.galaxyPoints = new THREE.Points(geo, this.galaxyMat);
      this.galaxyPoints.frustumCulled = false;
      this.scene.add(this.galaxyPoints);
    }

    // Subtle glowing hearth core cluster at bottom center of tree
    _buildBaseCore() {
      const THREE = this.THREE;
      this.baseCoreGroup = new THREE.Group();
      this.baseCoreGroup.position.set(0, -3.72, 0.35);

      const glowMat = new THREE.SpriteMaterial({
        map: this.texGlow,
        color: '#f2bd5c',
        transparent: true,
        opacity: 0.42,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      this.baseCoreSprite = new THREE.Sprite(glowMat);
      this.baseCoreSprite.scale.set(1.55, 0.88, 1);
      this.baseCoreGroup.add(this.baseCoreSprite);

      // Delicate tiny twinkling core sparkles
      const count = 220;
      const pos = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const r = Math.pow(Math.random(), 1.45) * 0.92;
        const a = Math.random() * Math.PI * 2;
        pos[i * 3] = Math.cos(a) * r;
        pos[i * 3 + 1] = (Math.random() - 0.5) * 0.3;
        pos[i * 3 + 2] = Math.sin(a) * r * 0.72;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      this.baseCoreDotsMat = new THREE.PointsMaterial({
        size: 0.11,
        map: this.texGlow,
        color: '#ffe6a3',
        transparent: true,
        opacity: 0.45,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      this.baseCoreGroup.add(new THREE.Points(geo, this.baseCoreDotsMat));
      this.scene.add(this.baseCoreGroup);
    }

    // Faceted 3D 5-pointed star topper + radiant flare halo + colorful crown micro-sparkles
    _buildTopperStar() {
      const THREE = this.THREE;
      this.starGroup = new THREE.Group();
      this.starGroup.position.set(0, 4.46, 0);

      const starShape = new THREE.Shape();
      const spikes = 5;
      const outerR = 0.44;
      const innerR = 0.19;
      for (let i = 0; i < spikes * 2; i++) {
        const r = i % 2 === 0 ? outerR : innerR;
        const a = (i * Math.PI) / spikes - Math.PI / 2;
        const x = Math.cos(a) * r;
        const y = -Math.sin(a) * r;
        if (i === 0) starShape.moveTo(x, y);
        else starShape.lineTo(x, y);
      }
      starShape.closePath();

      const starGeo = new THREE.ExtrudeGeometry(starShape, {
        depth: 0.1,
        bevelEnabled: true,
        bevelThickness: 0.06,
        bevelSize: 0.04,
        bevelSegments: 2
      });
      starGeo.center();

      this.starMeshMat = new THREE.MeshBasicMaterial({
        color: '#ffeeb8'
      });
      this.starMesh = new THREE.Mesh(starGeo, this.starMeshMat);
      this.starGroup.add(this.starMesh);

      // Luminous crisp flare behind star (controlled so it never covers greeting text)
      this.starFlareMat = new THREE.SpriteMaterial({
        map: this.texStarFlare,
        color: '#f2bd5c',
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      this.starFlare = new THREE.Sprite(this.starFlareMat);
      this.starFlare.scale.set(1.95, 1.95, 1);
      this.starGroup.add(this.starFlare);

      // Delicate crown halo sparkles (gold, white, emerald, coral, ice accents)
      const count = 64;
      const pos = new Float32Array(count * 3);
      const col = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const r = 0.36 + Math.random() * 0.92;
        const theta = Math.random() * Math.PI * 2;
        const phi = (Math.random() - 0.5) * Math.PI * 0.85;
        pos[i * 3] = Math.cos(theta) * Math.cos(phi) * r;
        pos[i * 3 + 1] = Math.sin(phi) * r * 0.85;
        pos[i * 3 + 2] = Math.sin(theta) * Math.cos(phi) * r;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
      this.crownSparkleGeo = geo;
      this.crownSparkles = new THREE.Points(
        geo,
        new THREE.PointsMaterial({
          size: 0.14,
          map: this.texGlow,
          vertexColors: true,
          transparent: true,
          opacity: 0.88,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      this.starGroup.add(this.crownSparkles);

      this.scene.add(this.starGroup);
    }

    // Dynamic click stardust burst pool
    _buildBurstPool() {
      const THREE = this.THREE;
      const max = 700;
      const pos = new Float32Array(max * 3).fill(9999);
      const col = new Float32Array(max * 3);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
      this.burstGeo = geo;
      this.burstPoints = new THREE.Points(
        geo,
        new THREE.PointsMaterial({
          size: 0.24,
          map: this.texGlow,
          vertexColors: true,
          transparent: true,
          opacity: 0.95,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      this.burstPoints.frustumCulled = false;
      this.fxGroup.add(this.burstPoints);
      for (let i = 0; i < max; i++) {
        this.burstParticles.push({ active: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 1 });
      }
    }

    // Fireworks + countdown + custom text pool
    _buildFireworkPool() {
      const THREE = this.THREE;
      const max = 3800;
      const pos = new Float32Array(max * 3).fill(9999);
      const col = new Float32Array(max * 3);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
      this.fwGeo = geo;
      this.fwMaxSparks = max;
      this.fwPoints = new THREE.Points(
        geo,
        new THREE.PointsMaterial({
          size: 0.34,
          map: this.texGlow,
          vertexColors: true,
          transparent: true,
          opacity: 0.98,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      this.fwPoints.frustumCulled = false;
      this.fxGroup.add(this.fwPoints);
      for (let i = 0; i < max; i++) {
        this.fwSparks.push({ active: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 1, r: 1, g: 1, b: 1, gravity: 1.6, drag: 0.975 });
      }
      this.fwCursor = 0;

      // Dedicated particle cloud for 3->2->1 countdown & custom firework text
      const tMax = 1800;
      const tPos = new Float32Array(tMax * 3).fill(9999);
      const tCol = new Float32Array(tMax * 3);
      this.fwTextGeo = new THREE.BufferGeometry();
      this.fwTextGeo.setAttribute('position', new THREE.BufferAttribute(tPos, 3));
      this.fwTextGeo.setAttribute('color', new THREE.BufferAttribute(tCol, 3));
      this.fwTextPoints = new THREE.Points(
        this.fwTextGeo,
        new THREE.PointsMaterial({
          size: 0.42,
          map: this.texGlow,
          vertexColors: true,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      this.fwTextPoints.frustumCulled = false;
      this.fxGroup.add(this.fwTextPoints);
      this.fwTextData = { active: false, timer: 0, duration: 2.2, targets: [], starts: [] };
    }

    // Apply theme colors smoothly across all scene layers
    applyTheme(themeId, immediate = false) {
      const THREE = this.THREE;
      const t = GCT.THEMES[themeId] || GCT.THEMES.classic;
      this.theme = t;

      this.scene.background.set(t.bgHex);
      this.scene.fog.color.set(t.bgHex);
      if (this.bloomPass) this.bloomPass.strength = t.bloomStrength;

      // Tree vertex colors
      const tPrimary = hexToRgbArray(THREE, t.treePrimary);
      const tEdge = hexToRgbArray(THREE, t.treeRibbonEdge);
      const tCore = hexToRgbArray(THREE, t.treeCore);
      const tGarland = hexToRgbArray(THREE, t.garland);
      const tOrnaments = hexToRgbArray(THREE, t.ornaments);

      const colAttr = this.treeGeo.getAttribute('aColor');
      for (let i = 0; i < this.treeColorRole.length; i++) {
        const r = this.treeColorRole[i];
        const c =
          r === 0 ? pick(tPrimary)
            : r === 1 ? pick(tEdge)
              : r === 2 ? pick(tCore)
                : r === 3 ? pick(tGarland)
                  : pick(tOrnaments);
        const shade = r === 4 ? 1.15 : 0.78 + Math.random() * 0.42;
        colAttr.setXYZ(i, c.r * shade, c.g * shade, c.b * shade);
      }
      colAttr.needsUpdate = true;

      // Galaxy floor colors
      const gInner = hexToRgbArray(THREE, t.galaxyInner);
      const gOuter = hexToRgbArray(THREE, t.galaxyOuter);
      const gAttr = this.galaxyGeo.getAttribute('aColor');
      for (let i = 0; i < this.galaxyRole.length; i++) {
        const c = this.galaxyRole[i] === 0 ? pick(gInner) : pick(gOuter);
        const shade = 0.72 + Math.random() * 0.5;
        gAttr.setXYZ(i, c.r * shade, c.g * shade, c.b * shade);
      }
      gAttr.needsUpdate = true;

      // Base core & Star
      this.baseCoreSprite.material.color.set(t.starGlow);
      this.baseCoreDotsMat.color.set(t.starColor);
      this.starMeshMat.color.set(t.starColor);
      this.starFlareMat.color.set(t.starGlow);

      // Crown sparkles
      const spTint = hexToRgbArray(THREE, t.sparkleTint);
      const spAttr = this.crownSparkleGeo.getAttribute('color');
      for (let i = 0; i < spAttr.count; i++) {
        const c = pick(spTint);
        spAttr.setXYZ(i, c.r, c.g, c.b);
      }
      spAttr.needsUpdate = true;

      // Snowflakes & bokeh
      this.snowflakes.forEach((s) => s.material.color.set(t.snowTint));
      this.bokehSprites.forEach((b) => b.material.color.set(pick(t.bokehColors)));

      // Refresh polaroid frame tint on existing photos
      if (!immediate && this.photoDataList.length > 0) {
        this.setPhotos(this.photoDataList);
      }
    }

    replayIntro() {
      this.introProgress = 0;
      this.introActive = true;
      if (this.isNebula) this.setNebulaMode(false, true);
      if (this.callbacks.onIntroStart) this.callbacks.onIntroStart();
      GCT.audio.playIntroWhoosh();
    }

    setAutoRotate(enabled) {
      this.autoRotate = enabled;
      this.controls.autoRotate = enabled && this.focusedPhotoIndex === -1;
    }

    setNebulaMode(toNebula, silent = false) {
      this.isNebula = Boolean(toNebula);
      this.targetMorph = this.isNebula ? 1 : 0;
      if (!this.isNebula) this.unfocusPhoto();
      if (!silent) GCT.audio.playModeSwitch(this.isNebula);
      if (this.callbacks.onModeChange) this.callbacks.onModeChange(this.isNebula);
    }

    resetCamera() {
      this.unfocusPhoto();
      this.camera.position.copy(this.defaultCamPos);
      this.controls.target.copy(this.defaultTarget);
      this.controls.update();
    }

    orbitStep(dxNorm) {
      // Gentle horizontal orbit used by hand gesture tracking
      const THREE = this.THREE;
      const offset = this.camera.position.clone().sub(this.controls.target);
      const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), dxNorm * 0.08);
      offset.applyQuaternion(q);
      this.camera.position.copy(this.controls.target).add(offset);
      this.controls.update();
    }

    // Spawn sparkling stardust burst at normalized screen position or world point
    spawnBurstAtNDC(nx, ny) {
      const THREE = this.THREE;
      const ray = new THREE.Raycaster();
      ray.setFromCamera({ x: nx, y: ny }, this.camera);
      const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1).applyQuaternion(this.camera.quaternion), 0);
      const hit = new THREE.Vector3();
      if (!ray.ray.intersectPlane(plane, hit)) hit.set(0, 1.5, 2);

      const colors = hexToRgbArray(THREE, this.theme.sparkleTint);
      const colAttr = this.burstGeo.getAttribute('color');
      let spawned = 0;
      for (let i = 0; i < this.burstParticles.length && spawned < 55; i++) {
        const p = this.burstParticles[i];
        if (!p.active) {
          p.active = true;
          p.x = hit.x + (Math.random() - 0.5) * 0.25;
          p.y = hit.y + (Math.random() - 0.5) * 0.25;
          p.z = hit.z + (Math.random() - 0.5) * 0.25;
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          const spd = 1.2 + Math.random() * 3.4;
          p.vx = Math.sin(phi) * Math.cos(theta) * spd;
          p.vy = Math.cos(phi) * spd + 0.65;
          p.vz = Math.sin(phi) * Math.sin(theta) * spd;
          p.life = 0;
          p.maxLife = 0.75 + Math.random() * 0.85;
          const c = pick(colors);
          colAttr.setXYZ(i, c.r, c.g, c.b);
          spawned++;
        }
      }
      colAttr.needsUpdate = true;
      GCT.audio.playSparkle();
    }

    // Photo gallery management (floating framed polaroids in tree & nebula ring)
    setPhotos(records) {
      const THREE = this.THREE;
      this.photoDataList = records.slice(0, GCT.MAX_PHOTOS);

      // Clean old meshes
      while (this.photoGroup.children.length > 0) {
        const m = this.photoGroup.children[0];
        if (m.material.map) m.material.map.dispose();
        m.material.dispose();
        m.geometry.dispose();
        this.photoGroup.remove(m);
      }
      this.photoMeshes = [];
      this.focusedPhotoIndex = -1;

      const count = this.photoDataList.length;
      if (count === 0) return;

      this.photoDataList.forEach((rec, idx) => {
        const img = new Image();
        if (/^https?:\/\//i.test(rec.dataUrl)) img.crossOrigin = 'anonymous';
        img.onerror = () => {};
        img.onload = () => {
          const tex = GCT.createPolaroidTexture(THREE, img, this.theme.posterAccent, GCT.POLAROID_CAPTION);
          const geo = new THREE.PlaneGeometry(1.18, 1.38);
          const mat = new THREE.MeshBasicMaterial({
            map: tex,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.96
          });
          const mesh = new THREE.Mesh(geo, mat);

          // Tree position: nestled gracefully around the outer spiral boughs
          const t = 0.08 + (idx / Math.max(1, count)) * 0.78;
          const a = idx * 2.39996; // golden angle spread avoids vertical stacking
          const r = 3.25 * Math.pow(1 - t, 1.07) + 0.48;
          const treePos = new THREE.Vector3(Math.cos(a) * r, -3.55 + t * 7.35, Math.sin(a) * r);

          // Nebula ring position: 2-tier staggered cosmic gallery when >10 photos so 20 photos never collide
          let nebPos;
          if (count > 10) {
            const tier = idx % 2; // 0 = upper inner ring, 1 = lower outer ring
            const slotCount = Math.ceil(count / 2);
            const slot = Math.floor(idx / 2);
            const ringA = (slot / Math.max(1, slotCount)) * Math.PI * 2 + tier * (Math.PI / Math.max(1, slotCount));
            const ringR = tier === 0 ? 6.1 : 8.4;
            const ringY = (tier === 0 ? 1.55 : -1.25) + Math.sin(ringA * 2) * 0.55;
            nebPos = new THREE.Vector3(Math.cos(ringA) * ringR, ringY, Math.sin(ringA) * ringR);
          } else {
            const ringA = (idx / Math.max(1, count)) * Math.PI * 2;
            const ringR = count <= 6 ? 5.8 : 7.2;
            nebPos = new THREE.Vector3(
              Math.cos(ringA) * ringR,
              Math.sin(ringA * 2) * 1.15 + 0.4,
              Math.sin(ringA) * ringR
            );
          }

          mesh.position.copy(this.isNebula ? nebPos : treePos);
          mesh.scale.setScalar(0.001);
          mesh.userData = { idx, treePos, nebPos };
          this.photoGroup.add(mesh);
          this.photoMeshes.push(mesh);
        };
        img.src = rec.dataUrl;
      });
    }

    focusPhoto(index) {
      if (this.photoMeshes.length === 0) return;
      const byIdx = this.photoMeshes.findIndex((m) => m.userData.idx === index);
      const targetSlot =
        byIdx >= 0
          ? byIdx
          : ((index % this.photoMeshes.length) + this.photoMeshes.length) % this.photoMeshes.length;
      this.focusedPhotoIndex = targetSlot;
      this.controls.autoRotate = false;
      if (this.callbacks.onPhotoFocusChange) this.callbacks.onPhotoFocusChange(true);
    }

    focusNearestPhoto() {
      if (this.photoMeshes.length === 0) return;
      let best = 0;
      let bestDist = Infinity;
      for (let i = 0; i < this.photoMeshes.length; i++) {
        const d = this.photoMeshes[i].position.distanceTo(this.camera.position);
        if (d < bestDist) {
          bestDist = d;
          best = i;
        }
      }
      this.focusPhoto(best);
    }

    unfocusPhoto() {
      if (this.focusedPhotoIndex === -1) return;
      this.focusedPhotoIndex = -1;
      this.controls.autoRotate = this.autoRotate;
      if (this.callbacks.onPhotoFocusChange) this.callbacks.onPhotoFocusChange(false);
    }

    // Fireworks Show: 3 -> 2 -> 1 Particle Countdown -> Shells -> Custom Firework Text
    startFireworksShow(customText) {
      if (this.fwActive) return;
      this.fwActive = true;
      this.fwQueue = [];
      this.fwCountdownStep = 3;
      this.fwCountdownTimer = 0;
      this.fwCustomText = (customText || '圣诞快乐').trim() || '圣诞快乐';

      this._formParticleText('3', 1.0, '#ffe394');
      GCT.audio.playSparkle();
      if (this.callbacks.onFireworksStart) this.callbacks.onFireworksStart();
    }

    _scheduleFireworkVolley() {
      const textShowAt = 4.6;
      const endAt = 12.2;
      const colors = this.theme.fireworkColors;
      // Opening fanfare bursts
      const specs = [
        { t: 0.0, x: -3.2, y: 4.5, z: -3.0, color: pick(colors), style: 'chrysanthemum', scale: 1.05 },
        { t: 0.35, x: 3.1, y: 4.9, z: -2.8, color: pick(colors), style: 'chrysanthemum', scale: 1.0 },
        { t: 0.85, x: 0.0, y: 5.7, z: -3.6, color: '#ffe396', style: 'ring', scale: 1.2 },
        { t: 1.7, x: -4.8, y: 5.2, z: -4.2, color: pick(colors), style: 'willow', scale: 0.95 },
        { t: 2.2, x: 4.6, y: 4.6, z: -4.0, color: pick(colors), style: 'chrysanthemum', scale: 1.0 },
        { t: 2.9, x: -1.6, y: 5.5, z: -3.2, color: pick(colors), style: 'heart', scale: 1.1 },
        { t: 3.5, x: 2.2, y: 5.8, z: -3.4, color: pick(colors), style: 'chrysanthemum', scale: 1.05 },
        { t: textShowAt, text: this.fwCustomText },
        { t: 5.4, x: -5.2, y: 4.2, z: -4.5, color: pick(colors), style: 'willow', scale: 0.9 },
        { t: 6.2, x: 5.2, y: 4.5, z: -4.5, color: pick(colors), style: 'willow', scale: 0.9 },
        { t: 7.4, x: -2.4, y: 5.8, z: -3.6, color: pick(colors), style: 'ring', scale: 1.08 },
        { t: 8.1, x: 2.5, y: 5.6, z: -3.6, color: pick(colors), style: 'chrysanthemum', scale: 1.1 },
        { t: 9.0, x: 0.0, y: 6.1, z: -3.8, color: '#ffe9aa', style: 'chrysanthemum', scale: 1.35 },
        { t: endAt, done: true }
      ];
      this.fwQueue = specs;
      this.fwVolleyTime = 0;
    }

    _launchShell(spec) {
      this.fwShells.push({
        x: spec.x * 0.45,
        y: -3.2,
        z: spec.z,
        tx: spec.x,
        ty: spec.y,
        tz: spec.z,
        t: 0,
        dur: 0.72 + Math.random() * 0.25,
        color: spec.color,
        style: spec.style,
        scale: spec.scale || 1
      });
      GCT.audio.playFireworkLift();
    }

    _explodeShell(shell) {
      const THREE = this.THREE;
      const baseCol = new THREE.Color(shell.color);
      const warmWhite = new THREE.Color('#fff6d6');
      const count = shell.style === 'ring' ? 140 : shell.style === 'heart' ? 150 : 195;

      for (let i = 0; i < count; i++) {
        const idx = this.fwCursor % this.fwMaxSparks;
        this.fwCursor++;
        const sp = this.fwSparks[idx];
        sp.active = true;
        sp.x = shell.tx;
        sp.y = shell.ty;
        sp.z = shell.tz;
        sp.life = 0;
        sp.maxLife = (shell.style === 'willow' ? 2.2 : 1.45) + Math.random() * 0.75;
        sp.gravity = shell.style === 'willow' ? 2.3 : 1.55;
        sp.drag = shell.style === 'willow' ? 0.96 : 0.972;

        if (shell.style === 'ring') {
          const a = (i / count) * Math.PI * 2;
          const spd = (4.2 + (Math.random() - 0.5) * 0.4) * shell.scale;
          sp.vx = Math.cos(a) * spd;
          sp.vy = Math.sin(a) * spd;
          sp.vz = (Math.random() - 0.5) * 0.8;
        } else if (shell.style === 'heart') {
          const a = (i / count) * Math.PI * 2;
          const hx = 16 * Math.pow(Math.sin(a), 3);
          const hy = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a);
          const s = 0.28 * shell.scale * (0.94 + Math.random() * 0.14);
          sp.vx = hx * s;
          sp.vy = hy * s;
          sp.vz = (Math.random() - 0.5) * 0.85;
        } else {
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          const spd = (1.8 + Math.random() * 4.4) * shell.scale;
          sp.vx = Math.sin(phi) * Math.cos(theta) * spd;
          sp.vy = Math.cos(phi) * spd;
          sp.vz = Math.sin(phi) * Math.sin(theta) * spd;
        }

        const c = Math.random() < 0.24 ? warmWhite : baseCol;
        sp.r = c.r;
        sp.g = c.g;
        sp.b = c.b;
      }

      GCT.audio.playFireworkBurst(shell.scale);
      if (Math.random() < 0.72) setTimeout(() => GCT.audio.playFireworkCrackle(), 420);
    }

    // Sample offscreen text canvas into glowing 3D particle target coordinates
    _formParticleText(text, duration, colorHex) {
      const THREE = this.THREE;
      const c = document.createElement('canvas');
      c.width = 640;
      c.height = 200;
      const ctx = c.getContext('2d');
      ctx.clearRect(0, 0, c.width, c.height);
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const isSingleDigit = text.length === 1;
      ctx.font = isSingleDigit
        ? 'bold 148px "Arial", sans-serif'
        : `bold ${text.length > 5 ? 64 : 88}px "PingFang SC", "Microsoft YaHei", sans-serif`;
      ctx.fillText(text, c.width / 2, c.height / 2);

      const data = ctx.getImageData(0, 0, c.width, c.height).data;
      const pts = [];
      const step = isSingleDigit ? 4 : 5;
      for (let y = 0; y < c.height; y += step) {
        for (let x = 0; x < c.width; x += step) {
          const a = data[(y * c.width + x) * 4 + 3];
          if (a > 128) {
            pts.push({
              x: ((x - c.width / 2) / c.width) * (isSingleDigit ? 9.5 : 13.0),
              y: -((y - c.height / 2) / c.height) * 4.2 + 2.4,
              z: 3.2 + (Math.random() - 0.5) * 0.4
            });
          }
        }
      }

      // Shuffle and clamp to max buffer
      for (let i = pts.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = pts[i];
        pts[i] = pts[j];
        pts[j] = tmp;
      }
      const count = Math.min(1800, pts.length);
      const targets = pts.slice(0, count);
      const starts = targets.map((p) => ({
        x: p.x + (Math.random() - 0.5) * 3.2,
        y: p.y + (Math.random() - 0.5) * 2.5,
        z: p.z + (Math.random() - 0.5) * 2.6
      }));

      const colAttr = this.fwTextGeo.getAttribute('color');
      const posAttr = this.fwTextGeo.getAttribute('position');
      const baseC = new THREE.Color(colorHex || this.theme.starGlow);
      const white = new THREE.Color('#fff9e8');
      for (let i = 0; i < 1800; i++) {
        if (i < count) {
          const mixC = Math.random() < 0.35 ? white : baseC;
          colAttr.setXYZ(i, mixC.r, mixC.g, mixC.b);
          posAttr.setXYZ(i, starts[i].x, starts[i].y, starts[i].z);
        } else {
          posAttr.setXYZ(i, 9999, 9999, 9999);
        }
      }
      colAttr.needsUpdate = true;
      posAttr.needsUpdate = true;
      this.fwTextPoints.material.opacity = 1;
      this.fwTextData = { active: true, timer: 0, duration, targets, starts };
    }

    _spawnShootingStar() {
      const THREE = this.THREE;
      const startX = -14 - Math.random() * 6;
      const startY = 6.5 + Math.random() * 5;
      const z = -14 - Math.random() * 10;
      const points = [
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(-2.6, 1.05, 0)
      ];
      const geo = new THREE.BufferGeometry().setFromPoints(points);
      const mat = new THREE.LineBasicMaterial({
        color: '#fff4d4',
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending
      });
      const line = new THREE.Line(geo, mat);
      line.position.set(startX, startY, z);
      this.scene.add(line);
      this.shootingStars.push({
        line,
        vx: 14 + Math.random() * 6,
        vy: -5.4 - Math.random() * 2.5,
        life: 0,
        maxLife: 1.15
      });
    }

    _bindEvents() {
      this._onResize = () => this.resize();
      window.addEventListener('resize', this._onResize);

      this.canvas.addEventListener('pointerdown', (e) => {
        this.dragMoved = false;
        this.downPos = { x: e.clientX, y: e.clientY };
      });
      this.canvas.addEventListener('pointermove', (e) => {
        if (Math.hypot(e.clientX - this.downPos.x, e.clientY - this.downPos.y) > 7) {
          this.dragMoved = true;
        }
      });
      this.canvas.addEventListener('pointerup', (e) => {
        if (this.dragMoved) return;
        const rect = this.canvas.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;

        // If a photo is currently zoomed in, clicking returns it
        if (this.focusedPhotoIndex !== -1) {
          this.unfocusPhoto();
          return;
        }

        // Check photo click first
        if (this.photoMeshes.length > 0) {
          this.pointerNDC.set(nx, ny);
          this.raycaster.setFromCamera(this.pointerNDC, this.camera);
          const hits = this.raycaster.intersectObjects(this.photoMeshes, false);
          if (hits.length > 0) {
            this.focusPhoto(hits[0].object.userData.idx);
            return;
          }
        }

        // Otherwise scatter sparkling stardust!
        this.spawnBurstAtNDC(nx, ny);
      });
    }

    resize() {
      const w = this.canvas.clientWidth || window.innerWidth;
      const h = this.canvas.clientHeight || window.innerHeight;
      if (w === 0 || h === 0) return;
      const prevDefaultDist = this.defaultCamPos.length();
      const curDist = this.camera.position.length();
      this.defaultCamPos = this._computeDefaultCamPos(w, h);
      // If camera is still near default distance, smoothly adapt to orientation/aspect change
      if (Math.abs(curDist - prevDefaultDist) < 1.2) {
        this.camera.position.setLength(this.defaultCamPos.length());
      }
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setPixelRatio(this.dpr);
      this.renderer.setSize(w, h, false);
      if (this.composer) {
        this.composer.setPixelRatio(this.dpr);
        this.composer.setSize(w, h);
      }
      if (this.bloomPass) this.bloomPass.setSize(w, h);
      this.treeMat.uniforms.uPixelRatio.value = this.dpr;
      this.galaxyMat.uniforms.uPixelRatio.value = this.dpr;
    }

    _animate() {
      requestAnimationFrame(() => this._animate());
      const now = performance.now();
      const dt = Math.min(0.05, (now - this.lastTs) / 1000);
      this.lastTs = now;
      this.time += dt;

      // Intro progress
      if (this.introActive) {
        this.introProgress = Math.min(1, this.introProgress + dt / this.introDuration);
        if (this.introProgress >= 1) {
          this.introActive = false;
          if (this.callbacks.onIntroEnd) this.callbacks.onIntroEnd();
        }
      }

      // Tree <-> Nebula morph smoothing
      this.currentMorph += (this.targetMorph - this.currentMorph) * Math.min(1, dt * 3.1);
      const m = easeInOutCubic(this.currentMorph);

      this.treeMat.uniforms.uTime.value = this.time;
      this.treeMat.uniforms.uIntro.value = this.introProgress;
      this.treeMat.uniforms.uMorph.value = m;

      this.galaxyMat.uniforms.uTime.value = this.time;
      this.galaxyMat.uniforms.uIntro.value = this.introProgress;
      this.galaxyMat.uniforms.uMorph.value = m;

      // Slow counter-rotation of the cosmic floor river
      this.galaxyPoints.rotation.y += dt * (this.autoRotate ? 0.065 : 0.015);
      this.bgStars.rotation.y += dt * 0.008;

      // Topper star floats gently to center in nebula mode (sways face-on so 5 points always gleam)
      const starTargetY = m * 0.35 + (1 - m) * 4.46;
      this.starGroup.position.y += (starTargetY - this.starGroup.position.y) * Math.min(1, dt * 3.5);
      this.starMesh.rotation.y = Math.sin(this.time * 0.85) * 0.46;
      const starScale = (0.35 + 0.65 * Math.min(1, this.introProgress * 1.45)) * (1 + Math.sin(this.time * 2.6) * 0.045);
      this.starGroup.scale.setScalar(starScale);
      this.crownSparkles.rotation.y -= dt * 0.25;
      this.crownSparkles.rotation.z = Math.sin(this.time * 0.5) * 0.14;

      // Base glowing hearth core fades subtly in nebula mode
      this.baseCoreGroup.scale.setScalar(1 + Math.sin(this.time * 2.1) * 0.05);
      this.baseCoreSprite.material.opacity = 0.42 * (1 - m * 0.75);
      this.baseCoreDotsMat.opacity = 0.58 * (1 - m * 0.82);

      // Drift bokeh circles gently
      for (const b of this.bokehSprites) {
        b.position.y = b.userData.baseY + Math.sin(this.time * b.userData.speed + b.userData.phase) * 0.38;
      }

      // Drifting 6-pointed crystalline snowflakes
      for (const s of this.snowflakes) {
        s.position.y -= s.userData.fallSpeed * dt;
        s.position.x = s.userData.baseX + Math.sin(this.time * s.userData.swaySpeed + s.userData.phase) * s.userData.swayAmp;
        s.material.rotation += s.userData.rotSpeed * dt;
        if (s.position.y < -5.8) s.position.y = 12.6;
      }

      // Shooting stars
      if (this.time > this.nextShootAt) {
        this._spawnShootingStar();
        this.nextShootAt = this.time + 5.2 + Math.random() * 6.5;
      }
      for (let i = this.shootingStars.length - 1; i >= 0; i--) {
        const st = this.shootingStars[i];
        st.life += dt;
        st.line.position.x += st.vx * dt;
        st.line.position.y += st.vy * dt;
        st.line.material.opacity = Math.max(0, 1 - st.life / st.maxLife);
        if (st.life >= st.maxLife) {
          this.scene.remove(st.line);
          st.line.geometry.dispose();
          st.line.material.dispose();
          this.shootingStars.splice(i, 1);
        }
      }

      // Update floating photo gallery
      const THREE = this.THREE;
      if (this.photoMeshes.length > 0) {
        const ringSpin = this.time * 0.14;
        for (let i = 0; i < this.photoMeshes.length; i++) {
          const pm = this.photoMeshes[i];
          if (i === this.focusedPhotoIndex) {
            // Smoothly pull zoomed photo directly in front of camera
            const forward = new THREE.Vector3(0, 0, -4.6).applyQuaternion(this.camera.quaternion);
            const targetPos = this.camera.position.clone().add(forward);
            pm.position.lerp(targetPos, Math.min(1, dt * 6.5));
            pm.quaternion.slerp(this.camera.quaternion, Math.min(1, dt * 7.5));
            const s = pm.scale.x + (1.75 - pm.scale.x) * Math.min(1, dt * 6.5);
            pm.scale.setScalar(s);
          } else {
            const pTree = pm.userData.treePos;
            const pNeb = pm.userData.nebPos.clone();
            if (m > 0.01) {
              const cs = Math.cos(ringSpin);
              const sn = Math.sin(ringSpin);
              const nx = pNeb.x * cs - pNeb.z * sn;
              const nz = pNeb.x * sn + pNeb.z * cs;
              pNeb.x = nx;
              pNeb.z = nz;
            }
            const dest = pTree.clone().lerp(pNeb, m);
            dest.y += Math.sin(this.time * 1.1 + i) * 0.08;
            pm.position.lerp(dest, Math.min(1, dt * 4.5));
            pm.quaternion.slerp(this.camera.quaternion, Math.min(1, dt * 4.5));
            const introFactor = Math.max(0.001, Math.min(1, (this.introProgress - 0.35) / 0.65));
            const treePhotoScale = this.photoMeshes.length > 10 ? 0.34 : 0.52;
            const targetS = (treePhotoScale + m * (1.3 - treePhotoScale)) * introFactor;
            const s = pm.scale.x + (targetS - pm.scale.x) * Math.min(1, dt * 4.5);
            pm.scale.setScalar(s);
          }
        }
      }

      // Click stardust bursts
      const bPos = this.burstGeo.getAttribute('position');
      let burstDirty = false;
      for (let i = 0; i < this.burstParticles.length; i++) {
        const p = this.burstParticles[i];
        if (!p.active) continue;
        p.life += dt;
        if (p.life >= p.maxLife) {
          p.active = false;
          bPos.setXYZ(i, 9999, 9999, 9999);
          burstDirty = true;
          continue;
        }
        p.vy -= 2.1 * dt;
        p.vx *= 0.96;
        p.vz *= 0.96;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;
        bPos.setXYZ(i, p.x, p.y, p.z);
        burstDirty = true;
      }
      if (burstDirty) bPos.needsUpdate = true;

      // Fireworks show sequencer & simulation
      this._updateFireworks(dt);

      this.controls.update();

      if (this.composer) {
        this.composer.render();
      } else {
        this.renderer.render(this.scene, this.camera);
      }
    }

    _updateFireworks(dt) {
      if (this.fwActive) {
        if (this.fwCountdownStep > 0) {
          this.fwCountdownTimer += dt;
          if (this.fwCountdownTimer >= 0.92) {
            this.fwCountdownTimer = 0;
            this.fwCountdownStep--;
            if (this.fwCountdownStep > 0) {
              this._formParticleText(String(this.fwCountdownStep), 0.95, '#ffe394');
              GCT.audio.playSparkle();
            } else {
              this._scheduleFireworkVolley();
            }
          }
        } else {
          this.fwVolleyTime += dt;
          while (this.fwQueue.length > 0 && this.fwVolleyTime >= this.fwQueue[0].t) {
            const ev = this.fwQueue.shift();
            if (ev.done) {
              this.fwActive = false;
              if (this.callbacks.onFireworksEnd) this.callbacks.onFireworksEnd();
            } else if (ev.text) {
              this._formParticleText(ev.text, 3.2, this.theme.starGlow);
              GCT.audio.playFireworkBurst(1.1);
            } else {
              this._launchShell(ev);
            }
          }
        }
      }

      // Update rising firework shells
      for (let i = this.fwShells.length - 1; i >= 0; i--) {
        const sh = this.fwShells[i];
        sh.t += dt;
        const p = Math.min(1, sh.t / sh.dur);
        const ease = 1 - Math.pow(1 - p, 2);
        sh.x = sh.x + (sh.tx - sh.x) * Math.min(1, dt * 4.5);
        sh.y = -3.2 + (sh.ty + 3.2) * ease;
        // Leave glowing trail spark
        const tidx = this.fwCursor % this.fwMaxSparks;
        this.fwCursor++;
        const sp = this.fwSparks[tidx];
        sp.active = true;
        sp.x = sh.x + (Math.random() - 0.5) * 0.08;
        sp.y = sh.y;
        sp.z = sh.z;
        sp.vx = (Math.random() - 0.5) * 0.4;
        sp.vy = -0.8 - Math.random() * 0.5;
        sp.vz = (Math.random() - 0.5) * 0.4;
        sp.life = 0;
        sp.maxLife = 0.35;
        sp.gravity = 0.5;
        sp.drag = 0.94;
        sp.r = 1.0;
        sp.g = 0.9;
        sp.b = 0.65;

        if (p >= 1) {
          this._explodeShell(sh);
          this.fwShells.splice(i, 1);
        }
      }

      // Update all firework burst sparks
      const fPos = this.fwGeo.getAttribute('position');
      const fCol = this.fwGeo.getAttribute('color');
      let fwDirty = false;
      for (let i = 0; i < this.fwSparks.length; i++) {
        const sp = this.fwSparks[i];
        if (!sp.active) continue;
        sp.life += dt;
        if (sp.life >= sp.maxLife) {
          sp.active = false;
          fPos.setXYZ(i, 9999, 9999, 9999);
          fwDirty = true;
          continue;
        }
        sp.vy -= sp.gravity * dt;
        sp.vx *= sp.drag;
        sp.vy *= sp.drag;
        sp.vz *= sp.drag;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.z += sp.vz * dt;
        const fade = Math.pow(1 - sp.life / sp.maxLife, 1.35);
        fPos.setXYZ(i, sp.x, sp.y, sp.z);
        fCol.setXYZ(i, sp.r * fade, sp.g * fade, sp.b * fade);
        fwDirty = true;
      }
      if (fwDirty) {
        fPos.needsUpdate = true;
        fCol.needsUpdate = true;
      }

      // Update particle countdown / custom firework text
      if (this.fwTextData.active) {
        this.fwTextData.timer += dt;
        const td = this.fwTextData;
        const p = Math.min(1, td.timer / td.duration);
        const gather = Math.min(1, td.timer / 0.32);
        const ease = 1 - Math.pow(1 - gather, 3);
        const posAttr = this.fwTextGeo.getAttribute('position');

        for (let i = 0; i < td.targets.length; i++) {
          const st = td.starts[i];
          const tg = td.targets[i];
          const drift = p > 0.72 ? (p - 0.72) * 2.4 : 0;
          posAttr.setXYZ(
            i,
            st.x + (tg.x - st.x) * ease,
            st.y + (tg.y - st.y) * ease - drift * (0.4 + (i % 7) * 0.12),
            st.z + (tg.z - st.z) * ease
          );
        }
        posAttr.needsUpdate = true;
        this.fwTextPoints.material.opacity = p < 0.72 ? 1 : Math.max(0, 1 - (p - 0.72) / 0.28);

        if (p >= 1) {
          td.active = false;
          this.fwTextPoints.material.opacity = 0;
        }
      }
    }
  }

  GCT.GalaxyTreeEngine = GalaxyTreeEngine;
})();
