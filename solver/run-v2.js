"use strict";
// One fresh Emscripten runtime per case, isolated from the UI and the other cases.
async function resource(file, hashes) {
  const r = await fetch(file + ".bin");
  if (!r.ok) throw Error(file + " HTTP " + r.status);
  const buf = await new Response(
    r.body.pipeThrough(new DecompressionStream("gzip")),
  ).arrayBuffer();
  const digest = await crypto.subtle.digest("SHA-256", buf);
  if (
    Array.from(new Uint8Array(digest), (x) =>
      x.toString(16).padStart(2, "0"),
    ).join("") !== hashes[file]
  )
    throw Error(file + " integrity check failed");
  return new Uint8Array(buf);
}
function extract(eso) {
  const lines = eso.split(/\r?\n/);
  if (!lines[0].includes("Version 26.1."))
    throw Error("Engine version mismatch");
  const defs = new Map();
  let i = 1;
  for (
    ;
    i < lines.length && !lines[i].startsWith("End of Data Dictionary");
    i++
  ) {
    const line = lines[i];
    if (!line.includes("!Hourly")) continue;
    const id = Number(line.split(",")[0]);
    if (/Surface (Inside|Outside) Face Temperature \[C\]/.test(line)) defs.set(id, 2);
    if (line.includes("Zone Ideal Loads Supply Air Total Cooling Energy [J]"))
      defs.set(id, 0);
    if (line.includes("Zone Ideal Loads Supply Air Total Heating Energy [J]"))
      defs.set(id, 1);
  }
  if (new Set(defs.values()).size !== 3)
    throw Error("Missing hourly variables");
  const results = [
    new Float64Array(8760),
    new Float64Array(8760),
    new Float64Array(8760).fill(-Infinity),
  ];
  const seen = new Set();
  let hour = -1;
  for (i++; i < lines.length; i++) {
    const [key, raw, , , , hh] = lines[i].split(",");
    const id = Number(key);
    if (id === 2) {
      if (hour >= 0 && seen.size !== defs.size)
        throw Error("Incomplete record " + hour);
      seen.clear();
      hour++;
      if (+raw !== 1 + Math.floor(hour / 24) || +hh !== 1 + (hour % 24))
        throw Error("Invalid time sequence");
    } else if (defs.has(id)) {
      const value = Number(raw),
        col = defs.get(id);
      if (!Number.isFinite(value) || !raw.trim() || hour < 0 || seen.has(id))
        throw Error("Invalid data " + hour);
      seen.add(id);
      if (col === 2) results[2][hour] = Math.max(value, results[2][hour]);
      else results[col][hour] += value / 3600000;
    }
  }
  if (hour !== 8759 || seen.size !== defs.size) throw Error("Incomplete year");
  return results;
}
self.onmessage = async ({ data: { idf, epw } }) => {
  const log = [];
  function write(s) {
    log.push(String(s));
    if (log.length > 30) log.shift();
  }
  try {
    const hashes = await (await fetch("hashes.json")).json();
    const [wasmBinary, idd, fluids, glycol] = await Promise.all(
      ["core", "dictionary", "fluids", "glycol"].map((name) =>
        resource(name, hashes),
      ),
    );
    await new Promise((resolve, reject) => {
      self.Module = {
        noInitialRun: true,
        wasmBinary,
        print: write,
        printErr: write,
        onAbort: reject,
        onRuntimeInitialized: resolve,
      };
      importScripts("energyplus.js");
    });
    const m = self.Module,
      fs = m.FS;
    fs.mkdir("/datasets");
    fs.writeFile("/datasets/FluidPropertiesRefData.idf", fluids);
    fs.writeFile("/datasets/GlycolPropertiesRefData.idf", glycol);
    fs.writeFile("/Energy+.idd", idd);
    fs.writeFile("/in.idf", idf);
    fs.writeFile("/site.epw", epw);
    for (const d of ["/proc", "/proc/self"])
      if (!fs.analyzePath(d).exists) fs.mkdir(d);
    const args = ["-w", "/site.epw", "/in.idf"];
    fs.writeFile("/proc/self/cmdline", ["energyplus", ...args, ""].join("\0"));
    let code;
    try {
      code = m.callMain(args);
    } catch (e) {
      if (e.status !== 0) throw e;
      code = 0;
    }
    const errors = fs.readFile("/eplusout.err", { encoding: "utf8" });
    if (code || !errors.includes("EnergyPlus Completed Successfully"))
      throw Error(errors.slice(-550));
    const rows = extract(fs.readFile("/eplusout.eso", { encoding: "utf8" }));
    self.postMessage(
      { rows, summary: errors.trim().split("\n").pop() },
      rows.map((x) => x.buffer),
    );
  } catch (e) {
    self.postMessage({ error: String(e) + " " + log.join("\n").slice(-480) });
  }
};
