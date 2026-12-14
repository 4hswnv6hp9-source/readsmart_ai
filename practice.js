let T = null;
const norm = s => String(s || "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
const isOk = (q, a) => !!a && q.ans.some(x => norm(x) === norm(a));
const fmt = s => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
const ABCD = "ABCD";

function practice() {
  const opts = [
    ["Academic: full test, Passages 1–3 (60 min)", ["a1", "a2", "a3"]],
    ["Academic: Passage 1 only", ["a1"]], ["Academic: Passage 2 only", ["a2"]], ["Academic: Passage 3 only", ["a3"]],
    ["General Training: Reading section (60 min)", ["g1"]]];
  $("#app").innerHTML = `<h1 style="font-size:36px">Reading practice</h1>
  <p class="mute">Original practice passages, shorter than the real test and not official IELTS material. Every start gives you the 60-minute timer.</p>
  <div class="cards">${opts.map((o, i) => `<button class="card pick" data-i="${i}"><b>${o[0]}</b></button>`).join("")}</div>`;
  document.querySelectorAll(".pick").forEach(b => b.onclick = () => startTest(opts[b.dataset.i][1]));
}

function startTest(ids) {
  const ps = ids.map(id => PASSAGES.find(p => p.id === id));
  let g = 0; ps.forEach(p => p.groups.forEach(gr => gr.qs.forEach(q => { q.g = ++g; })));
  T = { ps, ans: {}, cur: 0, left: 3600, hl: false, html: {}, exam: ps[0].exam, done: false };
  drawTest();
  clearInterval(window.__tm);
  window.__tm = setInterval(() => {
    T.left--; const t = $("#tm"); if (t) { t.textContent = fmt(T.left); t.classList.toggle("warn", T.left < 300); }
    if (T.left <= 0) submit(true);
  }, 1000);
}

const allQ = () => T.ps.flatMap(p => p.groups.flatMap(gr => gr.qs.map(q => ({ ...q, pid: p.id }))));

function drawTest() {
  $("#app").innerHTML = `<div class="tbar"><span class="time" id="tm" role="timer">${fmt(T.left)}</span>
   <div class="tabs" id="tabs"></div><button class="btn alt" id="hl" aria-pressed="false">Highlight: off</button><button class="btn" id="sub">Submit</button></div>
   <div id="warn" role="status"></div><div class="qnav" id="qn" aria-label="Question navigation"></div>
   <div class="split"><article class="card pass" id="pt"></article><div class="card" id="qa"></div></div>`;
  $("#hl").onclick = () => { T.hl = !T.hl; $("#hl").setAttribute("aria-pressed", T.hl); $("#hl").textContent = "Highlight: " + (T.hl ? "on" : "off"); $("#pt").classList.toggle("hling", T.hl); };
  $("#sub").onclick = () => {
    const un = allQ().filter(q => !T.ans[q.g]).length;
    if (un && !$("#sub").dataset.c) { $("#sub").dataset.c = 1; $("#sub").textContent = "Submit anyway"; $("#warn").innerHTML = `<div class="msg info">You have ${un} unanswered question${un > 1 ? "s" : ""}. Press Submit anyway to finish, or keep working.</div>`; return; }
    submit(false);
  };
  drawPassage(0);
}

function saveHl() { const p = $("#pt"); if (p && T.ps[T.cur]) T.html[T.cur] = p.innerHTML; }
function drawPassage(i) {
  if (document.getElementById("pt").innerHTML) saveHl();
  T.cur = i; const p = T.ps[i];
  $("#tabs").innerHTML = T.ps.length > 1 ? T.ps.map((x, k) => `<button class="tab" data-k="${k}" ${k === i ? 'aria-current="true"' : ""}>${x.exam === "academic" ? "Passage " + x.part : "Section " + x.part}</button>`).join("") : "";
  document.querySelectorAll(".tab").forEach(b => b.onclick = () => drawPassage(+b.dataset.k));
  $("#pt").className = "card pass" + (T.hl ? " hling" : "");
  $("#pt").innerHTML = T.html[i] || `<h2>${esc(p.title)}</h2>` + p.paras.map(x => `<p><span class="pl" aria-hidden="true">${x.l}</span>${esc(x.t)}</p>`).join("");
  $("#pt").onmouseup = $("#pt").ontouchend = hlSelection;
  $("#pt").onclick = e => { if (e.target.classList.contains("u")) { const m = e.target; m.replaceWith(...m.childNodes); } };
  let h = "";
  p.groups.forEach(gr => {
    const a = gr.qs[0].g, b = gr.qs[gr.qs.length - 1].g;
    h += `<h3 class="sec">Question${a === b ? " " + a : "s " + a + "–" + b}</h3><p class="mute">${esc(gr.instr)}</p>`;
    if (gr.extra) h += `<div class="card tint">${gr.extra.map(x => `<div>${esc(x)}</div>`).join("")}</div>`;
    gr.qs.forEach(q => { h += `<div class="q" id="q${q.g}"><p><b class="n">${q.g}</b>${esc(q.text)}</p>${input(q)}</div>`; });
  });
  $("#qa").innerHTML = h;
  document.querySelectorAll("#qa [data-g]").forEach(el => {
    el.addEventListener("input", () => { const v = el.type === "radio" ? (el.checked ? el.value : null) : el.value.trim(); if (v !== null) { T.ans[el.dataset.g] = v; drawNav(); } });
  });
  drawNav();
}
function input(q) {
  const v = T.ans[q.g] || "";
  if (q.type === "mc") return `<div class="opts mc">${q.opts.map((o, k) => `<label><input type="radio" name="q${q.g}" data-g="${q.g}" value="${ABCD[k]}" ${v === ABCD[k] ? "checked" : ""}><span><b>${ABCD[k]}</b> ${esc(o)}</span></label>`).join("")}</div>`;
  if (q.opts) return `<div class="opts">${q.opts.map(o => `<label><input type="radio" name="q${q.g}" data-g="${q.g}" value="${o}" ${v === o ? "checked" : ""}><span>${o}</span></label>`).join("")}</div>`;
  return `<input class="txt" type="text" data-g="${q.g}" value="${esc(v)}" autocomplete="off" aria-label="Answer for question ${q.g}">`;
}
function drawNav() {
  $("#qn").innerHTML = allQ().map(q => `<button class="qb ${T.ans[q.g] ? "on" : ""}" data-g="${q.g}" data-p="${q.pid}" aria-label="Question ${q.g}${T.ans[q.g] ? ", answered" : ""}">${q.g}</button>`).join("");
  document.querySelectorAll(".qb").forEach(b => b.onclick = () => {
    const k = T.ps.findIndex(p => p.id === b.dataset.p); if (k !== T.cur) drawPassage(k);
    const el = document.getElementById("q" + b.dataset.g); el.scrollIntoView({ behavior: "smooth", block: "center" }); const i = el.querySelector("input"); if (i) i.focus();
  });
}
function hlSelection() {
  if (!T.hl) return; const s = getSelection(); if (s.isCollapsed) return;
  const r = s.getRangeAt(0); if (!$("#pt").contains(r.commonAncestorContainer)) return;
  try { const m = document.createElement("mark"); m.className = "u"; r.surroundContents(m); }
  catch (_) { $("#warn").innerHTML = `<div class="msg info">Select text inside one paragraph to highlight it. Click a highlight to remove it.</div>`; }
  s.removeAllRanges();
}

async function submit(auto) {
  if (T.done) return; T.done = true; clearInterval(window.__tm); saveHl();
  const used = 3600 - T.left;
  $("#app").innerHTML = `<p><span class="spin"></span>${auto ? "Time is up. " : ""}Checking your answers and preparing feedback…</p>`;
  const rows = [];
  T.ps.forEach(p => p.groups.forEach(gr => gr.qs.forEach(q => {
    const ua = T.ans[q.g] || ""; const ca = q.type === "mc" ? `${q.ans[0]}. ${q.opts[ABCD.indexOf(q.ans[0])]}` : q.ans[0];
    rows.push({ pid: p.id, g: q.g, type: q.type, text: q.text, ua: q.type === "mc" && ua ? `${ua}. ${q.opts[ABCD.indexOf(ua)]}` : ua, ca, ok: isOk(q, ua), ev: q.ev });
  })));
  let recs = [], aiFail = false;
  const rs = await Promise.allSettled(T.ps.map(p => {
    const items = rows.filter(r => r.pid === p.id);
    return callAI("explain", { passage: p.paras.map(x => x.l + ". " + x.t).join("\n"), items: items.map(r => ({ question: r.text, type: TN[r.type], user_answer: r.ua || "(no answer)", correct_answer: r.ca, evidence: r.ev, is_correct: r.ok })) });
  }));
  rs.forEach((r, k) => {
    const items = rows.filter(x => x.pid === T.ps[k].id);
    if (r.status === "fulfilled" && Array.isArray(r.value.results)) { items.forEach((it, i) => { const e = r.value.results[i]; if (e) { it.why = e.explanation; it.trap = e.trap; } }); recs.push(...(r.value.recommendations || [])); }
    else aiFail = true;
  });
  const total = rows.length, correct = rows.filter(r => r.ok).length;
  let saved = false, saveErr = "";
  try {
    const s = await sb.from("practice_sessions").insert({ user_id: user.id, exam_type: T.exam, passage_title: T.ps.map(p => p.title).join(" + "), total, correct, duration_seconds: used }).select().single();
    if (s.error) throw s.error;
    const a = await sb.from("answers").insert(rows.map(r => ({ session_id: s.data.id, user_id: user.id, question_type: r.type, question_text: r.text, user_answer: r.ua, correct_answer: r.ca, is_correct: r.ok, explanation: r.why || null }))).select("id");
    if (a.error) throw a.error;
    const bad = rows.map((r, i) => ({ r, id: a.data[i]?.id })).filter(x => !x.r.ok);
    if (bad.length) { const m = await sb.from("mistakes").insert(bad.map(x => ({ user_id: user.id, answer_id: x.id, question_type: x.r.type, note: x.r.trap || x.r.why || null }))); if (m.error) throw m.error; }
    saved = true;
  } catch (e) { saveErr = e.message; }
  showResults(rows, total, correct, [...new Set(recs)].slice(0, 5), aiFail, saved, saveErr);
}

function showResults(rows, total, correct, recs, aiFail, saved, saveErr) {
  const acc = total ? Math.round(100 * correct / total) : 0, by = {};
  rows.forEach(r => { by[r.type] = by[r.type] || [0, 0]; by[r.type][1]++; if (r.ok) by[r.type][0]++; });
  const weak = Object.entries(by).filter(([, v]) => v[0] / v[1] < 0.6).map(([k]) => TN[k]);
  $("#app").innerHTML = `<div class="score" tabindex="-1" id="sc"><div>Your result</div><big>${correct}/${total} · ${acc}%</big>
   <div>${correct} correct · ${total - correct} incorrect</div></div>
  ${saved ? `<div class="msg ok">Saved to your progress.</div>` : `<div class="msg err">Your results could not be saved: ${esc(saveErr)}</div>`}
  ${aiFail ? `<div class="msg err">AI explanations are unavailable right now, so some answers show evidence only. Your score is still correct.</div>` : ""}
  <div class="cards"><div class="card"><h3>Performance by question type</h3>${Object.entries(by).map(([k, v]) => { const p = Math.round(100 * v[0] / v[1]); return `<p style="margin:12px 0 4px"><b>${TN[k]}</b> · ${v[0]}/${v[1]}</p><div class="prog"><i style="width:${p}%"></i></div>`; }).join("")}</div>
  <div class="card tint"><h3>Areas to improve</h3>${weak.length ? `<ul>${weak.map(w => `<li>${w}</li>`).join("")}</ul>` : `<p>No question type fell below 60%. Keep practising to stay consistent.</p>`}
  ${recs.length ? `<h3 style="margin-top:14px">Recommendations</h3><ul>${recs.map(r => `<li>${esc(r)}</li>`).join("")}</ul>` : ""}</div></div>
  <h2>Review every answer</h2>${rows.map(r => `<div class="res ${r.ok ? "r1" : "r0"}"><b>Question ${r.g}</b> · ${TN[r.type]} · <span class="tag">${r.ok ? "Correct" : (r.ua ? "Incorrect" : "Not answered")}</span>
  <p>${esc(r.text)}</p><dl><dt>Your answer</dt><dd>${esc(r.ua) || "–"}</dd><dt>Correct answer</dt><dd>${esc(r.ca)}</dd><dt>Evidence</dt><dd>${esc(r.ev)}</dd>
  ${r.why ? `<dt>Why</dt><dd>${esc(r.why)}</dd>` : ""}${r.trap ? `<dt>Common trap</dt><dd>${esc(r.trap)}</dd>` : ""}</dl></div>`).join("")}
  <div class="row"><button class="btn" id="again">Practise again</button><a class="btn alt" href="#/dashboard">Go to dashboard</a></div>`;
  $("#sc").focus(); $("#again").onclick = practice;
}
