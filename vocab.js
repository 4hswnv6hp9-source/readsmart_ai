const INTERVALS = [1, 2, 4, 8, 16];
const todayStr = () => new Date().toISOString().slice(0, 10);
const addDays = n => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
const must = r => { if (r.error) throw r.error; return r.data; };

function vocab() {
  $("#app").innerHTML = `<h1 style="font-size:36px">Vocabulary builder</h1><div class="tabs sub" id="vt"></div><div id="vb"></div>`;
  const tabs = [["words", "My words"], ["extract", "Extract from passage"], ["cards", "Flashcards"], ["quiz", "Quiz"]];
  const fns = { words: vWords, extract: vExtract, cards: vCards, quiz: vQuiz };
  const show = k => {
    $("#vt").innerHTML = tabs.map(t => `<button class="tab" data-k="${t[0]}" ${t[0] === k ? 'aria-current="true"' : ""}>${t[1]}</button>`).join("");
    document.querySelectorAll("#vt .tab").forEach(b => b.onclick = () => show(b.dataset.k));
    $("#vb").innerHTML = `<p><span class="spin"></span>Loading…</p>`;
    fns[k]().catch(e => { $("#vb").innerHTML = `<div class="msg err">${esc(e.message)}</div>`; });
  };
  show("words");
}
const wordCard = (w, actions) => `<div class="card"><h3>${esc(w.word)} ${w.cefr ? `<span class="pill">${esc(w.cefr)}</span>` : ""}</h3>
  <p>${esc(w.definition)}</p>${w.uzbek ? `<p><b>Uzbek:</b> ${esc(w.uzbek)}</p>` : ""}
  ${(w.synonyms || []).length ? `<p class="mute">Synonyms: ${(w.synonyms || []).map(esc).join(", ")}</p>` : ""}
  ${w.example ? `<blockquote>${esc(w.example)}</blockquote>` : ""}${w.ielts_context ? `<p class="mute"><b>IELTS context:</b> ${esc(w.ielts_context)}</p>` : ""}${actions}</div>`;

async function vWords() {
  const rows = must(await sb.from("vocabulary").select("*").order("created_at", { ascending: false }));
  if (!rows.length) { $("#vb").innerHTML = `<div class="card tint"><p>You have not saved any words yet. Use <b>Extract from passage</b> to find useful words and save them.</p></div>`; return; }
  const learned = rows.filter(r => r.learned).length;
  $("#vb").innerHTML = `<p class="mute">${rows.length} saved · ${learned} learned</p><div class="cards">${rows.map(w => wordCard(w, `<div class="row"><button class="btn alt" data-a="l" data-id="${w.id}" data-v="${w.learned}">${w.learned ? "Mark as not learned" : "Mark as learned"}</button><button class="btn alt" data-a="d" data-id="${w.id}">Remove</button></div>`)).join("")}</div>`;
  document.querySelectorAll("#vb [data-a]").forEach(b => b.onclick = async () => {
    b.disabled = true;
    try {
      if (b.dataset.a === "l") must(await sb.from("vocabulary").update({ learned: b.dataset.v !== "true" }).eq("id", b.dataset.id));
      else must(await sb.from("vocabulary").delete().eq("id", b.dataset.id));
      await vWords();
    } catch (e) { alert(e.message); b.disabled = false; }
  });
}

async function vExtract() {
  $("#vb").innerHTML = `<label for="vt2">Paste a passage</label><textarea id="vt2" maxlength="12000"></textarea><div class="row"><button class="btn" id="vgo">Find vocabulary</button></div><div id="vo" role="status"></div>`;
  $("#vgo").onclick = async () => {
    const text = $("#vt2").value.trim(), o = $("#vo");
    if (text.length < 200) { o.innerHTML = `<div class="msg err">Please paste a longer passage (at least 200 characters).</div>`; return; }
    $("#vgo").disabled = true; o.innerHTML = `<p><span class="spin"></span>Finding useful words…</p>`;
    try {
      const r = await callAI("vocab", { text }); const words = r.words || [];
      o.innerHTML = `<div class="cards">${words.map((w, i) => wordCard(w, `<div class="row"><button class="btn" data-i="${i}">Save word</button></div>`)).join("")}</div>`;
      o.querySelectorAll("[data-i]").forEach(b => b.onclick = async () => {
        const w = words[b.dataset.i]; b.disabled = true;
        try {
          must(await sb.from("vocabulary").upsert({ user_id: user.id, word: String(w.word).toLowerCase(), definition: w.definition, uzbek: w.uzbek, synonyms: w.synonyms, example: w.example, cefr: w.cefr, ielts_context: w.ielts_context }, { onConflict: "user_id,word", ignoreDuplicates: true }));
          b.textContent = "Saved";
        } catch (e) { b.disabled = false; alert(e.message); }
      });
    } catch (e) { o.innerHTML = `<div class="msg err">${esc(e.message)}</div>`; }
    $("#vgo").disabled = false;
  };
}

