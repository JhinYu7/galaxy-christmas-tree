/* High-Resolution Personalized Christmas Poster Generator & Share Link Manager */
(function () {
  const GCT = (window.GCT = window.GCT || {});

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  GCT.buildShareUrl = function (state) {
    const payload = {
      t: state.themeId,
      g: state.greeting,
      gs: state.greetingSub || '',
      b: {
        to: state.blessing.to,
        body: state.blessing.body,
        sender: state.blessing.sender,
        fw: state.blessing.fireworkText
      },
      a: state.author || ''
    };
    const encoded = GCT.encodeSharePayload(payload);
    const base = location.href.split('#')[0];
    return `${base}#s=${encoded}`;
  };

  GCT.renderPoster = async function (canvas, opts) {
    const {
      sourceCanvas,
      theme,
      greeting,
      greetingSub,
      blessing,
      author,
      photos
    } = opts;

    const w = 1080;
    const h = 1440;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');

    // Deep cosmic gradient backdrop
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, theme.posterBg[0]);
    bg.addColorStop(0.5, theme.posterBg[1]);
    bg.addColorStop(1, theme.posterBg[2]);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle decorative stardust across poster
    for (let i = 0; i < 110; i++) {
      const sx = Math.random() * w;
      const sy = Math.random() * h;
      const sr = 0.8 + Math.random() * 2.1;
      ctx.fillStyle = `rgba(255, 245, 214, ${0.12 + Math.random() * 0.42})`;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Outer double metallic frame
    ctx.strokeStyle = theme.posterAccent;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 3;
    roundRect(ctx, 38, 38, w - 76, h - 76, 36);
    ctx.stroke();

    ctx.globalAlpha = 0.22;
    ctx.lineWidth = 1.5;
    roundRect(ctx, 54, 54, w - 108, h - 108, 28);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Top two-line greeting
    ctx.save();
    ctx.fillStyle = theme.posterAccent;
    ctx.shadowColor = theme.posterAccent;
    ctx.shadowBlur = 24;
    const mainTitle = greeting || 'Merry Christmas';
    ctx.font = mainTitle.length > 18 ? '68px "Great Vibes", cursive' : '82px "Great Vibes", cursive';
    ctx.textAlign = 'center';
    ctx.fillText(mainTitle, w / 2, greetingSub ? 146 : 165);
    if (greetingSub) {
      ctx.font = '34px "Long Cang", "KaiTi", cursive';
      ctx.fillStyle = '#fff5e0';
      ctx.shadowBlur = 14;
      ctx.fillText(greetingSub, w / 2, 194);
    }
    ctx.restore();

    // Live 3D tree snapshot inside rounded glowing frame
    const imgX = 96;
    const imgY = greetingSub ? 226 : 212;
    const imgW = w - 192;
    const imgH = greetingSub ? 726 : 740;
    ctx.save();
    roundRect(ctx, imgX, imgY, imgW, imgH, 28);
    ctx.clip();
    ctx.fillStyle = theme.bgHex;
    ctx.fillRect(imgX, imgY, imgW, imgH);

    if (sourceCanvas && sourceCanvas.width > 0 && sourceCanvas.height > 0) {
      const sr = sourceCanvas.width / sourceCanvas.height;
      const dr = imgW / imgH;
      let sx = 0, sy = 0, sw = sourceCanvas.width, sh = sourceCanvas.height;
      if (sr > dr) {
        sw = sourceCanvas.height * dr;
        sx = (sourceCanvas.width - sw) / 2;
      } else {
        sh = sourceCanvas.width / dr;
        sy = (sourceCanvas.height - sh) / 2;
      }
      ctx.drawImage(sourceCanvas, sx, sy, sw, sh, imgX, imgY, imgW, imgH);
    }
    ctx.restore();

    ctx.strokeStyle = theme.posterAccent;
    ctx.globalAlpha = 0.38;
    ctx.lineWidth = 2;
    roundRect(ctx, imgX, imgY, imgW, imgH, 28);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Optional mini photo strip if user uploaded photos
    let textTopY = 1018;
    if (photos && photos.length > 0) {
      const preview = photos.slice(0, 4);
      const thumbSize = 96;
      const gap = 18;
      const totalW = preview.length * thumbSize + (preview.length - 1) * gap;
      const startX = (w - totalW) / 2;
      const py = 978;

      for (let i = 0; i < preview.length; i++) {
        const img = await loadImg(preview[i].dataUrl);
        if (!img) continue;
        ctx.save();
        roundRect(ctx, startX + i * (thumbSize + gap), py, thumbSize, thumbSize, 14);
        ctx.clip();
        ctx.drawImage(img, startX + i * (thumbSize + gap), py, thumbSize, thumbSize);
        ctx.restore();
        ctx.strokeStyle = theme.posterAccent;
        ctx.globalAlpha = 0.65;
        ctx.lineWidth = 2;
        roundRect(ctx, startX + i * (thumbSize + gap), py, thumbSize, thumbSize, 14);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      textTopY = 1126;
    }

    // Blessing message
    ctx.fillStyle = '#fff8ea';
    ctx.textAlign = 'center';
    ctx.font = '32px "Long Cang", "KaiTi", cursive';
    if (blessing.to) {
      ctx.fillStyle = theme.posterAccent;
      ctx.fillText(blessing.to, w / 2, textTopY);
      textTopY += 46;
    }

    ctx.fillStyle = 'rgba(255, 248, 232, 0.92)';
    const lines = (blessing.body || '').split('\n').filter(Boolean).slice(0, 4);
    for (const line of lines) {
      ctx.fillText(line.slice(0, 28), w / 2, textTopY);
      textTopY += 42;
    }

    // Signature / Author footer
    const sign = author || blessing.sender;
    ctx.fillStyle = theme.posterAccent;
    ctx.font = '26px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.globalAlpha = 0.85;
    ctx.fillText(
      sign ? `来自 ${sign} 的冬日礼物 · ${theme.label}` : `Galaxy Christmas Tree · ${theme.label}`,
      w / 2,
      h - 108
    );

    ctx.font = '20px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.globalAlpha = 0.48;
    ctx.fillText('打开专属星河链接，查看会发光的 3D 圣诞树', w / 2, h - 72);
    ctx.globalAlpha = 1;
  };

  function loadImg(src) {
    return new Promise((resolve) => {
      const img = new Image();
      if (/^https?:\/\//i.test(src)) img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }
})();
