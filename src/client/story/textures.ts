import * as T from "three";
type Pen = CanvasRenderingContext2D;
export function texture(
  width: number,
  height: number,
  paint: (c: Pen) => void,
) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  paint(canvas.getContext("2d")!);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}
function dot(c: Pen, x: number, y: number, r: number, color: string, ry = r) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, r, ry, 0, 0, Math.PI * 2);
  c.fill();
}
function type(
  c: Pen,
  s: string,
  y: number,
  px: number,
  color: string,
  x = 300,
  weight = 600,
) {
  c.textAlign = "center";
  c.font = weight + " " + px + 'px "Avenir Next",Arial,sans-serif';
  c.fillStyle = color;
  c.fillText(s, x, y);
}
function panel(
  c: Pen,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string | CanvasGradient,
  r = 30,
) {
  c.fillStyle = color;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
}
function portrait(c: Pen) {
  const hair = "#403246",
    skin = "#d67c55";
  c.save();
  c.beginPath();
  c.arc(300, 424, 175, 0, 7);
  c.clip();
  dot(c, 300, 424, 176, "#ffd681");
  dot(c, 300, 618, 155, "#227977", 103);
  panel(c, 265, 467, 70, 95, skin);
  dot(c, 300, 396, 101, hair, 118);
  for (const x of [201, 399]) dot(c, x, 430, 21, skin, 30);
  dot(c, 300, 416, 94, "#ed9462", 112);
  dot(c, 300, 320, 92, hair, 45);
  dot(c, 272, 302, 76, hair, 40);
  dot(c, 264, 296, 63, "#f0d6ba", 21);
  dot(c, 361, 340, 38, hair, 47);
  dot(c, 258, 337, 74, hair, 41);
  panel(c, 219, 417, 162, 7, hair);
  for (const x of [257, 343]) {
    dot(c, x, 420, 38, "#342438");
    dot(c, x, 420, 31, "#ffbd89");
    dot(c, x, 420, 6, hair, 10);
    dot(c, x - 2, 416, 2, "#fff");
    dot(c, x, 379, 23, hair, 5);
  }
  dot(c, 300, 445, 13, "#d36c46", 9);
  dot(c, 300, 473, 29, hair, 19);
  dot(c, 300, 481, 15, "#ff9b84", 6);
  for (const side of [-1, 1]) {
    c.save();
    c.translate(300 + side * 24, 465);
    c.rotate(side * 0.26);
    dot(c, 0, 0, 32, hair, 11);
    c.restore();
  }
  c.restore();
}
export function screen(i: number) {
  return texture(600, 1200, (c) => {
    const dark = i === 0 || i === 5;
    const g = c.createLinearGradient(0, 0, 450, 1200);
    g.addColorStop(0, dark ? "#304467" : "#fff8e6");
    g.addColorStop(1, dark ? "#10172e" : "#f2dfcb");
    panel(c, 0, 0, 600, 1200, g, 65);
    const ink = dark ? "#fff8e7" : "#19213a";
    type(c, "9:41", 60, 28, ink, 89);
    panel(c, 212, 22, 176, 46, "#080b12");
    for (let j = 0; j < 4; j++)
      panel(c, 453 + j * 11, 58 - j * 6, 7, 9 + j * 6, ink, 2);
    panel(c, 510, 42, 44, 23, ink, 6);
    if (dark) {
      portrait(c);
      type(c, i ? "Sunday morning" : "Incoming call", 176, 40, "#ffe0ac");
      type(c, "Papa", 723, 112, ink);
      if (!i) {
        for (let j = 0; j < 27; j++)
          dot(
            c,
            144 + j * 12,
            814,
            4,
            "#ffc67c",
            6 + Math.sin(j * 7) ** 2 * (1 - Math.abs(j - 13) / 14) * 33,
          );
        for (const x of [145, 455]) {
          dot(c, x, 986, 77, x < 300 ? "#ed624e" : "#34af8c");
          c.save();
          c.translate(x, 986);
          c.rotate(x < 300 ? 2.4 : 0);
          c.strokeStyle = "white";
          c.lineWidth = 17;
          c.lineCap = "round";
          c.beginPath();
          c.moveTo(-24, -32);
          c.bezierCurveTo(-45, -15, 13, 44, 32, 25);
          c.stroke();
          c.lineWidth = 22;
          c.beginPath();
          c.moveTo(-24, -32);
          c.lineTo(-17, -22);
          c.moveTo(32, 25);
          c.lineTo(22, 18);
          c.stroke();
          c.restore();
          type(c, x < 300 ? "Decline" : "Answer", 1122, 29, ink, x);
        }
      } else {
        type(c, "One question.", 866, 46, ink);
        type(c, "Then wait.", 932, 46, ink);
      }
      return;
    }
    type(c, "Awaaz Relay", 159, 49, ink);
    panel(c, 45, 206, 510, 4, "#d6c4ae");
    type(
      c,
      ["", "LISTENING", "MY REPLIES", "YOUR REPLY", "VISIT NOTES"][i]!,
      313,
      32,
      "#863a23",
    );
    const lines = [
      [],
      ["“Can you", "hear me,", "beta?”"],
      ["Papa, give", "me a", "minute."],
      ["Papa, abhi", "pakka nahi", "pata."],
      ["I’m resting.", "I’ll know", "more soon."],
    ][i]!;
    lines.forEach((s, k) => type(c, s, 479 + k * 94, 72, ink));
    if (i === 1) {
      for (let j = 0; j < 27; j++)
        dot(
          c,
          105 + j * 15,
          805,
          5,
          "#bc4c21",
          8 + Math.sin(j * 7) ** 2 * (1 - Math.abs(j - 13) / 14) * 62,
        );
    }
    if (i === 2) type(c, "★  Pinned", 824, 44, "#96401e");
    if (i === 3) type(c, "पापा, अभी पक्का नहीं पता।", 815, 40, ink);
    if (i === 4) type(c, "Family update", 822, 39, ink);
    panel(c, 56, 950, 488, 134, i === 1 ? "#25314e" : "#b04020", 45);
    type(
      c,
      ["", "Stop listening", "Add to draft", "Speak", "Show family"][i]!,
      1034,
      48,
      "#fff",
    );
    panel(c, 200, 1150, 200, 9, ink);
  });
}
export function wood() {
  return texture(1024, 1024, (c) => {
    c.fillStyle = "#7b4534";
    c.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 4200; i++) {
      const y = Math.random() * 1024;
      c.strokeStyle = i % 2 ? "#39190c21" : "#ffc18f15";
      c.lineWidth = Math.random() * 1.4;
      c.beginPath();
      c.moveTo(0, y);
      c.bezierCurveTo(
        200,
        y + Math.random() * 8,
        740,
        y - Math.random() * 7,
        1024,
        y,
      );
      c.stroke();
    }
  });
}
export function skyline() {
  return texture(2048, 1024, (c) => {
    const sky = c.createLinearGradient(0, 0, 0, 1024);
    sky.addColorStop(0, "#0c1c3b");
    sky.addColorStop(0.48, "#32496f");
    sky.addColorStop(0.8, "#bb7f83");
    sky.addColorStop(1, "#ffd391");
    c.fillStyle = sky;
    c.fillRect(0, 0, 2048, 1024);
    for (let k = 0; k < 3; k++) {
      for (let x = 0; x < 2048;) {
        const y = 510 + 100 * k + Math.random() * 230,
          w = 48 + Math.random() * 145;
        c.fillStyle = ["#364264", "#222f51", "#131f3a"][k]!;
        c.fillRect(x, y, w, 1024);
        c.fillRect(x + w * 0.33, y - 17, w / 3, 18);
        for (let a = x + 12; a < x + w - 12; a += 19)
          for (let b = y + 20; b < 1024; b += 29)
            if (Math.random() < 0.36) {
              c.fillStyle = Math.random() < 0.6 ? "#ffc58a" : "#a4c5f2";
              c.globalAlpha = 0.3 + Math.random() * 0.7;
              c.fillRect(a, b, 8, 13);
              c.globalAlpha = 1;
            }
        x += w + 4;
      }
    }
  });
}
