// Opens iPhone photos (HEIC) in browsers that cannot. Runs beside the page, so the page does not freeze.
importScripts("libheif.js" + location.search);
const ready = fetch("libheif.wasm" + location.search).then((r) => { if (!r.ok) throw new Error("decoder missing"); return r.arrayBuffer(); }).then((wasmBinary) => libheif({ wasmBinary }));
onmessage = async ({ data: { id, file, most } }) => {
  let all = [];
  try {
    const lib = await ready; if (lib.ready) await lib.ready; all = new lib.HeifDecoder().decode(new Uint8Array(await file.arrayBuffer())); const im = all[0]; if (!im) throw new Error("no picture inside");
    const width = im.get_width(), height = im.get_height(), px = new ImageData(width, height); await new Promise((ok, no) => im.display(px, (r) => (r ? ok() : no(new Error("cannot open")))));
    const k = Math.min(1, most / Math.max(width, height)), bmp = await createImageBitmap(px), c = new OffscreenCanvas(Math.round(width * k), Math.round(height * k)), g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(bmp, 0, 0, c.width, c.height); bmp.close();
    postMessage({ id, blob: await c.convertToBlob({ type: "image/jpeg", quality: 0.9 }) });
  } catch (e) { postMessage({ id, error: String(e?.message || e) }); } finally { all.forEach((x) => x.free?.()); }
};
