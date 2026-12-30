const ALLOWED_ORIGINS = new Set([
	"https://louantonio.me",
	"https://www.louantonio.me",
	"https://louantonio-me.vercel.app",
]);

function getCorsOrigin(req) {
	const origin = req.headers?.origin;
	return ALLOWED_ORIGINS.has(origin) ? origin : null;
}

export default async function handler(req, res) {
	const origin = getCorsOrigin(req);
	if (origin) {
		res.setHeader("Access-Control-Allow-Origin", origin);
		res.setHeader("Vary", "Origin");
	}
	res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
	res.setHeader("Access-Control-Allow-Headers", "Content-Type");

	// CORS preflight
	if (req.method === "OPTIONS") {
		return res.status(204).end();
	}

	if (req.method !== "POST") {
		res.setHeader("Allow", "POST, OPTIONS");
		return res.status(405).json({ error: "Method not allowed" });
	}

	const { name, email, message, lang = "pt" } = req.body || {};
	const locale = lang === "en" ? "en" : "pt";

	const errMsgs = {
		pt: {
			name: "Nome é obrigatório",
			email: "Email é obrigatório",
			emailInvalid: "Email inválido",
			message: "Mensagem é obrigatória",
			tooLong: "Um ou mais campos excedem o tamanho permitido",
			send: "Não foi possível enviar a mensagem. Tente novamente.",
			internal: "Ocorreu um erro. Tente novamente.",
		},
		en: {
			name: "Name is required",
			email: "Email is required",
			emailInvalid: "Invalid email",
			message: "Message is required",
			tooLong: "One or more fields exceed the allowed length",
			send: "Failed to send message. Please try again.",
			internal: "Something went wrong. Please try again.",
		},
	};
	const err = (key) => errMsgs[locale][key] || errMsgs.pt[key];

	try {
		const senderName = String(name ?? "").trim();
		const senderEmail = String(email ?? "").trim();
		const senderMessage = String(message ?? "").trim();
		const subjectName = senderName.replace(/[\r\n]+/g, " ").slice(0, 120);

		if (!senderName) {
			return res.status(400).json({ error: err("name") });
		}
		if (!senderEmail) {
			return res.status(400).json({ error: err("email") });
		}
		if (!senderMessage) {
			return res.status(400).json({ error: err("message") });
		}
		if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(senderEmail)) {
			return res.status(400).json({ error: err("emailInvalid") });
		}
		if (senderName.length > 25 || senderEmail.length > 50 || senderMessage.length > 5000) {
			return res.status(400).json({ error: err("tooLong") });
		}

		const apiKey = process.env.RESEND_API_KEY;
		const from = process.env.RESEND_FROM || "onboarding@resend.dev";
		const to = process.env.CONTACT_TO;

		if (!apiKey || !to) {
			console.error("Contact config missing: RESEND_API_KEY/CONTACT_TO");
			return res.status(500).json({ error: err("internal") });
		}

		const subjectLangs = {
			pt: `Novo contacto via site — ${subjectName}`,
			en: `New contact via website — ${subjectName}`,
		};
		const subject = subjectLangs[locale];

		const html = buildEmailHtml({
			name: senderName,
			email: senderEmail,
			message: senderMessage,
			lang: locale,
		});

		const response = await fetch("https://api.resend.com/emails", {
			method: "POST",
			headers: {
				Authorization: `Bearer ${apiKey}`,
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				from,
				to: [to],
				reply_to: senderEmail,
				subject,
				html,
			}),
		});

		const data = await response.json().catch(() => ({}));

		if (!response.ok) {
			console.error("Resend error:", data);
			return res.status(500).json({ error: err("send") });
		}

		return res.status(200).json({ ok: true, id: data.id });
	} catch (error) {
		console.error(error);
		return res.status(500).json({ error: err("internal") });
	}
}

