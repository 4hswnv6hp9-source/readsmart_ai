async function mistakes() {
  $("#app").innerHTML = `<p><span class="spin"></span>Loading your mistakes…</p>`;
  const rows = must(await sb.from("mistakes").select("*, answers(question_text,user_answer,correct_answer,explanation)").order("created_at", { ascending: false }).limit(200));
  const open = rows.filter(r => !r.corrected), done = rows.length - open.length;
  if (!rows.length) { $("#app").innerHTML = `<h1 style="font-size:36px">Mistake tracker</h1><div class="card tint"><p>No mistakes recorded yet. Wrong answers from your reading tests are saved here automatically.</p></div>`; return; }
  const card = r => `<div class="res ${r.corrected ? "r1" : "r0"}"><b>${TN[r.question_type] || "Question"}</b> · <span class="tag">${r.corrected ? "Corrected" : "To review"}</span>
   <p>${esc(r.answers?.question_text)}</p><dl><dt>Your answer</dt><dd>${esc(r.answers?.user_answer) || "–"}</dd><dt>Correct answer</dt><dd>${esc(r.answers?.correct_answer)}</dd>${r.note ? `<dt>Note</dt><dd>${esc(r.note)}</dd>` : ""}</dl>
   <div class="row"><button class="btn alt" data-id="${r.id}" data-c="${r.corrected}">${r.corrected ? "Reopen" : "I understand this now"}</button></div></div>`;
  $("#app").innerHTML = `<h1 style="font-size:36px">Mistake tracker</h1><p class="mute">${open.length} to review · ${done} corrected</p>
   <div class="row"><button class="btn" id="an">Analyse my mistakes with AI</button></div><div id="ao" role="status"></div>${rows.map(card).join("")}`;
  document.querySelectorAll("[data-id]").forEach(b => b.onclick = async () => {
    b.disabled = true;
    try { must(await sb.from("mistakes").update({ corrected: b.dataset.c !== "true" }).eq("id", b.dataset.id)); await mistakes(); } catch (e) { alert(e.message); b.disabled = false; }
  });
  $("#an").onclick = async () => {
    const ao = $("#ao"); $("#an").disabled = true; ao.innerHTML = `<p><span class="spin"></span>Analysing…</p>`;
    try {
      const r = await callAI("mistakes", { answers: open.slice(0, 30).map(x => ({ type: TN[x.question_type], question: x.answers?.question_text, user_answer: x.answers?.user_answer, correct_answer: x.answers?.correct_answer })) });
      ao.innerHTML = `<div class="card tint"><h3>Patterns in your mistakes</h3><p>${esc(r.summary)}</p>${(r.patterns || []).map(p => `<p><b>${esc(p.type)}:</b> ${esc(p.problem)}<br><span class="mute">Fix: ${esc(p.fix)}</span></p>`).join("")}</div>`;
    } catch (e) { ao.innerHTML = `<div class="msg err">${esc(e.message)}</div>`; }
    $("#an").disabled = false;
  };
}
