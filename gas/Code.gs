function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse({ ok: false, error: 'No body' });
    }

    // 受信JSON
    const payload = JSON.parse(e.postData.contents);

    // APIキー検証
    const expectedKey = PropertiesService.getScriptProperties().getProperty('API_KEY');
    if (!expectedKey || payload.apiKey !== expectedKey) {
      return jsonResponse({ ok: false, error: 'Unauthorized: invalid apiKey' });
    }

    // デバッグモード検出（payload.debug / ?debug=1 / FORCE_DEBUG=1）
    const debug = detectDebug(e, payload);

    // 入力検証＆送信オプション作成
    const { to, subject, textBody, options, meta } = validateAndBuildOptions(payload);

    if (debug) {
      // 実送信はせず、検証結果を返す
      return jsonResponse({
        ok: true,
        mode: 'debug',
        message: 'Validation passed. Email NOT sent (debug mode).',
        to, subject,
        preview: {
          hasHtmlBody: !!options.htmlBody,
          textLength: textBody ? byteLength(textBody) : 0,
          cc: options.cc || null,
          bcc: options.bcc || null,
          replyTo: options.replyTo || null,
          name: options.name || null,
        },
        attachments: meta.attachments,
        attachmentsTotalBytes: meta.attachmentsTotalBytes,
        attachmentsBase64BytesApprox: Math.ceil(meta.attachmentsTotalBytes * 4 / 3),
        timestamp: new Date().toISOString(),
      });
    }

    // 本送信
    GmailApp.sendEmail(to, subject, textBody || ' ', options);

    return jsonResponse({
      ok: true,
      mode: 'send',
      to,
      subject,
      sentAt: new Date().toISOString(),
    });

  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  }
}

/** 入力検証＆GmailAppオプション作成 */
function validateAndBuildOptions(payload) {
  // 必須
  const to = normalizeRecipients(payload.to);
  const subject = payload.subject || '';
  const textBody = payload.textBody || '';
  const htmlBody = payload.htmlBody || '';

  if (!to) throw new Error('Missing "to"');
  if (!subject) throw new Error('Missing "subject"');
  if (!textBody && !htmlBody) throw new Error('Missing "textBody" or "htmlBody"');

  const options = {};
  if (htmlBody) options.htmlBody = htmlBody;
  if (payload.cc) options.cc = normalizeRecipients(payload.cc);
  if (payload.bcc) options.bcc = normalizeRecipients(payload.bcc);
  if (payload.replyTo) options.replyTo = String(payload.replyTo);
  if (payload.name) options.name = String(payload.name);

  // 添付（base64→Blob）＋メタ情報
  const meta = { attachments: [], attachmentsTotalBytes: 0 };

  if (Array.isArray(payload.attachments) && payload.attachments.length > 0) {
    const blobs = payload.attachments.map(a => {
      const bytes = Utilities.base64Decode(a.content_base64);
      const mime = a.mimeType || 'application/octet-stream';
      const fname = a.filename || 'attachment';
      meta.attachments.push({
        filename: fname,
        mimeType: mime,
        sizeBytes: bytes.length,
      });
      meta.attachmentsTotalBytes += bytes.length;
      return Utilities.newBlob(bytes, mime, fname);
    });
    options.attachments = blobs;
  }

  return { to, subject, textBody, options, meta };
}

/** 受信者の正規化（配列 or 文字列どちらでも可） */
function normalizeRecipients(v) {
  if (Array.isArray(v)) {
    return v.filter(Boolean).map(String).join(',');
  }
  return String(v || '').trim();
}

/** 文字列のバイト長（UTF-8） */
function byteLength(str) {
  return Utilities.newBlob(str).getBytes().length;
}

/** デバッグ判定 */
function detectDebug(e, payload) {
  const truthy = v => {
    if (v === true) return true;
    const s = String(v || '').toLowerCase();
    return s === '1' || s === 'true' || s === 'yes' || s === 'on';
  };

  // ?debug=1（パラメータは配列のことがある）
  let qp = false;
  if (e && e.parameter && typeof e.parameter === 'object') {
    const p = e.parameter.debug;
    qp = Array.isArray(p) ? truthy(p[0]) : truthy(p);
  }

  const force = truthy(PropertiesService.getScriptProperties().getProperty('FORCE_DEBUG'));
  const fromPayload = truthy(payload.debug);

  return fromPayload || qp || force;
}

/** JSONレスポンス */
function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/** （任意）APIキーを設定するワンショット関数 */
function _setApiKeyOnce() {
  PropertiesService.getScriptProperties().setProperty('API_KEY', 'YOUR_LONG_RANDOM_SECRET');
}

/** （任意）デバッグ固定化：1で常時デバッグ／空または0で通常 */
function _setForceDebugOnce() {
  PropertiesService.getScriptProperties().setProperty('FORCE_DEBUG', '1');
}