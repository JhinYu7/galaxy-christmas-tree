/* Procedural Canvas Textures: Glowing Particles, Dendritic Snowflakes, Bokeh, Star Flare & Polaroids */
(function () {
  const GCT = (window.GCT = window.GCT || {});

  function createCanvas(size) {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    return c;
  }

  // Ultra-smooth glowing circular dot with luminous pinpoint core
  GCT.createGlowTexture = function (THREE) {
    const size = 128;
    const c = createCanvas(size);
    const ctx = c.getContext('2d');
    const mid = size / 2;
    const grad = ctx.createRadialGradient(mid, mid, 0, mid, mid, mid);
    grad.addColorStop(0.0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.14, 'rgba(255,255,255,0.94)');
    grad.addColorStop(0.32, 'rgba(255,250,235,0.52)');
    grad.addColorStop(0.62, 'rgba(255,245,220,0.12)');
    grad.addColorStop(1.0, 'rgba(255,245,220,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  };

  // Soft out-of-focus bokeh circle
  GCT.createBokehTexture = function (THREE) {
    const size = 128;
    const c = createCanvas(size);
    const ctx = c.getContext('2d');
    const mid = size / 2;
    const grad = ctx.createRadialGradient(mid, mid, 0, mid, mid, mid * 0.92);
    grad.addColorStop(0.0, 'rgba(255,255,255,0.34)');
    grad.addColorStop(0.65, 'rgba(255,255,255,0.28)');
    grad.addColorStop(0.84, 'rgba(255,255,255,0.42)');
    grad.addColorStop(0.95, 'rgba(255,255,255,0.08)');
    grad.addColorStop(1.0, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(mid, mid, mid * 0.92, 0, Math.PI * 2);
    ctx.fill();
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  };

  // Soft multi-ray star flare for topper crown & bright sparkles
  GCT.createStarFlareTexture = function (THREE) {
    const size = 256;
    const c = createCanvas(size);
    const ctx = c.getContext('2d');
    const mid = size / 2;

    // Soft ambient halo
    const halo = ctx.createRadialGradient(mid, mid, 0, mid, mid, mid);
    halo.addColorStop(0.0, 'rgba(255,255,255,1)');
    halo.addColorStop(0.12, 'rgba(255,246,210,0.9)');
    halo.addColorStop(0.32, 'rgba(255,220,145,0.32)');
    halo.addColorStop(0.62, 'rgba(255,210,120,0.08)');
    halo.addColorStop(1.0, 'rgba(255,200,100,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, size, size);

    // 10-ray gentle starburst
    ctx.save();
    ctx.translate(mid, mid);
    for (let i = 0; i < 10; i++) {
      const angle = (i * Math.PI) / 5;
      const len = i % 2 === 0 ? mid * 0.92 : mid * 0.62;
      const width = i % 2 === 0 ? 5.2 : 3.2;
      ctx.save();
      ctx.rotate(angle);
      const rg = ctx.createLinearGradient(0, 0, len, 0);
      rg.addColorStop(0, 'rgba(255,255,255,0.88)');
      rg.addColorStop(0.4, 'rgba(255,242,200,0.36)');
      rg.addColorStop(1, 'rgba(255,242,200,0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.moveTo(0, -width);
      ctx.lineTo(len, 0);
      ctx.lineTo(0, width);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  };

  // Detailed 6-pointed dendritic crystalline snowflake (3 distinct silhouettes)
  GCT.createSnowflakeTexture = function (THREE, variant = 0) {
    const size = 192;
    const c = createCanvas(size);
    const ctx = c.getContext('2d');
    const mid = size / 2;
    const radius = size * 0.43;

    ctx.save();
    ctx.translate(mid, mid);
    ctx.strokeStyle = 'rgba(255,255,255,0.92)';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowColor = 'rgba(220,240,255,0.65)';
    ctx.shadowBlur = 4;

    const armCount = 6;
    for (let i = 0; i < armCount; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI * 2) / armCount);

      // Main spine
      ctx.lineWidth = variant === 2 ? 2.4 : 2.9;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -radius);
      ctx.stroke();

      // Nested side fern branches
      const branches =
        variant === 0
          ? [
              [0.34, 0.2],
              [0.56, 0.27],
              [0.76, 0.19],
              [0.9, 0.1]
            ]
          : variant === 1
            ? [
                [0.28, 0.16],
                [0.5, 0.24],
                [0.72, 0.2],
                [0.86, 0.11]
              ]
            : [
                [0.32, 0.22],
                [0.62, 0.3],
                [0.82, 0.15]
              ];

      for (const [pos, len] of branches) {
        const y = -radius * pos;
        const bLen = radius * len;
        ctx.lineWidth = 2.0;
        for (const dir of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(dir * bLen * 0.82, y - bLen * 0.56);
          ctx.stroke();

          // Tiny sub-twigs on larger branches for authentic crystal detail
          if (len >= 0.2 && variant !== 2) {
            ctx.lineWidth = 1.25;
            ctx.beginPath();
            ctx.moveTo(dir * bLen * 0.45, y - bLen * 0.31);
            ctx.lineTo(dir * bLen * 0.46, y - bLen * 0.52);
            ctx.stroke();
            ctx.lineWidth = 2.0;
          }
        }
      }

      // Tip chevron
      if (variant === 1) {
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-5, -radius * 0.94);
        ctx.lineTo(0, -radius * 1.02);
        ctx.lineTo(5, -radius * 0.94);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Inner hexagonal crystal ring
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const r = radius * (variant === 2 ? 0.28 : 0.21);
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.stroke();

    ctx.restore();

    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  };

  // Framed luminous polaroid texture for uploaded & preset user photos
  GCT.createPolaroidTexture = function (THREE, img, accentHex = '#f2d590', caption = '') {
    const w = 512;
    const h = 600;
    const c = createCanvas(w);
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');

    // Warm ivory frame with soft metallic gradient
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#fffaf0');
    bg.addColorStop(1, '#ede3cf');
    ctx.fillStyle = bg;
    roundRect(ctx, 10, 10, w - 20, h - 20, 22);
    ctx.fill();

    // Subtle accent inner rim
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 5;
    roundRect(ctx, 15, 15, w - 30, h - 30, 19);
    ctx.stroke();

    // Photo window (aspect-fill center crop)
    const px = 34;
    const py = 36;
    const pw = w - 68;
    const ph = w - 68;
    ctx.save();
    roundRect(ctx, px, py, pw, ph, 10);
    ctx.clip();

    const iw = img.naturalWidth || img.width || 1;
    const ih = img.naturalHeight || img.height || 1;
    const imgRatio = iw / ih;
    const boxRatio = pw / ph;
    let sx = 0, sy = 0, sw = iw, sh = ih;
    if (imgRatio > boxRatio) {
      sw = ih * boxRatio;
      sx = (iw - sw) / 2;
    } else {
      sh = iw / boxRatio;
      sy = (ih - sh) / 2;
    }
    ctx.drawImage(img, sx, sy, sw, sh, px, py, pw, ph);
    ctx.restore();

    // Inner photo border
    ctx.strokeStyle = 'rgba(0,0,0,0.12)';
    ctx.lineWidth = 2;
    roundRect(ctx, px, py, pw, ph, 10);
    ctx.stroke();

    // Tiny golden caption accent on bottom margin
    const label = caption || GCT.POLAROID_CAPTION || 'Merry Christmas';
    ctx.fillStyle = '#c9a155';
    ctx.font = label.length > 16 ? 'italic 25px "Great Vibes", cursive' : 'italic 30px "Great Vibes", cursive';
    ctx.textAlign = 'center';
    ctx.fillText(label, w / 2, h - 36);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  };

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
})();
