export function save(name, data, mime) {
  const url = URL.createObjectURL(new Blob([data], { type: mime })),
    a = document.createElement("a");
  a.download = name;
  a.href = url;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
// 8-bit fixed palette. Reset the GIF dictionary before the code width changes.
function gif(width, height) {
  const bytes = [],
    put = (...a) => bytes.push(...a),
    word = (n) => put(n & 255, n >> 8),
    str = (s) => put(...Array.from(s, (c) => c.charCodeAt(0)));
  str("GIF89a");
  word(width);
  word(height);
  put(247, 255, 0);
  for (let i = 0; i < 256; i++)
    put(
      Math.round(((i >> 5) * 255) / 7),
      Math.round((((i >> 2) & 7) * 255) / 7),
      (i & 3) * 85
    );
  put(33, 255, 11);
  str("NETSCAPE2.0");
  put(3, 1, 0, 0, 0);
  return {
    add(pixels, delay) {
      put(33, 249, 4, 4);
      word(delay);
      put(0, 0, 44, 0, 0, 0, 0);
      word(width);
      word(height);
      put(0, 8);
      const block = [];
      let bits = 0,
        value = 0;
      function send(n) {
        value |= n << bits;
        bits += 9;
        while (bits >= 8) {
          block.push(value & 255);
          value >>= 8;
          bits -= 8;
        }
      }
      for (let i = 0; i < pixels.length; i += 4) {
        if (i % 1000 === 0) send(256);
        send(
          (pixels[i] & 224) | ((pixels[i + 1] >> 3) & 28) | (pixels[i + 2] >> 6)
        );
      }
      send(257);
      if (bits) block.push(value);
      for (let j = 0; j < block.length; j += 255) {
        const sub = block.slice(j, j + 255);
        put(sub.length, ...sub);
      }
      put(0);
    },
    finish() {
      put(59);
      return new Uint8Array(bytes);
    },
  };
}
export async function exportCanvas(getSVG, type, count, position, delay) {
  const animated = type === "GIF",
    canvas = document.createElement("canvas");
  canvas.width = animated ? 560 : 1600;
  canvas.height = animated ? 238 : 680;
  const ctx = canvas.getContext("2d"),
    encoder = animated ? gif(canvas.width, canvas.height) : null;
  const total = animated ? Math.min(60, count) : 1;
  for (let j = 0; j < total; j++) {
    const i = animated
      ? Math.round((j * (count - 1)) / Math.max(1, total - 1))
      : position;
    const svg = getSVG(i),
      data = new XMLSerializer().serializeToString(svg);
    if (type === "SVG") return save("链表.svg", data, "image/svg+xml");
    const url = URL.createObjectURL(
      new Blob([data], { type: "image/svg+xml" })
    );
    const img = new Image();
    img.src = url;
    await img.decode();
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(url);
    if (animated)
      encoder.add(
        ctx.getImageData(0, 0, canvas.width, canvas.height).data,
        j === total - 1 ? 140 : Math.min(120, Math.round(delay / 10))
      );
    else canvas.toBlob((blob) => save("链表.png", blob, "image/png"));
  }
  if (animated) save("演示.gif", encoder.finish(), "image/gif");
}
