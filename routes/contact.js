const express = require("express");
const nodemailer = require("nodemailer");

const router = express.Router();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutos
const RATE_LIMIT_MAX_REQUESTS = 5;
const rateLimitStore = new Map();

function getClientIp(req) {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.trim()) {
    return forwarded.split(",")[0].trim();
  }
  return req.ip || (req.socket && req.socket.remoteAddress) || "unknown";
}

function checkRateLimit(ip, now) {
  for (const [key, entry] of rateLimitStore.entries()) {
    if (now >= entry.resetAt) {
      rateLimitStore.delete(key);
    }
  }

  const existing = rateLimitStore.get(ip);
  if (!existing || now >= existing.resetAt) {
    rateLimitStore.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return { allowed: true };
  }

  if (existing.count >= RATE_LIMIT_MAX_REQUESTS) {
    const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
    return { allowed: false, retryAfterSec };
  }

  existing.count += 1;
  return { allowed: true };
}

function sanitizeHeaderValue(value) {
  return String(value || "").replace(/[\r\n]+/g, " ").trim();
}

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function validateContactPayload(body) {
  const fromName = sanitizeHeaderValue(body.from_name);
  const fromEmail = sanitizeHeaderValue(body.from_email);
  const message = typeof body.message === "string" ? body.message.trim() : "";

  if (!fromName || fromName.length > 120) {
    return { error: "Nombre inválido o demasiado largo." };
  }
  if (!fromEmail || fromEmail.length > 254 || !EMAIL_REGEX.test(fromEmail)) {
    return { error: "Correo electrónico inválido." };
  }
  if (!message || message.length > 5000) {
    return { error: "El mensaje es obligatorio y no debe superar 5000 caracteres." };
  }

  return { fromName, fromEmail, message };
}

function formatSentDate(date) {
  try {
    return new Intl.DateTimeFormat("es-VE", {
      dateStyle: "long",
      timeStyle: "short",
      timeZone: "America/Caracas",
    }).format(date);
  } catch {
    return date.toISOString();
  }
}