function buildEmailHtml({ name, email, message, lang }) {
	const t =
		lang === "en"
			? {
					newContact: "New contact via website",
					from: "From",
					email: "Email",
					message: "Message",
					reply: "Reply by email",
					footer: "Lourenço António Dala — Software Engineer",
					contact: "lourencodala88@gmail.com — +244 930 673 691",
					fallbackMessage: "—",
				}
			: {
					newContact: "Novo contacto via site",
					from: "De",
					email: "Email",
					message: "Mensagem",
					reply: "Responder por email",
					footer: "Lourenço António Dala — Engenheiro de Software",
					contact: "lourencodala88@gmail.com — +244 930 673 691",
					fallbackMessage: "—",
				};

	return `<!DOCTYPE html>
<html lang="${lang}">
<head>
	<meta charset="UTF-8">
	<meta name="viewport" content="width=device-width, initial-scale=1.0">
	<title>${escHtml(t.newContact)}</title>
</head>
<body style="margin:0;padding:0;font-family:'Poppins',ui-sans-serif,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;background:#F4F4F4;color:#1B1B1B;line-height:1.6;">
	<table width="100%" cellpadding="0" cellspacing="0" role="presentation">
		<tr>
			<td align="center" style="padding:32px 16px;">
				<table width="100%" style="max-width:600px;background:#FFFFFF;border:1px solid #E5E5E5;border-radius:16px;overflow:hidden;" cellpadding="0" cellspacing="0" role="presentation">
					<!-- Header -->
					<tr>
						<td style="background:#1A1A1A;padding:24px 28px;text-align:left;">
							<h1 style="margin:0;font-size:20px;font-weight:800;color:#FAF9F6;letter-spacing:-.02em;">Lourenço António Dala</h1>
							<p style="margin:4px 0 0;font-size:12px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:#CEB15A;">${escHtml(t.newContact)}</p>
						</td>
					</tr>
					<!-- Body -->
					<tr>
						<td style="padding:28px 32px;text-align:left;">
							<table width="100%" cellpadding="0" cellspacing="0" role="presentation">
								<tr>
									<td style="padding-bottom:6px;font-size:11px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:#8A6D2F;">${escHtml(t.from)}</td>
								</tr>
								<tr>
									<td style="font-size:15px;font-weight:700;color:#1B1B1B;padding-bottom:16px;">${escHtml(name)}</td>
								</tr>
								<tr>
									<td style="padding-bottom:6px;font-size:11px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:#8A6D2F;">${escHtml(t.email)}</td>
								</tr>
								<tr>
									<td style="font-size:15px;color:#1B1B1B;padding-bottom:24px;">
										<a href="mailto:${escHtml(email)}" style="color:#1B1B1B;text-decoration:none;">${escHtml(email)}</a>
									</td>
								</tr>
								<tr>
									<td style="padding-bottom:6px;font-size:11px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:#8A6D2F;">${escHtml(t.message)}</td>
								</tr>
								<tr>
									<td style="font-size:15px;color:#3A3A3A;background:#F7F5F0;border-radius:12px;padding:16px;border:1px solid #E8E3D8;">${escHtml(message || t.fallbackMessage).replace(/\n/g, "<br>")}</td>
								</tr>
							</table>
						</td>
					</tr>
					<!-- CTA -->
					<tr>
						<td style="padding:0 32px 24px;text-align:left;">
							<a href="mailto:${escHtml(email)}" style="display:inline-block;background:#CEB15A;color:#1B1B1B;font-weight:700;text-decoration:none;padding:12px 24px;border-radius:40px;font-size:14px;">${escHtml(t.reply)}</a>
						</td>
					</tr>
					<!-- Footer -->
					<tr>
						<td style="padding:24px 32px;text-align:left;border-top:1px solid #E5E5E5;background:#FAF9F6;">
							<p style="margin:0 0 6px;font-size:12px;font-weight:600;color:#8A6D2F;">${escHtml(t.footer)}</p>
							<p style="margin:0;font-size:12px;color:#7A7A7A;">${escHtml(t.contact)}</p>
						</td>
					</tr>
				</table>
			</td>
		</tr>
	</table>
</body>
</html>`;
}

function escHtml(s) {
	return String(s ?? "").replace(/[&<>"']/g, (c) => {
		const m = {
			"&": "&amp;",
			"<": "&lt;",
			">": "&gt;",
			'"': "&quot;",
			"'": "&#39;",
		};
		return m[c];
	});
}
