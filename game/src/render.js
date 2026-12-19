import { clamp, lerp } from "./world.js";

const TAU = Math.PI * 2;
const path = (ctx, points, fill, stroke = null, width = 1) => {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
  }
};

function drawCloud(ctx, x, y, scale, alpha) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale * 0.55);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = "#fff0d6";
  ctx.beginPath();
  ctx.ellipse(0, 7, 45, 13, 0, 0, TAU);
  ctx.ellipse(-20, 1, 21, 17, 0, 0, TAU);
  ctx.ellipse(5, -5, 28, 22, 0, 0, TAU);
  ctx.ellipse(28, 3, 21, 15, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.4)";
  ctx.beginPath();
  ctx.ellipse(4, -7, 18, 13, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawSky(ctx, w, h, time) {
  const gradient = ctx.createLinearGradient(0, 0, 0, h * 0.62);
  gradient.addColorStop(0, "#f7ba87");
  gradient.addColorStop(0.42, "#f2a179");
  gradient.addColorStop(0.78, "#e98268");
  gradient.addColorStop(1, "#c96f61");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h * 0.68);
  const sunX = w * 0.72, sunY = h * 0.205;
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, h * 0.21);
  glow.addColorStop(0, "rgba(255,239,181,.86)");
  glow.addColorStop(.24, "rgba(255,223,164,.48)");
  glow.addColorStop(1, "rgba(255,206,151,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - h * .22, sunY - h * .22, h * .44, h * .44);
  ctx.fillStyle = "#ffe5aa";
  ctx.beginPath();
  ctx.arc(sunX, sunY, Math.max(12, h * .031), 0, TAU);
  ctx.fill();
  ctx.fillStyle = "rgba(255,250,222,.38)";
  ctx.beginPath();
  ctx.arc(sunX - 7, sunY - 7, Math.max(5, h * .018), 0, TAU);
  ctx.fill();
  const clouds = [
    [0.12, .17, .9, .34], [.39, .105, .66, .32], [.89, .31, .75, .28],
    [.57, .25, 1.1, .27], [.21, .33, .55, .23]
  ];
  clouds.forEach(([x, y, scale, alpha], i) => {
    const drift = ((time * (i % 2 ? 3 : 1.8) + i * 133) % (w + 190)) - 95;
    drawCloud(ctx, (drift + w * x) % (w + 90), h * y, scale * Math.min(w, h) / 850, alpha);
  });
  const horizon = h * .345;
  path(ctx, [[0, horizon + h * .08], [w * .09, horizon - h * .06], [w * .18, horizon + h * .015],
    [w * .27, horizon - h * .13], [w * .37, horizon + h * .02], [w * .47, horizon - h * .09],
    [w * .58, horizon + h * .025], [w * .68, horizon - h * .12], [w * .78, horizon + h * .01],
    [w * .9, horizon - h * .07], [w, horizon + h * .07], [w, h], [0, h]], "#c9856e");
  path(ctx, [[0, horizon + h * .1], [w * .14, horizon + h * .015], [w * .23, horizon + h * .12],
    [w * .35, horizon + h * .035], [w * .48, horizon + h * .16], [w * .62, horizon + h * .04],
    [w * .77, horizon + h * .13], [w * .88, horizon + h * .035], [w, horizon + h * .12],
    [w, h], [0, h]], "#ad705f");
  path(ctx, [[0, horizon + h * .12], [w * .12, horizon + h * .055], [w * .25, horizon + h * .14],
    [w * .4, horizon + h * .065], [w * .56, horizon + h * .15], [w * .7, horizon + h * .07],
    [w * .86, horizon + h * .15], [w, horizon + h * .1], [w, h], [0, h]], "#976453");
  path(ctx, [[0, horizon + h * .15], [w * .13, horizon + h * .09], [w * .29, horizon + h * .17],
    [w * .44, horizon + h * .1], [w * .61, horizon + h * .18], [w * .78, horizon + h * .1],
    [w * .92, horizon + h * .17], [w, horizon + h * .14], [w, h], [0, h]], "#80584f");
  return horizon;
}

