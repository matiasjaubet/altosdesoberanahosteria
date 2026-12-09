export const prerender = false; // API route

import type { APIRoute } from 'astro';
import nodemailer from 'nodemailer';
import { z } from 'zod';

// Los datos del formulario van al HTML del mail: se escapan para que nadie inyecte HTML.
const esc = (v: unknown) =>
    String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);

const contactSchema = z.object({
    name: z.string().min(1),
    email: z.string().email(),
    phone: z.string().optional(),
    message: z.string().min(10),
});

export const POST: APIRoute = async ({ request }) => {
    try {
        const data = await request.json();

        // Validate server-side
        const parsed = contactSchema.safeParse(data);
        if (!parsed.success) {
            return new Response(JSON.stringify({ error: 'Datos inválidos' }), { status: 400 });
        }
        const { name, email, phone, message } = parsed.data;

        // SMTP Config
        const transporter = nodemailer.createTransport({
            host: import.meta.env.SMTP_HOST || 'smtp.gmail.com',
            port: Number(import.meta.env.SMTP_PORT) || 587,
            secure: false, // true for 465, false for other ports
            auth: {
                user: import.meta.env.SMTP_USER,
                pass: import.meta.env.SMTP_PASS,
            },
        });

        // Send Mail
        await transporter.sendMail({
            from: `"Web Hosteria" <${import.meta.env.SMTP_USER}>`,
            to: process.env.SMTP_TO || import.meta.env.SMTP_TO || process.env.SMTP_USER || import.meta.env.SMTP_USER, // Send to owner or configured recipient
            subject: `Nueva Consulta de: ${name.slice(0, 120)}`,
            text: `Nombre: ${name}\nEmail: ${email}\nTel: ${phone || 'N/A'}\n\nMensaje:\n${message}`,
            html: `
        <h3>Nueva Consulta Web</h3>
        <p><strong>Nombre:</strong> ${esc(name)}</p>
        <p><strong>Email:</strong> ${esc(email)}</p>
        <p><strong>Teléfono:</strong> ${esc(phone || 'N/A')}</p>
        <hr/>
        <p><strong>Mensaje:</strong></p>
        <p>${esc(message).replace(/\n/g, '<br>')}</p>
      `,
        });

        return new Response(JSON.stringify({ success: true }), { status: 200 });

    } catch (error) {
        console.error('Send mail error:', error);
        return new Response(JSON.stringify({ error: 'Error interno al enviar correo' }), { status: 500 });
    }
};
