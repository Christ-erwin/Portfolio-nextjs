import * as THREE from "three";
import { pick, type Locale } from "@/lib/locale";

/* ------------------------------------------------------------------ */
/*  Canvas-drawn textures for the 3D scene: a real app screen split    */
/*  into design layers, UX-research artefacts, and a code editor.      */
/* ------------------------------------------------------------------ */

const INK = "#0f0f12";
const MUTED = "#52525b";
const SUBTLE = "#8b8b94";
const BRAND = "#7b1fd6";
const TINT = "#f4ecfd";
const SURF = "#f4f4f6";
const LINE = "#e6e7eb";
const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

type Ctx = CanvasRenderingContext2D;
type FontFn = (weight: number, size: number) => string;
type Draw = (ctx: Ctx, font: FontFn) => void;

export function makeTexture(w: number, h: number, draw: Draw) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const render = () => {
    // Same typeface as the site (next/font exposes it on <body>)
    const family = getComputedStyle(document.body).fontFamily || "sans-serif";
    ctx.clearRect(0, 0, w, h);
    draw(ctx, (wt, size) => `${wt} ${size}px ${family}`);
    tex.needsUpdate = true;
  };
  render();
  // Redraw once with the real typeface only if it wasn't loaded yet
  if (document.fonts && document.fonts.status !== "loaded") {
    document.fonts.ready.then(render).catch(() => {});
  }
  return tex;
}

function rr(ctx: Ctx, x: number, y: number, w: number, h: number, r: number | number[]) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function brandGradient(ctx: Ctx, x0: number, y0: number, x1: number, y1: number) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, "#fd23e3");
  g.addColorStop(0.5, "#8021e8");
  g.addColorStop(1, "#0619ea");
  return g;
}

function text(
  ctx: Ctx,
  s: string,
  x: number,
  y: number,
  font: string,
  color: string,
  align: CanvasTextAlign = "left"
) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "alphabetic";
  ctx.fillText(s, x, y);
}

function wrap(ctx: Ctx, s: string, x: number, y: number, maxW: number, lineH: number) {
  const words = s.split(" ");
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, y);
      line = w;
      y += lineH;
    } else line = test;
  }
  ctx.fillText(line, x, y);
}

/** Card with a soft drop shadow; leaves `pad` px of transparent margin. */
function card(ctx: Ctx, w: number, h: number, fill: string, pad = 18, r = 26) {
  ctx.save();
  ctx.shadowColor = "rgba(15,15,18,0.14)";
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 8;
  rr(ctx, pad, pad, w - pad * 2, h - pad * 2, r);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
}

/* ------------------------------ Screen ------------------------------ */

export const SCREEN_PX = { w: 600, h: 1300 };
const W = SCREEN_PX.w;
const H = SCREEN_PX.h;
const R = 72;

const UI = {
  avatar: { x: 72, y: 140, r: 28 },
  bell: { x: 528, y: 140, r: 28 },
  balance: { x: 32, y: 210, w: 536, h: 230 },
  actionsY: 530,
  actionsX: [99, 233, 367, 501],
  actionR: 46,
  titleY: 700,
  rows: [730, 846, 962],
  rowH: 100,
  nav: { x: 32, y: 1170, w: 536, h: 96 },
};

function clipScreen(ctx: Ctx) {
  rr(ctx, 0, 0, W, H, R);
  ctx.clip();
}