function drawCanyon(ctx, w, h, horizon, time, distance) {
  const mid = w * .5;
  const leftInner = (y) => lerp(mid - w * .165, w * .045, clamp((y - horizon) / (h * .78), 0, 1));
  const rightInner = (y) => lerp(mid + w * .165, w * .955, clamp((y - horizon) / (h * .78), 0, 1));
  const leftWall = [[0, horizon - h * .035], [mid - w * .165, horizon + h * .025],
    [w * .045, h * 1.02], [-w * .05, h * 1.02]];
  const rightWall = [[w, horizon - h * .035], [mid + w * .165, horizon + h * .025],
    [w * .955, h * 1.02], [w * 1.05, h * 1.02]];

  path(ctx, leftWall, "#b86f54");
  const leftShade = ctx.createLinearGradient(0, horizon, mid, horizon);
  leftShade.addColorStop(0, "rgba(68,45,48,.46)");
  leftShade.addColorStop(.62, "rgba(92,53,48,.14)");
  leftShade.addColorStop(1, "rgba(255,195,132,.18)");
  path(ctx, leftWall, leftShade);
  path(ctx, rightWall, "#88504a");
  const rightShade = ctx.createLinearGradient(mid, horizon, w, horizon);
  rightShade.addColorStop(0, "rgba(255,198,134,.06)");
  rightShade.addColorStop(.45, "rgba(49,39,47,.23)");
  rightShade.addColorStop(1, "rgba(42,35,45,.56)");
  path(ctx, rightWall, rightShade);

  const strata = ["#df9a6f", "#9d5c4d", "#d18762", "#94564a", "#d89568", "#a2614d", "#c47a59"];
  for (let i = 0; i < 10; i++) {
    const y = horizon + h * (.065 + i * .088);
    const thickness = h * (.012 + i * .0018);
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(side < 0 ? leftWall[0][0] : rightWall[0][0], horizon - h * .04);
      if (side < 0) {
        ctx.lineTo(...leftWall[1]); ctx.lineTo(...leftWall[2]); ctx.lineTo(...leftWall[3]);
      } else {
        ctx.lineTo(...rightWall[1]); ctx.lineTo(...rightWall[2]); ctx.lineTo(...rightWall[3]);
      }
      ctx.closePath();
      ctx.clip();
      const innerX = side < 0 ? leftInner(y + h * .17) : rightInner(y + h * .17);
      ctx.lineCap = "butt";
      ctx.lineWidth = thickness;
      ctx.strokeStyle = side < 0 ? strata[i % strata.length] : "rgba(77,44,45,.62)";
      ctx.beginPath();
      if (side < 0) {
        ctx.moveTo(-w * .04, y);
        ctx.bezierCurveTo(w * .1, y - h * .015, innerX - w * .16, y + h * .055, innerX, y + h * .17);
      } else {
        ctx.moveTo(w * 1.04, y);
        ctx.bezierCurveTo(w * .9, y - h * .015, innerX + w * .16, y + h * .055, innerX, y + h * .17);
      }
      ctx.stroke();
      ctx.lineWidth = Math.max(1.2, thickness * .13);
      ctx.strokeStyle = side < 0 ? "rgba(255,205,151,.56)" : "rgba(222,151,108,.25)";
      ctx.translate(0, -thickness * .38);
      ctx.stroke();
      ctx.restore();
    }
  }
  path(ctx, [[0, horizon - h * .035], [mid - w * .165, horizon + h * .025],
    [mid - w * .19, horizon - h * .015], [w * .18, horizon - h * .05],
    [w * .13, horizon - h * .11], [w * .08, horizon - h * .055]], "#8b5048");
  path(ctx, [[w, horizon - h * .035], [mid + w * .165, horizon + h * .025],
    [mid + w * .19, horizon - h * .02], [w * .82, horizon - h * .045],
    [w * .88, horizon - h * .12], [w * .94, horizon - h * .06]], "#72464a");

  const floorGrad = ctx.createLinearGradient(0, horizon, 0, h);
  floorGrad.addColorStop(0, "#c38961");
  floorGrad.addColorStop(.5, "#a97557");
  floorGrad.addColorStop(1, "#87644f");
  path(ctx, [[leftInner(horizon), horizon + h * .025], [rightInner(horizon), horizon + h * .025],
    [w * .955, h], [w * .045, h]], floorGrad);
  ctx.strokeStyle = "rgba(235,178,119,.21)";
  ctx.lineWidth = Math.max(1, w * .0015);
  for (let i = 1; i < 7; i++) {
    const y = horizon + h * (.11 + i * .105);
    const nearX = lerp(mid, w * .06, i / 7);
    ctx.beginPath();
    ctx.moveTo(mid - w * .015, horizon + h * .04);
    ctx.quadraticCurveTo(nearX, y, nearX - w * .035, h);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(mid + w * .015, horizon + h * .04);
    ctx.quadraticCurveTo(w - nearX, y, w - nearX + w * .035, h);
    ctx.stroke();
  }

  const floorOffset = ((distance / 1150 + time * .000035) % 1 + 1) % 1;
  ctx.lineWidth = Math.max(1, w * .0013);
  for (let i = 0; i < 10; i++) {
    const t = (i / 10 + floorOffset) % 1;
    const y = horizon + h * (.09 + t * .87);
    const perspective = clamp((y - horizon) / (h * .78), 0, 1);
    const left = lerp(mid - w * .165, w * .045, perspective);
    const right = lerp(mid + w * .165, w * .955, perspective);
    ctx.strokeStyle = `rgba(83,54,46,${.035 + t * .055})`;
    ctx.beginPath();
    ctx.moveTo(left, y);
    ctx.quadraticCurveTo(mid, y + h * (.006 + t * .012), right, y - h * .002);
    ctx.stroke();
    ctx.strokeStyle = `rgba(255,215,164,${.045 + t * .045})`;
    ctx.beginPath();
    ctx.moveTo(left, y - h * .003);
    ctx.quadraticCurveTo(mid, y + h * (.003 + t * .009), right, y - h * .005);
    ctx.stroke();
  }
  for (let i = 0; i < 7; i++) {
    const t = ((i / 7 + floorOffset * .72) % 1);
    const y = horizon + h * (.17 + t * .72);
    const perspective = clamp((y - horizon) / (h * .78), 0, 1);
    const edge = w * (.12 + perspective * .27);
    for (const side of [-1, 1]) {
      const x = mid + side * edge;
      ctx.fillStyle = `rgba(73,51,43,${.055 + t * .06})`;
      ctx.beginPath();
      ctx.ellipse(x, y, w * (.006 + perspective * .012), h * (.002 + perspective * .006), side * .08, 0, TAU);
      ctx.fill();
    }
  }

  ctx.fillStyle = "#b58a62";
  ctx.beginPath();
  ctx.moveTo(mid - w * .006, horizon + h * .045);
  ctx.bezierCurveTo(mid - w * .02, h * .52, mid + w * .065, h * .67, mid - w * .01, h);
  ctx.lineTo(mid + w * .11, h);
  ctx.bezierCurveTo(mid + w * .075, h * .68, mid + w * .02, h * .52, mid + w * .006, horizon + h * .045);
  ctx.closePath();
  ctx.fill();
  const river = ctx.createLinearGradient(mid, horizon, mid, h);
  river.addColorStop(0, "#89b2a1");
  river.addColorStop(.45, "#5e9d93");
  river.addColorStop(1, "#477d7c");
  ctx.fillStyle = river;
  ctx.beginPath();
  ctx.moveTo(mid - w * .003, horizon + h * .047);
  ctx.bezierCurveTo(mid - w * .013, h * .5, mid + w * .044, h * .66, mid - w * .004, h);
  ctx.lineTo(mid + w * .066, h);
  ctx.bezierCurveTo(mid + w * .036, h * .68, mid + w * .013, h * .5, mid + w * .003, horizon + h * .047);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(215,230,190,.67)";
  ctx.lineWidth = Math.max(1.5, w * .0017);
  ctx.beginPath();
  ctx.moveTo(mid, horizon + h * .07);
  ctx.bezierCurveTo(mid - w * .035, h * .52, mid + w * .066, h * .68, mid + w * .036, h * .92);
  ctx.stroke();

  for (let i = 0; i < 18; i++) {
    const t = ((i / 18 + time * .00007) % 1);
    const yy = horizon + h * (.12 + t * .83);
    const spread = .009 + t * .1;
    const xx = mid + Math.sin(i * 8 + time * .0004) * w * spread;
    ctx.strokeStyle = `rgba(255,225,172,${.17 + t * .15})`;
    ctx.lineWidth = 1 + t * 2;
    ctx.beginPath();
    ctx.moveTo(xx - (5 + t * 23), yy);
    ctx.lineTo(xx + (5 + t * 23), yy - 1);
    ctx.stroke();
  }

  const haze = ctx.createLinearGradient(0, horizon - h * .04, 0, horizon + h * .34);
  haze.addColorStop(0, "rgba(255,220,176,.48)");
  haze.addColorStop(.28, "rgba(255,216,169,.27)");
  haze.addColorStop(1, "rgba(255,216,169,0)");
  ctx.fillStyle = haze;
  ctx.fillRect(0, horizon - h * .04, w, h * .38);

  for (let i = 0; i < 14; i++) {
    const t = i / 13;
    const y = horizon + h * (.16 + t * .78);
    const size = 3 + t * 31;
    for (const side of [-1, 1]) {
      const x = mid + side * w * (.15 + t * .18 + Math.sin(i * 3.7) * .012);
      const kind = i % 4;
      if (kind === 0) {
        path(ctx, [[x - size * .42, y + size * .55], [x - size * .22, y - size * .72],
          [x, y - size], [x + size * .24, y - size * .5], [x + size * .44, y + size * .55]], "#704c47");
        path(ctx, [[x - size * .22, y - size * .72], [x, y - size], [x + size * .05, y + size * .5],
          [x - size * .42, y + size * .55]], "rgba(233,171,117,.57)");
      } else if (kind === 1) {
        ctx.strokeStyle = "#585344";
        ctx.lineWidth = Math.max(2, size * .14);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x, y + size * .65);
        ctx.lineTo(x, y - size * .62);
        ctx.moveTo(x, y - size * .12);
        ctx.lineTo(x - size * .3, y - size * .4);
        ctx.moveTo(x, y + size * .08);
        ctx.lineTo(x + size * .31, y - size * .18);
        ctx.stroke();
        ctx.fillStyle = "#a98559";
        ctx.beginPath();
        ctx.ellipse(x, y + size * .62, size * .42, size * .13, 0, 0, TAU);
        ctx.fill();
      } else {
        ctx.fillStyle = kind === 2 ? "#715047" : "#b47b53";
        for (let dot = 0; dot < 4; dot++) {
          const dx = (dot - 1.5) * size * .22;
          ctx.beginPath();
          ctx.ellipse(x + dx, y + Math.sin(dot * 4 + i) * size * .13, size * .13, size * .08, 0, 0, TAU);
          ctx.fill();
        }
      }
    }
  }
}