async function review(w, ok) {
  const box = ok ? Math.min(5, w.box + 1) : 1;
  must(await sb.from("vocabulary").update({ box, next_review: addDays(INTERVALS[box - 1]) }).eq("id", w.id));
}
async function vCards() {
  const due = must(await sb.from("vocabulary").select("*").eq("learned", false).lte("next_review", todayStr()).order("next_review"));
  if (!due.length) { $("#vb").innerHTML = `<div class="card tint"><p>No flashcards are due today. Save more words, or come back tomorrow.</p></div>`; return; }
  let i = 0;
  const draw = () => {
    if (i >= due.length) { $("#vb").innerHTML = `<div class="msg ok">Review finished. Cards you knew will come back later; cards you missed return tomorrow.</div>`; return; }
    const w = due[i];
    $("#vb").innerHTML = `<p class="mute">${due.length - i} left today</p><div class="card flash"><h2>${esc(w.word)}</h2><div id="bk" hidden>${wordCard(w, "")}</div><div class="row"><button class="btn" id="sh">Show answer</button></div></div>`;
    $("#sh").onclick = () => { $("#bk").hidden = false; $("#sh").parentElement.innerHTML = `<button class="btn alt" id="ag">Again</button><button class="btn" id="gt">Got it</button>`;
      const go = ok => async () => { try { await review(w, ok); } catch (e) { alert(e.message); } i++; draw(); };
      $("#ag").onclick = go(false); $("#gt").onclick = go(true); };
  };
  draw();
}

async function vQuiz() {
  const all = must(await sb.from("vocabulary").select("*"));
  if (all.length < 4) { $("#vb").innerHTML = `<div class="card tint"><p>Save at least 4 words to take a quiz. You have ${all.length}.</p></div>`; return; }
  const qs = [...all].sort(() => Math.random() - .5).slice(0, 5); let i = 0, score = 0;
  const draw = () => {
    if (i >= qs.length) { $("#vb").innerHTML = `<div class="score"><div>Quiz result</div><big>${score}/${qs.length}</big></div><div class="row"><button class="btn" id="re">Take another quiz</button></div>`; $("#re").onclick = () => vQuiz().catch(e => $("#vb").innerHTML = `<div class="msg err">${esc(e.message)}</div>`); return; }
    const w = qs[i], opts = [w, ...all.filter(x => x.id !== w.id).sort(() => Math.random() - .5).slice(0, 3)].sort(() => Math.random() - .5);
    $("#vb").innerHTML = `<p class="mute">Question ${i + 1} of ${qs.length}</p><div class="card"><h3>${esc(w.definition)}</h3><div class="opts mc">${opts.map(o => `<label><input type="radio" name="vq" value="${o.id}"><span>${esc(o.word)}</span></label>`).join("")}</div><div id="fb" role="status"></div></div>`;
    document.querySelectorAll("[name=vq]").forEach(r => r.onchange = async () => {
      const ok = r.value === w.id; if (ok) score++;
      document.querySelectorAll("[name=vq]").forEach(x => x.disabled = true);
      $("#fb").innerHTML = `<div class="msg ${ok ? "ok" : "err"}">${ok ? "Correct." : "The answer is <b>" + esc(w.word) + "</b>."}</div><div class="row"><button class="btn" id="nx">Next</button></div>`;
      try { await review(w, ok); } catch (_) {}
      $("#nx").onclick = () => { i++; draw(); };
    });
  };
  draw();
}
