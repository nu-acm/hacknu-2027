/**
 * HackNU 2027 mailer. Deployed as a web app ("Execute as: Me", "Who has access: Anyone").
 * The Worker POSTs JSON { secret, to, subject, html }.
 * The secret goes in the body because doPost cannot read request headers.
 * Script Property GAS_SECRET must hold the same value as the Worker's GAS_SECRET.
 */
function doPost(e) {
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    const secret = PropertiesService.getScriptProperties().getProperty("GAS_SECRET");
    if (!secret || body.secret !== secret) return json_({ ok: false, error: "unauthorized" });
    if (!body.to || !body.subject || !body.html) return json_({ ok: false, error: "missing to, subject or html" });

    MailApp.sendEmail({
      to: String(body.to),
      subject: String(body.subject),
      htmlBody: String(body.html),
      name: "HackNU 2027",
    });
    return json_({ ok: true, remainingQuota: MailApp.getRemainingDailyQuota() });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

/** Visiting the /exec URL in a browser shows that the deployment is live, without sending anything. */
function doGet() {
  return json_({ ok: true, service: "hacknu-2027" });
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