function project(w, h, horizon, object) {
  const z = clamp(object.z, 0, 1.12);
  const t = z * z;
  const scale = .12 + t * 1.45;
  const lateral = lerp(w * .035, w * .49, t);
  return {
    x: w * .5 + object.x * lateral,
    y: horizon + h * (.045 + t * .56) - (object.y ?? 0) * h * .12 * scale,
    scale
  };
}

function drawRing(ctx, x, y, size, spin, alpha = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(spin * .7) * .13);
  ctx.globalAlpha = alpha;
  const glow = ctx.createRadialGradient(0, 0, size * .5, 0, 0, size * 1.55);
  glow.addColorStop(0, "rgba(255,220,117,.33)");
  glow.addColorStop(1, "rgba(255,204,77,0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, size * 1.55, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = "#ffe79b";
  ctx.lineWidth = Math.max(2, size * .105);
  ctx.shadowColor = "#ffc851";
  ctx.shadowBlur = size * .32;
  ctx.beginPath();
  ctx.ellipse(0, 0, size, size * .83, 0, 0, TAU);
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(255,251,210,.78)";
  ctx.lineWidth = Math.max(1, size * .035);
  ctx.beginPath();
  ctx.ellipse(0, 0, size * .82, size * .67, 0, 0, TAU);
  ctx.stroke();
  ctx.restore();
}

