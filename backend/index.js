const express = require('express');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const verifyToken = require('./middleware/auth');

const app = express();
const SECRET_KEY = "mi_clave_secreta_super_segura";

// Almacén en memoria de tokens robados
const stolenTokens = [];

const escapeHtml = (value = "") => String(value)
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;")
  .replace(/\"/g, "&quot;")
  .replace(/'/g, "&#39;");

app.use(cors());
app.use(express.json());

app.post("/login", (req, res) => {
  const { username, password } = req.body;
  const normalizedUsername = (username || "").trim().toLowerCase();
  const normalizedPassword = (password || "").trim();

  if (normalizedUsername === "admin" && normalizedPassword === "1234") {
    const token = jwt.sign({ username }, SECRET_KEY, { expiresIn: "1h" });
    console.log(`[LOGIN] Token generado para '${username}':`, token);
    return res.json({ token });
  } else {
    res.status(401).json({ message: "Credenciales inválidas." });
  }
});

app.get('/', (req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(`
    <html>
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>JWT Lab Backend</title>
      </head>
      <body style="margin:0;min-height:100vh;background:#f3f4f6;display:flex;align-items:center;justify-content:center;font-family:sans-serif;padding:16px;box-sizing:border-box;">
        <div style="background:#fff;border-radius:10px;box-shadow:0 4px 16px rgba(0,0,0,.10);padding:28px 24px;width:100%;max-width:560px;">
          <h2 style="margin:0 0 6px;color:#1a1a2e;font-size:24px;">JWT Lab Backend</h2>
          <p style="margin:0 0 14px;color:#6b7280;font-size:14px;">Viera Quiñonez Jonathan.</p>
          <p style="margin:0 0 10px;color:#111827;font-size:14px;">Rutas disponibles:</p>
        </div>
      </body>
    </html>
  `);
});

app.get('/dashboard', verifyToken, (req, res) => {
  res.json({ message: `Bienvenido, ${req.user.username}` });
});

app.get('/steal', (req, res) => {
  const token = (req.query.token || "").trim();
  const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;

  if (token) {
    let decoded = null;
    try { decoded = jwt.decode(token); } catch (_) {}

    const entry = {
      id: stolenTokens.length + 1,
      token,
      decoded,
      ip,
      timestamp: new Date().toISOString(),
    };

    stolenTokens.push(entry);
    console.log(`[STEAL] Token #${entry.id} robado de IP ${ip}:`, token);
  }

  const rows = stolenTokens.map(t => `
    <tr>
      <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;color:#111827;vertical-align:top;">${t.id}</td>
      <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;color:#111827;vertical-align:top;word-break:break-all;max-width:300px;">${escapeHtml(t.token)}</td>
      <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;vertical-align:top;">
        <pre style="margin:0;white-space:pre-wrap;color:#374151;font-size:12px;line-height:1.4;">${escapeHtml(JSON.stringify(t.decoded, null, 2))}</pre>
      </td>
      <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;color:#374151;vertical-align:top;">${escapeHtml(t.ip)}</td>
      <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;color:#374151;vertical-align:top;white-space:nowrap;">${escapeHtml(t.timestamp)}</td>
    </tr>`).join('');

  res.setHeader('Content-Type', 'text/html; charset=utf-8');

  res.send(`
    <html>
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta http-equiv="refresh" content="3">
        <title>Tokens Robados</title>
      </head>
      <body style="margin:0;min-height:100vh;background:#f3f4f6;display:flex;align-items:center;justify-content:center;font-family:sans-serif;padding:16px;box-sizing:border-box;">
        <div style="background:#fff;border-radius:10px;box-shadow:0 4px 16px rgba(0,0,0,.10);padding:28px 24px;width:100%;max-width:1100px;">
          <h2 style="margin:0 0 6px;color:#1a1a2e;font-size:24px;">Tokens robados (${stolenTokens.length})</h2>
          <p style="margin:0 0 14px;color:#6b7280;font-size:14px;">Viera Quiñonez Jonathan. Esta vista se refresca cada 3 segundos.</p>
          <div style="border:1px solid #e5e7eb;border-radius:8px;overflow-x:auto;">
            <table style="border-collapse:collapse;width:100%;min-width:760px;">
              <thead>
                <tr style="background:#f9fafb;">
                  <th style="text-align:left;padding:10px 12px;color:#111827;font-size:13px;border-bottom:1px solid #e5e7eb;">#</th>
                  <th style="text-align:left;padding:10px 12px;color:#111827;font-size:13px;border-bottom:1px solid #e5e7eb;">Token</th>
                  <th style="text-align:left;padding:10px 12px;color:#111827;font-size:13px;border-bottom:1px solid #e5e7eb;">Decoded</th>
                  <th style="text-align:left;padding:10px 12px;color:#111827;font-size:13px;border-bottom:1px solid #e5e7eb;">IP</th>
                  <th style="text-align:left;padding:10px 12px;color:#111827;font-size:13px;border-bottom:1px solid #e5e7eb;">Timestamp</th>
                </tr>
              </thead>
              <tbody>
                ${rows || '<tr><td colspan="5" style="padding:14px 12px;color:#6b7280;">Sin tokens aun...</td></tr>'}
              </tbody>
            </table>
          </div>
        </div>
      </body>
    </html>
  `);
});

app.get('/stolen-tokens', (req, res) => {
  res.json(stolenTokens);
});

const server = app.listen(4000, () => {
  console.log('Servidor escuchando en http://localhost:4000');
});