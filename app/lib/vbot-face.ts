// VBot's real screen: 480x320, with the eye and mouth sizes the robot's firmware draws.
export const FACE_W = 480;
export const FACE_H = 320;

const CYAN = "#2ee4f7";
const AMBER = "#ffb020";
const EYE_L = 148;
const EYE_R = 332;

export type FaceName = "idle" | "happy" | "alert" | "sleepy" | "pill";

export type FaceState = {
  name: FaceName;
  open: number; // 1 = eyes open, 0 = shut
  gazeX: number; // -1 to 1, a little past it when a glance overshoots
  gazeY: number;
  near: number; // 1 = looking at something right in front of its face
  dashX: number; // 0 to 1, how fast the eyes are travelling
  dashY: number;
  countdown: number | null;
};

const LOOKS = {
  idle: { cy: 133, w: 97, h: 114, r: 22, mouthY: 242, mouthW: 66, mouthH: 17, stroke: 8 },
  happy: { cy: 133, w: 97, h: 110, r: 24, mouthY: 251, mouthW: 116, mouthH: 36, stroke: 11 },
  alert: { cy: 127, w: 103, h: 128, r: 26, mouthY: 238, mouthW: 66, mouthH: 0, stroke: 9 },
};

function smile(ctx: CanvasRenderingContext2D, x: number, bottom: number, width: number, height: number, stroke: number) {
  ctx.lineWidth = stroke;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - width / 2, bottom - height);
  ctx.quadraticCurveTo(x, bottom + height * 0.8, x + width / 2, bottom - height);
  ctx.stroke();
}

function pillCard(ctx: CanvasRenderingContext2D, font: string) {
  ctx.fillStyle = "#0e1c22";
  ctx.beginPath();
  ctx.roundRect(34, 78, 164, 164, 20);
  ctx.fill();

  ctx.save();
  ctx.translate(116, 160);
  ctx.rotate(-0.7);
  ctx.fillStyle = "#f3f4f0";
  ctx.beginPath();
  ctx.roundRect(-56, -25, 112, 50, 25);
  ctx.fill();
  ctx.fillStyle = CYAN;
  ctx.beginPath();
  ctx.roundRect(-56, -25, 56, 50, [25, 0, 0, 25]);
  ctx.fill();
  ctx.restore();

  ctx.textAlign = "left";
  ctx.fillStyle = "#8c9ba3";
  ctx.font = `400 24px ${font}`;
  ctx.fillText("08:30", 224, 112);
  ctx.fillStyle = "#ffffff";
  ctx.font = `500 41px ${font}`;
  ctx.fillText("Metformin", 224, 164);
  ctx.fillStyle = "#c9dce1";
  ctx.font = `400 28px ${font}`;
  ctx.fillText("1 tablet, 500 mg", 224, 206);
}

export function drawFace(ctx: CanvasRenderingContext2D, state: FaceState, font: string) {
  const scale = ctx.canvas.width / FACE_W;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.clearRect(0, 0, FACE_W, FACE_H);
  ctx.shadowBlur = 0;

  if (state.name === "pill") {
    pillCard(ctx, font);
    return;
  }

  const ink = state.name === "alert" ? AMBER : CYAN;
  ctx.fillStyle = ink;
  ctx.strokeStyle = ink;
  ctx.shadowColor = ink;
  ctx.shadowBlur = 26 * scale;

  if (state.countdown !== null) {
    ctx.textAlign = "center";
    ctx.font = `500 190px ${font}`;
    ctx.fillText(String(state.countdown), FACE_W / 2, 226);
    return;
  }

  if (state.name === "sleepy") {
    ctx.globalAlpha = 0.55;
    ctx.lineCap = "round";
    ctx.lineWidth = 10;
    for (const x of [EYE_L, EYE_R]) {
      ctx.beginPath();
      ctx.moveTo(x - 50, 152);
      ctx.quadraticCurveTo(x, 194, x + 50, 152);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(FACE_W / 2 - 18, 235);
    ctx.lineTo(FACE_W / 2 + 18, 235);
    ctx.stroke();
    ctx.globalAlpha = 1;
    return;
  }

  // The eyes have no pupils, so direction comes from the whole eye: it travels, the one on the
  // side VBot looks to grows, both narrow when looking down and stretch along a fast glance.
  const look = LOOKS[state.name];
  const { open, gazeX, gazeY, near, dashX, dashY } = state;
  for (const side of [-1, 1]) {
    const lead = side * gazeX;
    const w = look.w * (1 + 0.1 * lead + 0.12 * dashX - 0.06 * dashY + 0.1 * (1 - open));
    const full = look.h * (1 + 0.1 * lead - 0.14 * Math.max(0, gazeY) + 0.06 * Math.max(0, -gazeY) - 0.08 * dashX + 0.1 * dashY);
    const h = Math.max(9, full * open);
    const x = (side < 0 ? EYE_L : EYE_R) + gazeX * 42 - side * near * 11;
    const y = look.cy + gazeY * 27 + (1 - open) * look.h * 0.12;
    ctx.beginPath();
    ctx.roundRect(x - w / 2, y - h / 2, w, h, Math.min(look.r, h / 2));
    ctx.fill();
  }
  smile(ctx, FACE_W / 2 + gazeX * 20, look.mouthY + gazeY * 11, look.mouthW, look.mouthH, look.stroke);
}
