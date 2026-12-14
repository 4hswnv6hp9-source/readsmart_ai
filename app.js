const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const configured = !String(CONFIG.SUPABASE_URL).includes("YOUR_");
const sb = configured ? supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY) : null;
let user = null;
const routes = { "/": landing, "/auth": authPage, "/dashboard": dashboard, "/analysis": analysis, "/practice": practice, "/vocab": vocab, "/mistakes": mistakes, "/progress": progress, "/profile": profile };
const guarded = ["/dashboard", "/practice", "/analysis", "/vocab", "/mistakes", "/progress", "/profile"];

async function init() {
  if (sb) {
    const { data } = await sb.auth.getSession();
    user = data.session?.user || null;
    if (!user) {
      const g = await sb.auth.signInAnonymously();
      user = g.data?.user || null;
      if (g.error) window.guestError = g.error.message;
    }
    sb.auth.onAuthStateChange((_e, s) => { user = s?.user || null; renderNav(); });
  }
  addEventListener("hashchange", route);
  route();
}
function renderNav() {
  const path = location.hash.slice(1) || "/";
  const a = (h, t) => `<a href="#${h}" ${path === h ? 'aria-current="page"' : ""}>${t}</a>`;
  $("#nav").innerHTML = user
    ? a("/dashboard", "Dashboard") + a("/practice", "Practice") + a("/analysis", "AI Analysis") + a("/vocab", "Vocabulary") + a("/mistakes", "Mistakes") + a("/progress", "Progress") + a("/profile", "Profile") + (user.is_anonymous ? "" : `<button id="out">Log out</button>`)
    : a("/", "Home") + a("/auth", "Log in");
  const o = $("#out");
  if (o) o.onclick = async () => { await sb.auth.signOut(); location.hash = "#/"; };
}
async function route() {
  const path = location.hash.slice(1) || "/";
  if (guarded.includes(path) && !user) { location.hash = "#/auth"; return; }
  clearInterval(window.__tm);
  renderNav();
  $("#app").innerHTML = "";
  if (configured && !user && window.guestError) { $("#app").innerHTML = `<div class="msg err">Guest access is not switched on. In Supabase, open Authentication, then Sign In / Providers, and turn on <b>Allow anonymous sign-ins</b>. (${esc(window.guestError)})</div>`; return; }
  if (!configured) { $("#app").innerHTML = `<div class="msg err"><b>Setup needed.</b> Add your Supabase URL and anon key to <code>config.js</code>. See README.md.</div>`; if (path !== "/") return; }
  try { await (routes[path] || landing)(); } catch (e) { $("#app").innerHTML += `<div class="msg err">Something went wrong: ${esc(e.message)}</div>`; }
  $("#app").focus();
}

function landing() {
  $("#app").innerHTML += `
  <section class="hero"><h1>Read Smarter. Score Higher.</h1>
  <p>Your personal AI-powered IELTS Reading assistant. Understand passages, overcome mistakes, and improve your reading performance.</p>
  <div class="row"><a class="btn" href="#/${user ? "dashboard" : "auth"}">Start Practicing</a><a class="btn alt" href="#features">Explore Features</a></div></section>
  <section id="features"><h2>What you can do</h2><div class="cards">
  <div class="card tint"><h3>AI passage analysis</h3><p>Paste any passage to see each paragraph's main idea, paraphrases, hard sentences explained and key vocabulary.</p></div>
  <div class="card"><h3>Progress you can trust</h3><p>Your dashboard shows only your own saved results. Nothing is made up.</p></div>
  <div class="card"><h3>Private by design</h3><p>Your data is protected so only you can read it.</p></div></div></section>`;
  const f = $("a[href='#features']");
  if (f) f.onclick = e => { e.preventDefault(); $("#features").scrollIntoView({ behavior: "smooth" }); };
}

function authPage() {
  let mode = "login";
  const draw = () => {
    $("#app").innerHTML = `<div class="card narrow"><h2>${mode === "login" ? "Log in" : "Create your account"}</h2>
    <form id="f">${mode === "signup" ? `<label for="n">Your name</label><input id="n" required autocomplete="name">` : ""}
    <label for="e">Email</label><input id="e" type="email" required autocomplete="email">
    <label for="p">Password</label><input id="p" type="password" minlength="8" required autocomplete="${mode === "login" ? "current-password" : "new-password"}">
    <div id="m" role="status"></div><div class="row"><button class="btn" id="go">${mode === "login" ? "Log in" : "Sign up"}</button></div></form>
    <p class="mute">${mode === "login" ? "New here?" : "Already registered?"} <a href="#" id="sw">${mode === "login" ? "Create an account" : "Log in"}</a></p></div>`;
    $("#sw").onclick = e => { e.preventDefault(); mode = mode === "login" ? "signup" : "login"; draw(); };
    $("#f").onsubmit = async e => {
      e.preventDefault();
      const email = $("#e").value.trim(), password = $("#p").value, m = $("#m");
      $("#go").disabled = true;
      const r = mode === "login"
        ? await sb.auth.signInWithPassword({ email, password })
        : await sb.auth.signUp({ email, password, options: { data: { display_name: $("#n").value.trim() } } });
      $("#go").disabled = false;
      if (r.error) { m.innerHTML = `<div class="msg err">${esc(r.error.message)}</div>`; return; }
      if (r.data.session) { location.hash = "#/dashboard"; }
      else m.innerHTML = `<div class="msg ok">Account created. Check your email to confirm, then log in.</div>`;
    };
  };
  draw();
}