function drawLetter(ctx, x, y, size, spin) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(spin) * .16);
  ctx.shadowColor = "rgba(65,39,39,.32)";
  ctx.shadowBlur = size * .24;
  ctx.fillStyle = "#fff0cf";
  ctx.strokeStyle = "#a85d4d";
  ctx.lineWidth = Math.max(1, size * .035);
  ctx.beginPath();
  ctx.moveTo(0, -size * .72);
  ctx.lineTo(size * .58, -size * .5);
  ctx.lineTo(size * .52, size * .64);
  ctx.lineTo(-size * .52, size * .64);
  ctx.lineTo(-size * .58, -size * .5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "#d98468";
  ctx.lineWidth = Math.max(1, size * .04);
  ctx.beginPath();
  ctx.moveTo(-size * .48, -size * .42);
  ctx.lineTo(0, size * .02);
  ctx.lineTo(size * .48, -size * .42);
  ctx.stroke();
  ctx.fillStyle = "#bc5548";
  ctx.beginPath();
  ctx.arc(0, size * .25, size * .12, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawMailbox(ctx, x, y, size, spin) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineWidth = Math.max(2, size * .06);
  ctx.strokeStyle = "#704c3e";
  ctx.beginPath();
  ctx.moveTo(0, size * .32);
  ctx.lineTo(0, size * 1.7);
  ctx.stroke();
  ctx.fillStyle = "#e7b974";
  ctx.fillRect(-size * .42, size * 1.5, size * .84, size * .12);
  ctx.fillStyle = "#bd493f";
  ctx.beginPath();
  ctx.roundRect(-size * .62, -size * .42, size * 1.24, size * .82, size * .22);
  ctx.fill();
  ctx.fillStyle = "#ed7155";
  ctx.beginPath();
  ctx.arc(0, -size * .01, size * .5, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = "#ffe2a5";
  ctx.fillRect(-size * .5, size * .03, size, size * .12);
  ctx.fillStyle = "#ffe5ad";
  ctx.save();
  ctx.rotate(Math.sin(spin) * .05);
  ctx.fillRect(size * .34, -size * .75, size * .12, size * .45);
  ctx.restore();
  ctx.restore();
}

function drawPillar(ctx, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  path(ctx, [[-size * .65, size * .8], [-size * .38, -size * .85], [-size * .08, -size],
    [size * .5, -size * .68], [size * .68, size * .8]], "#80524a", "#edaa78", Math.max(1, size * .035));
  path(ctx, [[-size * .38, -size * .85], [-size * .08, -size], [size * .12, size * .8], [-size * .65, size * .8]], "#a56853");
  ctx.strokeStyle = "rgba(255,205,147,.4)";
  ctx.lineWidth = Math.max(1, size * .03);
  ctx.beginPath();
  ctx.moveTo(-size * .17, -size * .67);
  ctx.lineTo(-size * .32, size * .65);
  ctx.stroke();
  ctx.restore();
}

function drawWindmill(ctx, x, y, size, spin) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = "#6b4a43";
  ctx.beginPath();
  ctx.moveTo(-size * .19, size * .7);
  ctx.lineTo(-size * .1, -size * .32);
  ctx.lineTo(size * .1, -size * .32);
  ctx.lineTo(size * .19, size * .7);
  ctx.closePath();
  ctx.fill();
  ctx.translate(0, -size * .37);
  ctx.rotate(spin);
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    path(ctx, [[-size * .07, -size * .06], [size * .07, -size * .06],
      [size * .17, -size * .98], [0, -size * 1.08]], i % 2 ? "#f8dfa7" : "#b64c43");
  }
  ctx.fillStyle = "#f3d9a1";
  ctx.beginPath();
  ctx.arc(0, 0, size * .13, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawBirds(ctx, x, y, size, spin) {
  ctx.save();
  ctx.translate(x, y);
  for (let i = 0; i < 5; i++) {
    const bx = (i - 2) * size * .46;
    const by = Math.sin(spin * 2 + i * 1.6) * size * .13;
    ctx.strokeStyle = "#443d45";
    ctx.lineWidth = Math.max(2, size * .08);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(bx - size * .25, by + size * .1);
    ctx.quadraticCurveTo(bx, by - size * (.24 + Math.sin(spin * 5 + i) * .12), bx + size * .25, by + size * .1);
    ctx.stroke();
  }
  ctx.restore();
}

function drawThermal(ctx, x, y, size, spin) {
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  const glow = ctx.createLinearGradient(x, y + size, x, y - size * 5);
  glow.addColorStop(0, "rgba(255,210,119,.08)");
  glow.addColorStop(.22, "rgba(255,228,154,.46)");
  glow.addColorStop(.72, "rgba(255,234,169,.3)");
  glow.addColorStop(1, "rgba(255,234,169,0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.moveTo(x - size * .7, y + size);
  ctx.bezierCurveTo(x - size * .28, y, x - size * .56, y - size * 4, x, y - size * 5);
  ctx.bezierCurveTo(x + size * .56, y - size * 3, x + size * .28, y, x + size * .7, y + size);
  ctx.fill();
  ctx.globalCompositeOperation = "source-over";
  ctx.strokeStyle = "rgba(255,235,170,.56)";
  ctx.lineWidth = Math.max(1.5, size * .018);
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(x + side * size * .36, y + size * .5);
    ctx.bezierCurveTo(x - side * size * .44, y - size, x + side * size * .48, y - size * 3.2, x - side * size * .12, y - size * 4.7);
    ctx.stroke();
  }
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    const a = spin * 1.4 + i * 1.82;
    const yy = y - size * (.25 + t * 4.35);
    const radius = size * (.15 + Math.sin(t * Math.PI) * .32);
    const leafX = x + Math.cos(a) * radius;
    const leafY = yy + Math.sin(a) * size * .13;
    ctx.save();
    ctx.translate(leafX, leafY);
    ctx.rotate(a + Math.PI / 3);
    ctx.fillStyle = i % 2 ? "#e4c879" : "#fff0b0";
    ctx.beginPath();
    ctx.ellipse(0, 0, size * .09, size * .19, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  const labelY = y - size * 2.38;
  ctx.fillStyle = "rgba(61,56,48,.79)";
  ctx.beginPath();
  ctx.roundRect(x - size * .82, labelY - size * .19, size * 1.64, size * .3, size * .08);
  ctx.fill();
  ctx.fillStyle = "#fff2be";
  ctx.font = `900 ${Math.max(11, size * .22)}px Trebuchet MS, sans-serif`;
  ctx.textAlign = "center";
  ctx.fillText("THERMAL LIFT", x, labelY);
  ctx.restore();
}

function drawGust(ctx, x, y, size, spin) {
  ctx.save();
  ctx.translate(x, y - size * .4);
  const flutter = Math.sin(spin * 2) * size * .08;
  path(ctx, [[-size * .66, -size * .28], [size * .66, -size * .28], [size * .52, size * .24 + flutter], [0, size * .05], [-size * .5, size * .24]], "#7c5147");
  ctx.fillStyle = "#ffe4a8";
  ctx.font = `900 ${Math.max(9, size * .22)}px Trebuchet MS, sans-serif`;
  ctx.textAlign = "center";
  ctx.fillText("GUST  →", 0, size * .07);
  for (let i = 0; i < 7; i++) {
    const leafX = Math.sin(spin + i * 1.4) * size * (1.2 + i * .12);
    const leafY = Math.cos(spin * 1.2 + i * 2) * size * .55;
    ctx.fillStyle = i % 2 ? "#e4ae70" : "#f4cc84";
    ctx.beginPath();
    ctx.ellipse(leafX, leafY, size * .12, size * .05, spin + i, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function drawObjects(ctx, state, w, h, horizon, time) {
  const objects = [...state.world.objects].sort((a, b) => a.z - b.z);
  for (const object of objects) {
    const p = project(w, h, horizon, object);
    const scale = Math.max(3, p.scale * Math.min(w, h) * .12);
    switch (object.type) {
      case "ring": drawRing(ctx, p.x, p.y, scale * .76, object.spin); break;
      case "letter": drawLetter(ctx, p.x, p.y, scale * .72, object.spin); break;
      case "mailbox": drawMailbox(ctx, p.x, p.y, scale * .65, object.spin); break;
      case "pillar": drawPillar(ctx, p.x, p.y, scale * .95); break;
      case "windmill": drawWindmill(ctx, p.x, p.y, scale * .9, object.spin); break;
      case "birds": drawBirds(ctx, p.x, p.y, scale, object.spin); break;
      case "thermal": drawThermal(ctx, p.x, p.y, scale * 1.4, object.spin); break;
      case "gust": drawGust(ctx, p.x, p.y, scale, object.spin); break;
      default: break;
    }
  }
  if (state.stagedScene === "nearmiss") {
    ctx.save();
    const badgeX = w * .72, badgeY = h * .43;
    ctx.fillStyle = "rgba(52,39,43,.78)";
    ctx.beginPath();
    ctx.roundRect(badgeX - w * .13, badgeY - h * .055, w * .26, h * .11, 12);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,229,169,.56)";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = "#ffe6a5";
    ctx.textAlign = "center";
    ctx.shadowColor = "#814734";
    ctx.shadowBlur = 8;
    ctx.font = `950 ${Math.max(21, w * .026)}px Trebuchet MS, sans-serif`;
    ctx.fillText("NEAR MISS", badgeX, badgeY - h * .002);
    ctx.fillStyle = "#fff9e8";
    ctx.font = `900 ${Math.max(14, w * .016)}px Trebuchet MS, sans-serif`;
    ctx.fillText("+ COMBO  ×3", badgeX, badgeY + h * .03);
    ctx.restore();
  }
  if (state.stagedScene === "gust") {
    ctx.save();
    ctx.fillStyle = "rgba(74,49,47,.65)";
    ctx.beginPath();
    ctx.roundRect(w * .41, h * .37, w * .18, h * .045, 8);
    ctx.fill();
    ctx.fillStyle = "#ffe4a8";
    ctx.textAlign = "center";
    ctx.font = `900 ${Math.max(11, w * .013)}px Trebuchet MS, sans-serif`;
    ctx.fillText("CROSSWIND INCOMING", w * .5, h * .399);
    ctx.restore();
  }
}

function drawPlane(ctx, w, h, state, time) {
  const x = w * (.5 + state.x * .17);
  const crumple = state.mode === "crashing" ? clamp(state.crashTimer / .8, 0, 1) : 1;
  const size = Math.min(w, h) * .19 * (1 - (1 - crumple) * .28);
  const y = h * (.755 - state.y * .075) - state.pitch * size * .2 + (1 - crumple) * h * .09;
  const bank = state.roll + Math.sin(time * .0015) * .018 + (1 - crumple) * 2.8;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(bank);
  ctx.scale((1 + Math.abs(bank) * .14) * (1 - (1 - crumple) * .24), (1 - Math.abs(bank) * .1 - state.pitch * .08) * (1 - (1 - crumple) * .38));
  const shadow = ctx.createRadialGradient(0, size * .5, size * .04, 0, size * .5, size * 1.23);
  shadow.addColorStop(0, "rgba(42,34,41,.37)");
  shadow.addColorStop(1, "rgba(42,34,41,0)");
  ctx.fillStyle = shadow;
  ctx.beginPath();
  ctx.ellipse(0, size * .65, size * 1.3, size * .35, 0, 0, TAU);
  ctx.fill();

  ctx.strokeStyle = "rgba(255,230,191,.82)";
  ctx.lineWidth = Math.max(2, size * .035);
  ctx.beginPath();
  ctx.moveTo(-size * .08, size * .3);
  ctx.bezierCurveTo(-size * .24, size * .72, size * .35, size * .62 + Math.sin(time * .008) * size * .1, size * .44, size * .94);
  ctx.bezierCurveTo(size * .66, size * 1.14, size * .43, size * 1.26, size * .6, size * 1.42);
  ctx.stroke();
  ctx.strokeStyle = "rgba(196,74,63,.85)";
  ctx.lineWidth = Math.max(1, size * .022);
  ctx.beginPath();
  ctx.moveTo(-size * .05, size * .34);
  ctx.bezierCurveTo(-size * .12, size * .72, size * .37, size * .73, size * .46, size * .98);
  ctx.stroke();

  ctx.shadowColor = "rgba(74,49,49,.24)";
  ctx.shadowBlur = size * .16;
  path(ctx, [[0, -size * .84], [size * 1.22, size * .2], [size * .1, size * .14],
    [0, size * .62], [-size * .12, size * .14], [-size * 1.22, size * .2]], "#f7f2e7", "#d9d2c7", Math.max(1, size * .025));
  ctx.shadowBlur = 0;
  path(ctx, [[0, -size * .84], [0, size * .62], [-size * .12, size * .14], [-size * 1.22, size * .2]], "#fffdf2");
  path(ctx, [[0, -size * .84], [size * 1.22, size * .2], [size * .1, size * .14], [0, size * .62]], "#ddd8cf");
  path(ctx, [[-size * 1.22, size * .2], [-size * .12, size * .14], [0, -size * .84], [-size * .5, size * .24]], "rgba(255,255,255,.45)");
  path(ctx, [[0, -size * .84], [size * .1, size * .14], [size * 1.22, size * .2], [size * .53, size * .28]], "rgba(194,185,176,.38)");
  path(ctx, [[-size * .32, size * .22], [0, size * .15], [size * .32, size * .22], [0, size * .37]], "#bd4b43");
  path(ctx, [[-size * .31, size * .22], [0, size * .15], [0, size * .37]], "#e1745b");
  ctx.strokeStyle = "rgba(115,106,100,.42)";
  ctx.lineWidth = Math.max(1, size * .012);
  ctx.beginPath();
  ctx.moveTo(-size * .1, size * .16);
  ctx.lineTo(0, -size * .73);
  ctx.lineTo(size * .11, size * .16);
  ctx.stroke();
  ctx.restore();
}

function drawDial(ctx, x, y, radius, label, value, unit, angle, accent) {
  ctx.save();
  ctx.fillStyle = "rgba(51,48,53,.83)";
  ctx.strokeStyle = "rgba(255,241,211,.58)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, TAU);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,241,211,.92)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, radius * .75, Math.PI * .72, Math.PI * 2.28);
  ctx.stroke();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + Math.cos(angle) * radius * .62, y + Math.sin(angle) * radius * .62);
  ctx.stroke();
  ctx.fillStyle = "#fff3d8";
  ctx.beginPath();
  ctx.arc(x, y, 3, 0, TAU);
  ctx.fill();
  ctx.textAlign = "center";
  ctx.fillStyle = "#fff0d2";
  ctx.font = `900 ${Math.max(9, radius * .23)}px Trebuchet MS, sans-serif`;
  ctx.fillText(label, x, y - radius * .23);
  ctx.fillStyle = "#fff4d8";
  ctx.font = `950 ${Math.max(14, radius * .43)}px Trebuchet MS, sans-serif`;
  ctx.fillText(value, x, y + radius * .34);
  ctx.fillStyle = "rgba(255,239,207,.9)";
  ctx.font = `800 ${Math.max(8, radius * .17)}px Trebuchet MS, sans-serif`;
  ctx.fillText(unit, x, y + radius * .56);
  ctx.restore();
}

function drawHud(ctx, w, h, state) {
  const s = Math.min(w, h) / 800;
  const panelW = 250 * s, panelH = 93 * s;
  const x = 25 * s, y = h - panelH - 19 * s;
  ctx.fillStyle = "rgba(40,39,48,.78)";
  ctx.beginPath();
  ctx.roundRect(x, y, panelW, panelH, 9 * s);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,238,210,.25)";
  ctx.lineWidth = 1;
  ctx.stroke();
  const r = 30 * s;
  drawDial(ctx, x + 47 * s, y + 46 * s, r, "ALT", String(Math.round((state.y + 1) * 1200)), "FT", -Math.PI * .8 + state.y * .82, "#ffd580");
  drawDial(ctx, x + 124 * s, y + 46 * s, r, "AIR", String(Math.round(state.speed / 3.2)), "KTS", -Math.PI + Math.min(1, state.speed / 640) * Math.PI * 1.65, "#f59a75");
  drawDial(ctx, x + 201 * s, y + 46 * s, r, "HDG", String(Math.round((state.heading + 360) % 360)).padStart(3, "0"), "DEG", -Math.PI / 2 + state.heading * Math.PI / 180, "#9ed5c6");

  const topY = h - 27 * s;
  ctx.textAlign = "left";
  ctx.font = `900 ${Math.max(11, 12 * s)}px Trebuchet MS, sans-serif`;
  ctx.fillStyle = "#fff0d2";
  ctx.fillText(`DIST  ${Math.floor(state.distance / 10).toLocaleString()} m`, x + panelW + 17 * s, topY);
  ctx.fillStyle = "#ffdc9c";
  ctx.fillText(`MAIL  ${state.carried}  ·  DELIVERED  ${state.delivered}`, x + panelW + 17 * s, topY - 20 * s);
  const rightX = w - 24 * s;
  ctx.textAlign = "right";
  ctx.fillStyle = "#fff0d2";
  ctx.font = `900 ${Math.max(11, 12 * s)}px Trebuchet MS, sans-serif`;
  ctx.fillText(`RINGS  ${state.rings}`, rightX, topY - 40 * s);
  ctx.fillStyle = "rgba(48,39,43,.62)";
  ctx.beginPath();
  ctx.roundRect(rightX - 164 * s, topY - 34 * s, 164 * s, 31 * s, 7 * s);
  ctx.fill();
  ctx.fillStyle = "#ffd271";
  ctx.font = `950 ${Math.max(17, 23 * s)}px Trebuchet MS, sans-serif`;
  ctx.fillText(`×${Math.max(1, state.combo)} COMBO`, rightX - 10 * s, topY - 10 * s);

  const cx = w * .5, cy = 27 * s, compassW = Math.min(300 * s, w * .48);
  ctx.fillStyle = "rgba(48,40,47,.47)";
  ctx.beginPath();
  ctx.roundRect(cx - compassW / 2, cy, compassW, 35 * s, 9 * s);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.rect(cx - compassW / 2 + 8 * s, cy, compassW - 16 * s, 35 * s);
  ctx.clip();
  ctx.textAlign = "center";
  for (let deg = -90; deg <= 90; deg += 15) {
    const tickX = cx + (deg - ((state.heading % 360 + 360) % 360 - 180)) * compassW / 200;
    const major = deg % 45 === 0;
    ctx.strokeStyle = major ? "rgba(255,238,202,.85)" : "rgba(255,238,202,.42)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(tickX, cy + 6 * s);
    ctx.lineTo(tickX, cy + (major ? 17 : 12) * s);
    ctx.stroke();
    if (major) {
      ctx.fillStyle = "rgba(255,239,209,.9)";
      ctx.font = `800 ${Math.max(8, 9 * s)}px Trebuchet MS, sans-serif`;
      ctx.fillText(String((Math.round((state.heading + deg + 360) / 45) * 45) % 360).padStart(3, "0"), tickX, cy + 29 * s);
    }
  }
  ctx.restore();
  ctx.fillStyle = "#ffe39e";
  ctx.beginPath();
  ctx.moveTo(cx, cy + 2 * s);
  ctx.lineTo(cx - 5 * s, cy - 5 * s);
  ctx.lineTo(cx + 5 * s, cy - 5 * s);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#f17c5e";
  ctx.beginPath();
  ctx.arc(cx + (state.nextMailboxX ?? .55) * compassW * .31, cy + 17 * s, 3.4 * s, 0, TAU);
  ctx.fill();
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(255,239,209,.8)";
  ctx.font = `800 ${Math.max(7, 8 * s)}px Trebuchet MS, sans-serif`;
  ctx.fillText("N  ·  HEADING  ·  NEXT POST", cx, cy + 47 * s);

  if (state.stall) {
    ctx.textAlign = "center";
    ctx.fillStyle = "#fff3c0";
    ctx.font = `950 ${Math.max(15, 21 * s)}px Trebuchet MS, sans-serif`;
    ctx.shadowColor = "#9e493c";
    ctx.shadowBlur = 12 * s;
    ctx.fillText("STALL  •  NOSE DOWN", w * .5, h * .59);
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#ec684f";
    ctx.beginPath();
    ctx.arc(w * .5, h * .59 + 18 * s, 5 * s, 0, TAU);
    ctx.fill();
  }
}

function drawRunway(ctx, w, h) {
  const y = h * .83;
  path(ctx, [[w * .43, y], [w * .57, y], [w * .72, h], [w * .28, h]], "#615455");
  for (let i = 0; i < 8; i++) {
    const t = i / 8;
    const yy = lerp(y, h, t);
    const half = lerp(w * .07, w * .22, t);
    for (const side of [-1, 1]) {
      ctx.fillStyle = i % 2 ? "#f6d79a" : "#ffefba";
      ctx.shadowColor = "#ffd987";
      ctx.shadowBlur = 9;
      ctx.beginPath();
      ctx.arc(w * .5 + side * half, yy, 2 + t * 4, 0, TAU);
      ctx.fill();
    }
    if (i % 2 === 0) {
      ctx.fillStyle = "rgba(255,241,215,.85)";
      ctx.fillRect(w * .5 - 2 - t * 1.5, yy, 4 + t * 3, 3 + t * 2);
    }
  }
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#ffdda0";
  ctx.textAlign = "center";
  ctx.font = `900 ${Math.max(8, w * .01)}px Trebuchet MS, sans-serif`;
  ctx.fillText("PAPER POST • RUNWAY 04", w * .5, y + 17);
}

export function render(ctx, w, h, state, time) {
  const horizon = drawSky(ctx, w, h, time);
  drawCanyon(ctx, w, h, horizon, time, state.distance);
  if (state.mode === "ended" || state.mode === "crashing" || state.stagedScene === "end") drawRunway(ctx, w, h);
  drawObjects(ctx, state, w, h, horizon, time);
  drawPlane(ctx, w, h, state, time);
  drawHud(ctx, w, h, state);
  if (state.mode === "title") {
    ctx.fillStyle = "rgba(255,228,184,.65)";
    ctx.font = `800 ${Math.max(8, w * .009)}px Trebuchet MS, sans-serif`;
    ctx.textAlign = "right";
    ctx.fillText("ATTRACTION FLIGHT  /  VIEW FROM LETTER CARRIER 09", w - 25, h * .46);
  }
}
