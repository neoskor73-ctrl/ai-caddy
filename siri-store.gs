// 나의 AI 캐디 - Siri 기록 저장소 (구글 앱스 스크립트)
// 이 코드는 내 구글 계정 안에서만 돌아가요. 비밀번호(TOKEN)를 아는 사람만 기록을 넣고 볼 수 있어요.
var TOKEN = "@@TOKEN@@";
function doGet(e) { return handle(e); }
function doPost(e) { return handle(e); }
function handle(e) {
  var p = (e && e.parameter) || {};
  if (p.k !== TOKEN) return json({ ok: false, error: "token" });
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var props = PropertiesService.getScriptProperties();
    var list = JSON.parse(props.getProperty("ev") || "[]");
    if (p.add) {
      var ev = { id: String(Date.now()) + "-" + Math.floor(Math.random() * 1000000), t: Date.now(),
        kind: p.kind === "shot" ? "shot" : "score", text: String(p.text || "").slice(0, 80) };
      var lat = parseFloat(String(p.lat || "").replace(",", ".")), lng = parseFloat(String(p.lng || "").replace(",", "."));
      if (isFinite(lat) && isFinite(lng)) { ev.lat = lat; ev.lng = lng; }
      list.push(ev);
      while (JSON.stringify(list).length > 8000) list.shift();
      props.setProperty("ev", JSON.stringify(list));
      var say = ev.kind === "shot" ? (ev.lat !== undefined ? "샷 기록했어요." : "샷 기록했어요. 위치는 못 받았어요.") : "기록했어요. " + ev.text;
      return ContentService.createTextOutput(say);
    }
    if (p.del) {
      var ids = String(p.del).split(",");
      list = list.filter(function (x) { return ids.indexOf(x.id) < 0; });
      props.setProperty("ev", JSON.stringify(list));
      return json({ ok: true });
    }
    return json({ ok: true, list: list });
  } finally {
    lock.releaseLock();
  }
}
function json(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
