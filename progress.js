async function progress() {
  $("#app").innerHTML = `<p><span class="spin"></span>Loading your progress…</p>`;
  const [s, a, v, m] = await Promise.all([
    sb.from("practice_sessions").select("created_at,total,correct").order("created_at").limit(500),
    sb.from("answers").select("question_type,is_correct,created_at").order("created_at").limit(3000),
    sb.from("vocabulary").select("learned"), sb.from("mistakes").select("corrected")]);
  const ses = must(s), ans = must(a), voc = must(v), mis = must(m);
  if (!ses.length) { $("#app").innerHTML = `<h1 style="font-size:36px">Progress</h1><div class="card tint"><p>No results yet. This page shows only your own saved results, never sample data. Complete a reading test to begin.</p><div class="row"><a class="btn" href="#/practice">Start a reading test</a></div></div>`; return; }
  const q = ses.reduce((n, x) => n + x.total, 0), c = ses.reduce((n, x) => n + x.correct, 0);
  const by = {}; ans.forEach(x => { const b = by[x.question_type] = by[x.question_type] || { n: 0, c: 0, a: [0, 0], b: [0, 0] }; b.n++; if (x.is_correct) b.c++; });
  Object.keys(by).forEach(k => { const r = ans.filter(x => x.question_type === k), h = Math.floor(r.length / 2);
    r.forEach((x, i) => { const t = i < h ? by[k].a : by[k].b; t[1]++; if (x.is_correct) t[0]++; }); });
  const pct = (x, y) => y ? Math.round(100 * x / y) : 0;
  const types = Object.entries(by), weak = types.filter(([, v]) => v.n >= 3).sort((x, y) => pct(x[1].c, x[1].n) - pct(y[1].c, y[1].n))[0];
  const imp = types.filter(([, v]) => v.a[1] >= 3 && v.b[1] >= 3).map(([k, v]) => [k, pct(v.b[0], v.b[1]) - pct(v.a[0], v.a[1])]).filter(x => x[1] > 0).sort((x, y) => y[1] - x[1])[0];
  const day0 = new Date(); day0.setHours(0, 0, 0, 0);
  const bucket = (days, size) => { const n = days / size, out = [];
    for (let i = 0; i < n; i++) { const end = new Date(day0); end.setDate(end.getDate() + 1 - (n - 1 - i) * size); const st = new Date(end); st.setDate(st.getDate() - size);
      out.push([size === 1 ? st.toLocaleDateString("en", { weekday: "short" }) : st.toLocaleDateString("en", { day: "numeric", month: "short" }), ses.filter(x => { const d = new Date(x.created_at); return d >= st && d < end; }).reduce((t, x) => t + x.total, 0)]); }
    return out; };
  const chart = d => { const mx = Math.max(1, ...d.map(x => x[1])); return `<div class="chart" role="img" aria-label="Questions answered">${d.map(x => `<div><i style="height:${Math.round(110 * x[1] / mx)}px"></i>${x[0]}<br><b>${x[1]}</b></div>`).join("")}</div>`; };
  $("#app").innerHTML = `<h1 style="font-size:36px">Progress</h1><p class="mute">All numbers come from your own saved results.</p>
  <div class="cards"><div class="card stat"><b>${ses.length}</b><span>Practice sessions</span></div><div class="card stat"><b>${q}</b><span>Questions answered</span></div><div class="card stat"><b>${pct(c, q)}%</b><span>Accuracy</span></div>
  <div class="card stat"><b>${voc.filter(x => x.learned).length}</b><span>Words learned</span></div><div class="card stat"><b>${mis.filter(x => x.corrected).length}</b><span>Mistakes corrected</span></div></div>
  <div class="card"><h3>Questions answered</h3><div class="row" style="margin:0"><button class="tab" id="wk" aria-current="true">Weekly</button><button class="tab" id="mo">Monthly</button></div><div id="ch">${chart(bucket(7, 1))}</div></div>
  <div class="cards"><div class="card"><h3>Accuracy by question type</h3>${types.map(([k, v]) => `<p style="margin:12px 0 4px"><b>${TN[k] || k}</b> · ${pct(v.c, v.n)}% (${v.c}/${v.n})</p><div class="prog"><i style="width:${pct(v.c, v.n)}%"></i></div>`).join("")}</div>
  <div class="card tint"><h3>Weakest area</h3><p>${weak ? `${TN[weak[0]]} (${pct(weak[1].c, weak[1].n)}%)` : "Not enough answers yet (needs 3 in a type)."}</p>
  <h3>Most improved</h3><p>${imp ? `${TN[imp[0]]} (+${imp[1]} points)` : "Not enough data yet. This compares your earlier and later answers in each type."}</p></div></div>
  <div class="row"><button class="btn" id="rc">Get AI recommendations</button></div><div id="ro" role="status"></div>`;
  $("#wk").onclick = () => { $("#ch").innerHTML = chart(bucket(7, 1)); $("#wk").setAttribute("aria-current", "true"); $("#mo").removeAttribute("aria-current"); };
  $("#mo").onclick = () => { $("#ch").innerHTML = chart(bucket(28, 7)); $("#mo").setAttribute("aria-current", "true"); $("#wk").removeAttribute("aria-current"); };
  $("#rc").onclick = async () => {
    const o = $("#ro"); $("#rc").disabled = true; o.innerHTML = `<p><span class="spin"></span>Preparing recommendations…</p>`;
    try {
      const r = await callAI("recommend", { sessions: ses.length, questions: q, accuracy_percent: pct(c, q), by_type: Object.fromEntries(types.map(([k, v]) => [TN[k], { correct: v.c, total: v.n }])), words_learned: voc.filter(x => x.learned).length, open_mistakes: mis.filter(x => !x.corrected).length });
      o.innerHTML = `<div class="card tint">${(r.recommendations || []).map(x => `<p><b>${esc(x.title)}</b><br>${esc(x.detail)}</p>`).join("")}<p class="mute">${esc(r.encouragement)}</p></div>`;
    } catch (e) { o.innerHTML = `<div class="msg err">${esc(e.message)}</div>`; }
    $("#rc").disabled = false;
  };
}
