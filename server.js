import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { Resend } from "resend";

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

app.use(cors({ origin: "*" }));
app.use(express.json());

const resendApiKey = process.env.RESEND_API_KEY;
const leadToEmail = process.env.LEAD_TO_EMAIL;
const fromEmail = process.env.FROM_EMAIL || "neuraldata@outlook.com";

if (!resendApiKey || !leadToEmail) {
  console.warn("Variáveis RESEND_API_KEY e/ou LEAD_TO_EMAIL não configuradas.");
}

const resend = resendApiKey ? new Resend(resendApiKey) : null;

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

app.get("/api/health", (req, res) => {
  res.json({ ok: true, service: "datavision-backend" });
});

app.post("/api/lead", async (req, res) => {
  try {
    const { nome, email, mensagem } = req.body ?? {};

    if (!nome || !email || !mensagem) {
      return res.status(400).json({
        ok: false,
        error: "Campos obrigatórios: nome, email e mensagem."
      });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({
        ok: false,
        error: "E-mail inválido."
      });
    }

    if (!resend || !leadToEmail) {
      return res.status(500).json({
        ok: false,
        error: "Servidor não configurado para envio de e-mail. Configure RESEND_API_KEY e LEAD_TO_EMAIL no backend/.env."
      });
    }

    const subject = `Novo lead do site - ${nome}`;
    const html = `
      <h2>Novo lead recebido</h2>
      <p><strong>Nome:</strong> ${nome}</p>
      <p><strong>E-mail:</strong> ${email}</p>
      <p><strong>Mensagem:</strong></p>
      <p>${mensagem.replace(/\n/g, "<br/>")}</p>
    `;

    await resend.emails.send({
      from: fromEmail,
      to: [leadToEmail],
      reply_to: email,
      subject,
      html
    });

    return res.status(200).json({
      ok: true,
      message: "Lead enviado com sucesso."
    });
  } catch (error) {
    console.error("Erro ao enviar lead:", error);
    return res.status(500).json({
      ok: false,
      error: "Falha interna ao processar lead."
    });
  }
});

app.listen(port, () => {
  console.log(`Backend rodando em http://localhost:${port}`);
});
