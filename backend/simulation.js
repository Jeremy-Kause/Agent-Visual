const DELAY = (ms) => new Promise((r) => setTimeout(r, ms));

function emit(io, nodeId, status, message) {
  io.emit("agent_update", { agent_id: nodeId, status, message, timestamp: new Date().toISOString() });
  console.log(`[SIM] ${nodeId} [${status}] ${message}`);
}

async function runSimulation(io, prompt) {
  // Reset semua ke idle
  ["#MA", "#SA1", "#SA2", "#SK1", "#SK2", "#MCP1", "#API1"].forEach(id => emit(io, id, "idle", ""));
  await DELAY(600);

  // ── Main Agent menerima prompt ──────────────────────
  emit(io, "#MA", "running", `Menerima prompt: "${prompt}"`);
  await DELAY(1600);

  emit(io, "#MA", "running", "Menyusun rencana eksekusi...");
  await DELAY(1400);

  // ── Delegasi ke Sub-Agent 1 ─────────────────────────
  emit(io, "#MA",  "running", "Mendelegasikan ke Web Researcher...");
  emit(io, "#SA1", "running", "Menerima tugas dari Main Agent");
  await DELAY(1400);

  emit(io, "#SK1", "running", "Mencari informasi...");
  await DELAY(2000);

  emit(io, "#SK1", "done", "14 hasil ditemukan");
  await DELAY(600);

  emit(io, "#SA1", "running", "Merangkum hasil pencarian...");
  await DELAY(1800);
  emit(io, "#SA1", "done", "Riset selesai");
  await DELAY(400);

  // ── Delegasi ke Sub-Agent 2 ─────────────────────────
  emit(io, "#MA",  "running", "Mendelegasikan ke Code Generator...");
  emit(io, "#SA2", "running", "Menerima tugas dari Main Agent");
  await DELAY(1200);

  emit(io, "#MCP1", "running", "Memuat dokumentasi dari Context7...");
  await DELAY(2200);
  emit(io, "#MCP1", "done", "Docs dimuat");
  await DELAY(400);

  emit(io, "#SA2", "running", "Menulis kode...");
  await DELAY(2400);

  emit(io, "#SK2", "running", "Menjalankan unit test...");
  await DELAY(2000);
  emit(io, "#SK2", "done", "12/12 test passed");
  await DELAY(400);

  emit(io, "#API1", "running", "Membuat Pull Request...");
  await DELAY(1800);
  emit(io, "#API1", "done", "PR #42 dibuat");
  await DELAY(400);

  emit(io, "#SA2", "done", "Implementasi selesai");
  await DELAY(400);

  // ── Main Agent selesai ──────────────────────────────
  emit(io, "#MA", "running", "Menyusun laporan akhir...");
  await DELAY(1600);
  emit(io, "#MA", "done", "Semua task selesai");

  console.log("[SIM] Selesai.");
}

module.exports = { runSimulation };