async function dashboard() {
  $("#app").innerHTML = `<p><span class="spin"></span>Loading your dashboard…</p>`;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const [p, s, a] = await Promise.all([
    sb.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    sb.from("practice_sessions").select("*").order("created_at", { ascending: false }).limit(200),
    sb.from("answers").select("id").gte("created_at", today.toISOString()),
  ]);
  const err = p.error || s.error || a.error;
  if (err) { $("#app").innerHTML = `<div class="msg err">Could not load your data: ${esc(err.message)}. Check that schema.sql has been run.</div>`; return; }
  const ses = s.data, name = p.data?.display_name || "student", goal = p.data?.daily_goal || 10;
  const q = ses.reduce((n, x) => n + x.total, 0), c = ses.reduce((n, x) => n + x.correct, 0);
  const acc = q ? Math.round(100 * c / q) + "%" : "–";
  const days = [...Array(7)].map((_, i) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - 6 + i); return d; });
  const per = days.map(d => ses.filter(x => new Date(x.created_at).toDateString() === d.toDateString()).reduce((n, x) => n + x.total, 0));
  const max = Math.max(1, ...per), done = a.data.length, pct = Math.min(100, Math.round(100 * done / goal));
  $("#app").innerHTML = `<h1 style="font-size:36px">Welcome, ${esc(name)}</h1>
  <div class="cards">
   <div class="card stat"><b>${ses.length}</b><span>Reading tests completed</span></div>
   <div class="card stat"><b>${acc}</b><span>Average accuracy</span></div>
   <div class="card stat"><b>${q}</b><span>Questions answered</span></div></div>
  <div class="cards"><div class="card"><h3>Questions per day (last 7 days)</h3>
   <div class="chart" role="img" aria-label="Bar chart of questions answered per day">${per.map((v, i) => `<div><i style="height:${Math.round(110 * v / max)}px"></i>${days[i].toLocaleDateString("en", { weekday: "short" })}</div>`).join("")}</div></div>
   <div class="card tint"><h3>Daily goal</h3><p>${done} of ${goal} questions today</p><div class="prog"><i style="width:${pct}%"></i></div></div></div>
  <div class="card"><h3>Recent activity</h3>${ses.length ? ses.slice(0, 5).map(x => `<p>${new Date(x.created_at).toLocaleDateString()} · ${esc(x.passage_title || "Reading practice")} · <b>${x.correct}/${x.total}</b></p>`).join("") : `<p class="mute">No practice sessions yet. Your results will appear here once you save one.</p>`}</div>
  <div class="row"><a class="btn" href="#/practice">Start a reading test</a><a class="btn alt" href="#/analysis">Analyse a passage</a></div>`;
}

async function callAI(action, payload) {
  const { data, error } = await sb.functions.invoke("ai", { body: { action, payload } });
  if (error) {
    let msg = "The AI service is unavailable right now. Please try again soon.";
    try { const b = await error.context.json(); if (b.error) msg = b.error; } catch (_) {}
    throw new Error(msg);
  }
  if (data?.error) throw new Error(data.error);
  return data.result;
}

function analysis() {
  $("#app").innerHTML = `<h1 style="font-size:36px">AI passage analysis</h1>
  <p class="mute">Paste an IELTS-style passage or upload a .txt file. Use passages you have the right to use.</p>
  <label for="t">Passage</label><textarea id="t" maxlength="12000"></textarea>
  <label for="u">Or upload a text file</label><input id="u" type="file" accept=".txt,text/plain">
  <div class="row"><button class="btn" id="go">Analyse passage</button></div><div id="o" role="status"></div>`;
  $("#u").onchange = e => { const f = e.target.files[0]; if (f) f.text().then(t => $("#t").value = t.slice(0, 12000)); };
  $("#go").onclick = async () => {
    const text = $("#t").value.trim(), o = $("#o");
    if (text.length < 200) { o.innerHTML = `<div class="msg err">Please paste a longer passage (at least 200 characters).</div>`; return; }
    $("#go").disabled = true; o.innerHTML = `<p><span class="spin"></span>Analysing… this can take up to a minute.</p>`;
    try { o.innerHTML = renderAnalysis(await callAI("analyze", { text })); }
    catch (e) { o.innerHTML = `<div class="msg err">${esc(e.message)}</div>`; }
    $("#go").disabled = false;
  };
}
function renderAnalysis(r) {
  const L = (a, f) => (a || []).map(f).join("");
  return `<div class="card tint"><h2>1. Overall passage summary</h2><p>${esc(r.summary)}</p><p class="mute">${esc(r.author_purpose)}</p></div>
  <h2>2. Paragraph-by-paragraph analysis</h2>${L(r.paragraphs, p => `<div class="card"><h3>${esc(p.label)}</h3><p>${esc(p.main_idea)}</p>${L(p.keywords, k => `<span class="pill">${esc(k)}</span>`)}<blockquote>${esc(p.evidence)}</blockquote></div>`)}
  <h2>3. Important paraphrases</h2>${L(r.paraphrases, x => `<div class="card"><b>${esc(x.original)}</b> ↔ ${esc(x.paraphrase)}</div>`)}
  <h2>4. Difficult sentences explained</h2>${L(r.difficult_sentences, x => `<div class="card"><blockquote>${esc(x.sentence)}</blockquote><p>${esc(x.simple)}</p></div>`)}
  <h2>5. Key vocabulary</h2><div class="cards">${L(r.vocabulary, v => `<div class="card"><b>${esc(v.word)}</b><br><span class="mute">${esc(v.definition)}</span></div>`)}</div>
  <h2>6. Main ideas</h2><div class="card"><ul>${L(r.main_ideas, i => `<li>${esc(i)}</li>`)}</ul></div>`;
}
init();
