// Собственная анкета сайта → Google Таблица. Google Формы не используются.
const SPREADSHEET_ID = '1fuJ-y9DkQX1p6Nh_XiRPYtiCPFyoFteCVujBXD80-yY';
const SHEET_NAME = 'Ответы гостей';

function doGet() {
  return ContentService.createTextOutput(JSON.stringify({ok: true, service: 'birthday-rsvp'}))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const p = e && e.parameter || {};
  const origin = String(p.origin || '');
  const requestId = String(p.requestId || '');
  const result = {type: 'birthday-rsvp', requestId: requestId, ok: false};
  const validOrigin = origin === 'https://kvguliaeva.github.io' ||
    /^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(origin) || origin === 'null';
  try {
    if (!validOrigin) throw new Error('Откройте анкету на сайте приглашения.');
    const name = String(p.name || '').trim();
    const attendance = String(p.attendance || '');
    if (p.website || !name || name.length > 120 || !['Приду', 'Не смогу'].includes(attendance) ||
        !/^[a-zA-Z0-9-]{10,80}$/.test(requestId)) {
      throw new Error('Проверьте имя и выберите вариант ответа.');
    }
    const lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAME);
      if (!sheet) throw new Error('Не удалось сохранить ответ. Попробуйте позже.');
      const lastRow = sheet.getLastRow();
      const duplicate = lastRow > 1 && sheet.getRange(2, 4, lastRow - 1, 1)
        .createTextFinder(requestId).matchEntireCell(true).findNext();
      if (!duplicate) {
        const safeName = /^[=+\-@]/.test(name) ? "'" + name : name;
        sheet.appendRow([new Date(), safeName, attendance, requestId]);
        sheet.getRange(sheet.getLastRow(), 1).setNumberFormat('dd.MM.yyyy HH:mm:ss');
        SpreadsheetApp.flush();
      }
      result.ok = true;
    } finally { lock.releaseLock(); }
  } catch (error) {
    result.error = error.message && /^(Проверьте|Откройте|Не удалось)/.test(error.message)
      ? error.message : 'Не удалось сохранить ответ. Пожалуйста, попробуйте ещё раз.';
  }
  // Подтверждение отправляется только после записи; данные гостей не выдаются наружу.
  const payload = JSON.stringify(result).replace(/</g, '\\u003c');
  const target = validOrigin && origin !== 'null' ? origin : '*';
  const output = '<!doctype html><meta charset="utf-8"><p>' +
    (result.ok ? 'Ответ сохранён.' : 'Ответ не сохранён.') + '</p><script>' +
    'window.top.postMessage(' + payload + ',' + JSON.stringify(target) + ');<\/script>';
  return HtmlService.createHtmlOutput(output).setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