function buildContactEmailHtml({ fromName, fromEmail, message, sentAt }) {
  const safeName = escapeHtml(fromName);
  const safeEmail = escapeHtml(fromEmail);
  const safeMessage = escapeHtml(message).replace(/\n/g, "<br>");
  const initial = escapeHtml((fromName.trim()[0] || "C").toUpperCase());
  const previewText = escapeHtml(message.slice(0, 110));
  const formattedDate = escapeHtml(formatSentDate(sentAt));
  const replyHref = `mailto:${encodeURIComponent(fromEmail)}?subject=${encodeURIComponent("Re: Contacto desde tu Portafolio")}`;
  const currentYear = sentAt.getFullYear();

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Nuevo mensaje de contacto</title>
</head>
<body style="margin:0;padding:0;background-color:#e6ecf5;font-family:'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#334155;-webkit-font-smoothing:antialiased;">
  <!-- Texto de vista previa en bandeja -->
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">
    Nuevo mensaje de ${safeName} (${safeEmail}): ${previewText}
  </div>

  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#e6ecf5;padding:32px 14px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;margin:0 auto;">

          <!-- Barra superior estilo Header del Portafolio -->
          <tr>
            <td style="padding:0 6px 18px 6px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td align="left" valign="middle" style="font-family:'Outfit','Segoe UI',Roboto,Arial,sans-serif;font-size:18px;font-weight:800;color:#0f172a;letter-spacing:-0.02em;">
                    <span style="color:#4f46e5;">&lt;/&gt;</span> Luis Rodr&iacute;guez
                  </td>
                  <td align="right" valign="middle">
                    <span style="display:inline-block;padding:6px 14px;background-color:#eef2ff;border:1px solid #c7d2fe;border-radius:9999px;font-size:12px;font-weight:700;color:#4f46e5;">
                      <span style="display:inline-block;width:8px;height:8px;background-color:#10b981;border-radius:9999px;margin-right:6px;vertical-align:middle;"></span>
                      Contacto Directo
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Tarjeta principal Neomorfica -->
          <tr>
            <td style="background-color:#ffffff;border:1px solid #d7e0ee;border-radius:22px;overflow:hidden;box-shadow:0 14px 34px rgba(15,23,42,0.08);">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">

                <!-- Cabecera con Gradiente Indigo-Violeta del Portafolio -->
                <tr>
                  <td style="background-color:#4f46e5;background-image:linear-gradient(135deg,#4f46e5 0%,#6366f1 50%,#8b5cf6 100%);padding:30px 28px;">
                    <span style="display:inline-block;padding:5px 12px;background-color:rgba(255,255,255,0.18);border:1px solid rgba(255,255,255,0.28);border-radius:9999px;font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#ffffff;margin-bottom:12px;">
                      Nuevo Mensaje del Portafolio
                    </span>
                    <h1 style="margin:8px 0 6px 0;font-family:'Outfit','Segoe UI',Roboto,Arial,sans-serif;font-size:24px;line-height:1.25;font-weight:800;color:#ffffff;letter-spacing:-0.02em;">
                      &iexcl;Hablemos de un Proyecto!
                    </h1>
                    <p style="margin:0;font-size:13px;color:rgba(255,255,255,0.88);">
                      Recibido el ${formattedDate}
                    </p>
                  </td>
                </tr>

                <!-- Cuerpo del Mensaje -->
                <tr>
                  <td style="padding:28px;">

                    <!-- Bloque de Remitente (Inset Soft UI) -->
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f3f6fb;border:1px solid #dde5f2;border-radius:16px;margin-bottom:22px;">
                      <tr>
                        <td style="padding:18px 20px;">
                          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                            <tr>
                              <td width="54" valign="middle">
                                <div style="width:44px;height:44px;line-height:44px;text-align:center;border-radius:9999px;background-color:#4f46e5;background-image:linear-gradient(135deg,#4f46e5,#8b5cf6);color:#ffffff;font-family:'Outfit','Segoe UI',Roboto,Arial,sans-serif;font-size:18px;font-weight:800;">
                                  ${initial}
                                </div>
                              </td>
                              <td valign="middle">
                                <div style="font-size:11px;font-weight:700;letter-spacing:0.07em;text-transform:uppercase;color:#64748b;margin-bottom:3px;">
                                  Remitente
                                </div>
                                <div style="font-family:'Outfit','Segoe UI',Roboto,Arial,sans-serif;font-size:16px;font-weight:700;color:#0f172a;margin-bottom:2px;">
                                  ${safeName}
                                </div>
                                <a href="mailto:${safeEmail}" style="font-size:14px;font-weight:600;color:#4f46e5;text-decoration:none;">
                                  ${safeEmail}
                                </a>
                              </td>
                            </tr>
                          </table>
                        </td>
                      </tr>
                    </table>

                    <!-- Etiqueta Mensaje -->
                    <div style="font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#64748b;margin-bottom:8px;">
                      Mensaje
                    </div>

                    <!-- Caja de Mensaje con barra lateral gradiente -->
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f3f6fb;border:1px solid #dde5f2;border-left:4px solid #4f46e5;border-radius:12px;margin-bottom:26px;">
                      <tr>
                        <td style="padding:18px 20px;font-size:15px;line-height:1.7;color:#1e293b;">
                          ${safeMessage}
                        </td>
                      </tr>
                    </table>

                    <!-- Boton Principal de Respuesta -->
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                      <tr>
                        <td align="center">
                          <a href="${replyHref}" style="display:inline-block;padding:14px 28px;background-color:#4f46e5;background-image:linear-gradient(135deg,#4f46e5 0%,#8b5cf6 100%);color:#ffffff;font-family:'Inter','Segoe UI',Roboto,Arial,sans-serif;font-size:14px;font-weight:700;text-decoration:none;border-radius:12px;box-shadow:0 8px 18px rgba(79,70,229,0.25);">
                            Responder a ${safeName} &rarr;
                          </a>
                        </td>
                      </tr>
                    </table>

                  </td>
                </tr>

                <!-- Footer interno de tarjeta -->
                <tr>
                  <td style="background-color:#f8fafd;border-top:1px solid #e2e8f0;padding:16px 28px;text-align:center;">
                    <p style="margin:0 0 4px 0;font-size:12px;color:#64748b;">
                      Enviado desde el formulario de contacto de
                      <a href="https://mi-portafolio-23xe.vercel.app/" style="color:#4f46e5;font-weight:600;text-decoration:none;">mi-portafolio-23xe.vercel.app</a>
                    </p>
                    <p style="margin:0;font-size:11px;color:#94a3b8;">
                      &copy; ${currentYear} LuigiDev &middot; Full Stack Developer
                    </p>
                  </td>
                </tr>

              </table>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

router.post("/", async (req, res) => {
  try {
    const clientIp = getClientIp(req);
    const rateCheck = checkRateLimit(clientIp, Date.now());
    if (!rateCheck.allowed) {
      res.set("Retry-After", String(rateCheck.retryAfterSec));
      return res.status(429).json({
        ok: false,
        code: "RATE_LIMIT",
        error: "Demasiados intentos. Espera unos minutos antes de volver a enviar.",
      });
    }

    // Honeypot anti-spam: si viene relleno, responder éxito silencioso sin enviar correo
    if (req.body && req.body.website) {
      console.warn("Contact API honeypot triggered from IP:", clientIp);
      return res.json({ ok: true });
    }

    const parsed = validateContactPayload(req.body || {});
    if (parsed.error) {
      return res.status(400).json({ ok: false, error: parsed.error });
    }

    const gmailUser = (process.env.GMAIL_USER || "").trim();
    const gmailPass = (process.env.GMAIL_APP_PASSWORD || "").replace(/\s+/g, "");
    const recipient = (process.env.CONTACT_TO_EMAIL || gmailUser).trim();

    if (!gmailUser || !gmailPass) {
      console.error("Contact API Error: GMAIL_USER o GMAIL_APP_PASSWORD no están configurados.");
      return res.status(500).json({ ok: false, error: "Servicio de correo no configurado." });
    }

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: gmailUser,
        pass: gmailPass,
      },
    });

    const { fromName, fromEmail, message } = parsed;
    const sentAt = new Date();

    await transporter.sendMail({
      from: {
        name: `Portafolio - ${fromName}`,
        address: gmailUser,
      },
      to: recipient,
      replyTo: {
        name: fromName,
        address: fromEmail,
      },
      subject: `Nuevo mensaje de contacto: ${fromName}`,
      text: `Nombre: ${fromName}\nCorreo: ${fromEmail}\n\nMensaje:\n${message}`,
      html: buildContactEmailHtml({ fromName, fromEmail, message, sentAt }),
    });

    return res.json({ ok: true });
  } catch (error) {
    console.error("Contact API Error:", error);
    return res.status(500).json({ ok: false, error: "No se pudo enviar el mensaje." });
  }
});

module.exports = router;
