import type { APIRoute } from 'astro';
import { db, initDb } from '../../lib/db';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  try {
    const formData = await request.formData();
    const name = formData.get('name')?.toString().trim();
    const email = formData.get('email')?.toString().trim();
    const phone = formData.get('phone')?.toString().trim() || null;
    const service = formData.get('service')?.toString().trim();
    const message = formData.get('message')?.toString().trim();

    if (!name || !email || !service || !message) {
      return new Response(JSON.stringify({ error: 'Faltan campos obligatorios' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Ensure database and table exist
    await initDb();

    const createdAt = new Date().toISOString();

    // Insert contact safely with parameterized query
    await db.execute({
      sql: `INSERT INTO contacts (created_at, name, email, phone, service, message) VALUES (?, ?, ?, ?, ?, ?)`,
      args: [createdAt, name, email, phone, service, message],
    });

    // Also forward to Formspree asynchronously if configured so you still receive the email notification!
    const formspreeId = import.meta.env.PUBLIC_FORMSPREE_FORM_ID;
    if (formspreeId && formspreeId !== 'YOUR_FORM_ID') {
      try {
        fetch(`https://formspree.io/f/${formspreeId}`, {
          method: 'POST',
          body: formData,
          headers: { Accept: 'application/json' },
        }).catch(() => {
          // Non-blocking Formspree forward error
        });
      } catch {
        // Silently continue
      }
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error saving contact:', error);
    return new Response(JSON.stringify({ error: 'Error interno del servidor' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