export function screenLayers(locale: Locale) {
  const t = (en: string, fr: string) => pick(locale, en, fr);

  const base = makeTexture(W, H, (ctx) => {
    rr(ctx, 0, 0, W, H, R);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
  });

  // 4-column layout grid + 8pt baseline, as in a Figma frame
  const grid = makeTexture(W, H, (ctx, font) => {
    clipScreen(ctx);
    const m = 32;
    const g = 16;
    const col = (W - m * 2 - g * 3) / 4;
    ctx.fillStyle = "rgba(253,35,227,0.10)";
    for (let i = 0; i < 4; i++) ctx.fillRect(m + i * (col + g), 0, col, H);
    ctx.strokeStyle = "rgba(123,31,214,0.14)";
    ctx.lineWidth = 1;
    for (let y = 0; y < H; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(W, y + 0.5);
      ctx.stroke();
    }
    rr(ctx, 32, 1240, 220, 36, 18);
    ctx.fillStyle = "rgba(123,31,214,0.9)";
    ctx.fill();
    text(ctx, "Grid · 4 col · 16", 46, 1265, font(600, 18), "#fff");
  });

  // Low-fidelity wireframe: same boxes, no colour, placeholder bars
  const wire = makeTexture(W, H, (ctx, font) => {
    clipScreen(ctx);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, W, H);
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#b9b9c3";
    const box = (x: number, y: number, w: number, h: number, r: number) => {
      rr(ctx, x, y, w, h, r);
      ctx.fillStyle = "#efeff2";
      ctx.fill();
      ctx.stroke();
    };
    const bar = (x: number, y: number, w: number, h = 16) => {
      rr(ctx, x, y, w, h, h / 2);
      ctx.fillStyle = "#d4d4da";
      ctx.fill();
    };
    const circle = (x: number, y: number, r: number) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = "#efeff2";
      ctx.fill();
      ctx.stroke();
    };
    bar(48, 34, 70);
    circle(UI.avatar.x, UI.avatar.y, UI.avatar.r);
    bar(120, 116, 110, 14);
    bar(120, 144, 170, 20);
    circle(UI.bell.x, UI.bell.y, UI.bell.r);
    const b = UI.balance;
    box(b.x, b.y, b.w, b.h, 36);
    ctx.beginPath();
    ctx.moveTo(b.x + 20, b.y + 20);
    ctx.lineTo(b.x + b.w - 20, b.y + b.h - 20);
    ctx.moveTo(b.x + b.w - 20, b.y + 20);
    ctx.lineTo(b.x + 20, b.y + b.h - 20);
    ctx.stroke();
    UI.actionsX.forEach((x) => {
      circle(x, UI.actionsY, UI.actionR);
      bar(x - 40, UI.actionsY + 64, 80, 14);
    });
    bar(40, UI.titleY - 22, 200, 22);
    UI.rows.forEach((y) => {
      box(32, y, 536, UI.rowH, 24);
      circle(88, y + 50, 26);
      bar(132, y + 30, 170, 16);
      bar(132, y + 58, 120, 12);
      bar(440, y + 40, 100, 18);
    });
    const n = UI.nav;
    box(n.x, n.y, n.w, n.h, 48);
    text(ctx, "Wireframe", W / 2, 1120, font(600, 20), "#a1a1aa", "center");
  });

  // Hi-fi components: colour, shape, elevation — no text yet
  const components = makeTexture(W, H, (ctx) => {
    clipScreen(ctx);
    const a = UI.avatar;
    ctx.beginPath();
    ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
    ctx.fillStyle = brandGradient(ctx, a.x - a.r, a.y - a.r, a.x + a.r, a.y + a.r);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(UI.bell.x, UI.bell.y, UI.bell.r, 0, Math.PI * 2);
    ctx.fillStyle = SURF;
    ctx.fill();

    const b = UI.balance;
    ctx.save();
    ctx.shadowColor = "rgba(128,33,232,0.35)";
    ctx.shadowBlur = 30;
    ctx.shadowOffsetY = 12;
    rr(ctx, b.x, b.y, b.w, b.h, 36);
    ctx.fillStyle = brandGradient(ctx, b.x, b.y, b.x + b.w, b.y + b.h);
    ctx.fill();
    ctx.restore();
    ctx.save();
    rr(ctx, b.x, b.y, b.w, b.h, 36);
    ctx.clip();
    ctx.fillStyle = "rgba(255,255,255,0.10)";
    ctx.beginPath();
    ctx.arc(b.x + b.w - 40, b.y + 10, 140, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(b.x + b.w - 120, b.y + b.h + 30, 110, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    UI.actionsX.forEach((x) => {
      ctx.beginPath();
      ctx.arc(x, UI.actionsY, UI.actionR, 0, Math.PI * 2);
      ctx.fillStyle = TINT;
      ctx.fill();
    });
    const tones = ["#fde68a", "#bbf7d0", "#c7d2fe"];
    UI.rows.forEach((y, i) => {
      rr(ctx, 32, y, 536, UI.rowH, 24);
      ctx.fillStyle = SURF;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(88, y + 50, 26, 0, Math.PI * 2);
      ctx.fillStyle = tones[i];
      ctx.fill();
    });
    const n = UI.nav;
    ctx.save();
    ctx.shadowColor = "rgba(15,15,18,0.25)";
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 10;
    rr(ctx, n.x, n.y, n.w, n.h, 48);
    ctx.fillStyle = INK;
    ctx.fill();
    ctx.restore();
    rr(ctx, n.x + 14, n.y + 14, 160, n.h - 28, 34);
    ctx.fillStyle = brandGradient(ctx, n.x, n.y, n.x + 160, n.y + n.h);
    ctx.fill();
  });

  // Content: copy, numbers, icons
  const content = makeTexture(W, H, (ctx, font) => {
    clipScreen(ctx);
    rr(ctx, 236, 22, 128, 36, 18);
    ctx.fillStyle = "#000";
    ctx.fill();
    text(ctx, "9:41", 56, 50, font(600, 24), INK);
    ctx.fillStyle = INK;
    [0, 1, 2, 3].forEach((i) => ctx.fillRect(470 + i * 9, 44 - i * 4, 6, 6 + i * 4));
    rr(ctx, 512, 30, 38, 18, 5);
    ctx.fill();

    text(ctx, "AK", UI.avatar.x, UI.avatar.y + 8, font(700, 22), "#fff", "center");
    text(ctx, t("Good morning,", "Bonjour,"), 120, 128, font(500, 20), SUBTLE);
    text(ctx, "Awa Koné", 120, 162, font(700, 30), INK);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(UI.bell.x, UI.bell.y - 2, 10, Math.PI, 0);
    ctx.lineTo(UI.bell.x + 12, UI.bell.y + 8);
    ctx.lineTo(UI.bell.x - 12, UI.bell.y + 8);
    ctx.closePath();
    ctx.stroke();

    const b = UI.balance;
    text(ctx, t("Available balance", "Solde disponible"), b.x + 32, b.y + 56, font(500, 22), "rgba(255,255,255,0.85)");
    text(ctx, "•••• 4821", b.x + b.w - 32, b.y + 56, font(500, 20), "rgba(255,255,255,0.75)", "right");
    text(ctx, "245 000 FCFA", b.x + 32, b.y + 128, font(700, 54), "#fff");
    rr(ctx, b.x + 32, b.y + 158, 170, 42, 21);
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    ctx.fill();
    text(ctx, t("+12.4% this month", "+12,4 % ce mois"), b.x + 117, b.y + 186, font(600, 18), "#fff", "center");

    const icons = ["↗", "↙", "▦", "+"];
    const labels = [t("Send", "Envoyer"), t("Receive", "Recevoir"), t("Pay", "Payer"), t("More", "Plus")];
    UI.actionsX.forEach((x, i) => {
      text(ctx, icons[i], x, UI.actionsY + 13, font(700, 36), BRAND, "center");
      text(ctx, labels[i], x, UI.actionsY + 80, font(500, 20), MUTED, "center");
    });

    text(ctx, t("Recent activity", "Activité récente"), 40, UI.titleY, font(700, 26), INK);
    text(ctx, t("See all", "Tout voir"), 560, UI.titleY, font(600, 20), BRAND, "right");
    const rows = [
      ["MC", t("Cocody market", "Marché de Cocody"), t("Today · 12:40", "Aujourd'hui · 12:40"), "- 8 500", INK],
      ["SA", t("Salary", "Salaire"), t("Yesterday · 09:12", "Hier · 09:12"), "+ 25 000", "#15803d"],
      ["KA", "Kofi A.", t("Mon · 18:03", "Lun · 18:03"), "- 3 000", INK],
    ];
    UI.rows.forEach((y, i) => {
      const [ini, name, sub, amt, col] = rows[i];
      text(ctx, ini, 88, y + 58, font(700, 18), INK, "center");
      text(ctx, name, 132, y + 46, font(600, 22), INK);
      text(ctx, sub, 132, y + 74, font(500, 17), SUBTLE);
      text(ctx, amt, 548, y + 60, font(700, 22), col, "right");
    });
    const n = UI.nav;
    text(ctx, t("Home", "Accueil"), n.x + 94, n.y + 56, font(600, 20), "#fff", "center");
    [270, 380, 490].forEach((x) => {
      ctx.beginPath();
      ctx.arc(x, n.y + n.h / 2, 11, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255,255,255,0.6)";
      ctx.lineWidth = 3;
      ctx.stroke();
    });
  });

  return { base, grid, wire, components, content };
}

/* -------------------------- Research artefacts ----------------------- */

export function researchCards(locale: Locale) {
  const t = (en: string, fr: string) => pick(locale, en, fr);

  const persona = makeTexture(640, 380, (ctx, font) => {
    card(ctx, 640, 380, "#fff");
    ctx.beginPath();
    ctx.arc(92, 104, 38, 0, Math.PI * 2);
    ctx.fillStyle = brandGradient(ctx, 54, 66, 130, 142);
    ctx.fill();
    text(ctx, "AK", 92, 114, font(700, 26), "#fff", "center");
    text(ctx, "PERSONA", 150, 84, font(700, 18), BRAND);
    text(ctx, t("Awa, 28", "Awa, 28 ans"), 150, 120, font(700, 32), INK);
    text(ctx, t("Shop owner · Abidjan", "Commerçante · Abidjan"), 150, 150, font(500, 20), MUTED);
    ctx.fillStyle = LINE;
    ctx.fillRect(48, 178, 544, 2);
    const rows = [
      [t("Goal", "Objectif"), t("Pay suppliers in seconds", "Payer ses fournisseurs en quelques secondes")],
      [t("Pain", "Frustration"), t("Too many steps to send money", "Trop d'étapes pour envoyer de l'argent")],
      [t("Context", "Contexte"), t("Outdoors, one hand, weak signal", "Dehors, à une main, réseau faible")],
    ];
    rows.forEach(([k, v], i) => {
      text(ctx, k, 48, 222 + i * 42, font(700, 19), INK);
      text(ctx, v, 170, 222 + i * 42, font(500, 19), MUTED);
    });
  });

  const sticky = (bg: string, quote: string) =>
    makeTexture(340, 340, (ctx, font) => {
      ctx.save();
      ctx.shadowColor = "rgba(15,15,18,0.16)";
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 8;
      ctx.fillStyle = bg;
      ctx.fillRect(22, 22, 296, 296);
      ctx.restore();
      ctx.fillStyle = "rgba(255,255,255,0.55)";
      ctx.fillRect(130, 12, 80, 26);
      ctx.font = font(600, 27);
      ctx.fillStyle = "#3f3f46";
      ctx.textAlign = "left";
      wrap(ctx, quote, 48, 96, 244, 36);
      text(ctx, t("— User interview", "— Entretien utilisateur"), 48, 292, font(500, 17), "#71717a");
    });

  const stickyA = sticky("#fef08a", t("“I can never find my balance.”", "« Je ne trouve jamais mon solde. »"));
  const stickyB = sticky("#fbcfe8", t("“Sending money takes way too long.”", "« Envoyer de l'argent prend trop de temps. »"));

  const chart = makeTexture(600, 380, (ctx, font) => {
    card(ctx, 600, 380, "#fff");
    text(ctx, t("Task completion", "Taux de complétion"), 48, 76, font(700, 24), INK);
    text(ctx, t("Usability test · 5 users", "Test d'utilisabilité · 5 utilisateurs"), 48, 104, font(500, 18), SUBTLE);
    const vals = [0.42, 0.55, 0.5, 0.68, 0.92];
    const labels = ["V1", "V2", "V3", "V4", "V5"];
    vals.forEach((v, i) => {
      const x = 60 + i * 100;
      const h = v * 190;
      rr(ctx, x, 320 - h, 60, h, 12);
      ctx.fillStyle = i === vals.length - 1 ? brandGradient(ctx, x, 130, x + 60, 320) : "#e9e3f7";
      ctx.fill();
      text(ctx, labels[i], x + 30, 348, font(600, 16), SUBTLE, "center");
    });
    rr(ctx, 440, 50, 116, 40, 20);
    ctx.fillStyle = "#dcfce7";
    ctx.fill();
    text(ctx, "+38 %", 498, 77, font(700, 20), "#15803d", "center");
  });

  const journey = makeTexture(660, 260, (ctx, font) => {
    card(ctx, 660, 260, "#fff");
    text(ctx, t("User journey · Send money", "Parcours · Envoi d'argent"), 48, 74, font(700, 22), INK);
    const pts = [
      [80, 150],
      [200, 175],
      [320, 205],
      [440, 140],
      [570, 115],
    ];
    ctx.strokeStyle = "#d8ccf3";
    ctx.lineWidth = 4;
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
    const steps = [t("Open", "Ouvrir"), t("Find", "Chercher"), t("Confirm", "Confirmer"), "PIN", t("Done", "Fini")];
    pts.forEach(([x, y], i) => {
      ctx.beginPath();
      ctx.arc(x, y, 13, 0, Math.PI * 2);
      ctx.fillStyle = i === 2 ? "#f43f5e" : BRAND;
      ctx.fill();
      text(ctx, steps[i], x, 228, font(500, 16), MUTED, "center");
    });
  });

  return { persona, stickyA, stickyB, chart, journey };
}

/* ------------------------------- Build ------------------------------- */

export function buildCards(locale: Locale) {
  const t = (en: string, fr: string) => pick(locale, en, fr);
  const C = {
    kw: "#c792ea",
    fn: "#82aaff",
    tag: "#f07178",
    attr: "#ffcb6b",
    str: "#c3e88d",
    txt: "#e4e4e7",
    pun: "#89ddff",
    dim: "#6b7280",
  };
  const lines: [string, string][][] = [
    [["import ", C.kw], ["{ Card, Text, Amount } ", C.txt], ["from ", C.kw], ['"@/ui"', C.str], [";", C.pun]],
    [],
    [["export function ", C.kw], ["BalanceCard", C.fn], ["({ amount }) {", C.txt]],
    [["  return ", C.kw], ["(", C.pun]],
    [["    <", C.pun], ["Card ", C.tag], ["variant", C.attr], ["=", C.pun], ['"gradient"', C.str], [">", C.pun]],
    [["      <", C.pun], ["Text ", C.tag], ["tone", C.attr], ["=", C.pun], ['"muted"', C.str], [">", C.pun], [t("Available balance", "Solde disponible"), C.txt], ["</", C.pun], ["Text", C.tag], [">", C.pun]],
    [["      <", C.pun], ["Amount ", C.tag], ["value", C.attr], ["={", C.pun], ["amount", C.txt], ["} ", C.pun], ["currency", C.attr], ["=", C.pun], ['"XOF"', C.str], [" />", C.pun]],
    [["    </", C.pun], ["Card", C.tag], [">", C.pun]],
    [["  );", C.pun]],
    [["}", C.txt]],
  ];

  const code = makeTexture(940, 600, (ctx, font) => {
    ctx.save();
    ctx.shadowColor = "rgba(15,15,18,0.3)";
    ctx.shadowBlur = 30;
    ctx.shadowOffsetY = 14;
    rr(ctx, 20, 20, 900, 560, 26);
    ctx.fillStyle = "#15151c";
    ctx.fill();
    ctx.restore();
    rr(ctx, 20, 20, 900, 64, [26, 26, 0, 0]);
    ctx.fillStyle = "#1d1d26";
    ctx.fill();
    ["#ff5f57", "#febc2e", "#28c840"].forEach((c, i) => {
      ctx.beginPath();
      ctx.arc(58 + i * 28, 52, 8, 0, Math.PI * 2);
      ctx.fillStyle = c;
      ctx.fill();
    });
    rr(ctx, 160, 32, 210, 40, 10);
    ctx.fillStyle = "#15151c";
    ctx.fill();
    text(ctx, "BalanceCard.tsx", 265, 59, font(500, 18), "#d4d4d8", "center");
    ctx.textAlign = "left";
    lines.forEach((tokens, i) => {
      const y = 140 + i * 42;
      ctx.font = `400 22px ${MONO}`;
      ctx.fillStyle = C.dim;
      ctx.textAlign = "right";
      ctx.fillText(String(i + 1), 82, y);
      ctx.textAlign = "left";
      let x = 108;
      tokens.forEach(([s, c]) => {
        ctx.fillStyle = c;
        ctx.fillText(s, x, y);
        x += ctx.measureText(s).width;
      });
    });
  });

  const build = makeTexture(520, 140, (ctx, font) => {
    card(ctx, 520, 140, "#fff", 16, 46);
    ctx.beginPath();
    ctx.arc(70, 70, 22, 0, Math.PI * 2);
    ctx.fillStyle = "#22c55e";
    ctx.fill();
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(60, 70);
    ctx.lineTo(68, 78);
    ctx.lineTo(81, 62);
    ctx.stroke();
    text(ctx, t("Build passed", "Build réussi"), 108, 64, font(700, 22), INK);
    text(ctx, t("24/24 tests · deployed", "24/24 tests · déployé"), 108, 92, font(500, 18), SUBTLE);
  });

  return { code, build };
}

/** Soft elliptical contact shadow. */
export function shadowTexture() {
  return makeTexture(256, 96, (ctx) => {
    const g = ctx.createRadialGradient(128, 48, 0, 128, 48, 128);
    g.addColorStop(0, "rgba(40,10,80,0.35)");
    g.addColorStop(1, "rgba(40,10,80,0)");
    ctx.setTransform(1, 0, 0, 0.375, 0, 30);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(128, 48, 128, 0, Math.PI * 2);
    ctx.fill();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  });
}
