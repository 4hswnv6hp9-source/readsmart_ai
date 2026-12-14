async function profile() {
  const p = must(await sb.from("profiles").select("*").eq("id", user.id).maybeSingle()) || {};
  $("#app").innerHTML = `<div class="card narrow"><h1 style="font-size:32px">Your profile</h1><p class="mute">${esc(user.email || "Guest account on this device")}</p>
  <form id="pf"><label for="dn">Name</label><input id="dn" value="${esc(p.display_name || "")}" required>
  <label for="ex">Exam type</label><select id="ex"><option value="academic" ${p.exam_type !== "general" ? "selected" : ""}>Academic</option><option value="general" ${p.exam_type === "general" ? "selected" : ""}>General Training</option></select>
  <label for="dg">Daily goal (questions)</label><input id="dg" type="number" min="1" max="200" value="${p.daily_goal || 10}" required>
  <div id="pm" role="status"></div><div class="row"><button class="btn">Save profile</button></div></form></div>`;
  $("#pf").onsubmit = async e => {
    e.preventDefault();
    const r = await sb.from("profiles").upsert({ id: user.id, display_name: $("#dn").value.trim(), exam_type: $("#ex").value, daily_goal: +$("#dg").value });
    $("#pm").innerHTML = r.error ? `<div class="msg err">${esc(r.error.message)}</div>` : `<div class="msg ok">Profile saved.</div>`;
  };
}
