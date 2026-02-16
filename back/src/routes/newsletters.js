import express from 'express';
import { Newsletter } from '../models/index.js';
import validateRequest from '../middleware/validate.js';
import { z, safeEmail, dateString } from '../validation/common.js';
import { sendEmail, addContact, sendBroadcast } from '../services/emailService.js';

const router = express.Router();

const renderWelcomeEmailHtml = async (email) => {
  const fallbackHtml = `
    <h1>Bienvenue sur Mars.AI</h1>
    <p>Bonjour,</p>
    <p>Merci d'avoir rejoint notre newsletter.</p>
  `.trim();

  try {
    const ReactModule = await import('react');
    const React = ReactModule.default || ReactModule;
    const [{ render }, { WelcomeEmail }] = await Promise.all([
      import('@react-email/render'),
      import('../emails/WelcomeEmail.js'),
    ]);
    const html = await render(React.createElement(WelcomeEmail, { email }));
    return { html };
  } catch (error) {
    console.error('[newsletter] Failed to render React email template:', error);
    return {
      html: fallbackHtml,
      warning: 'welcome_email_template_unavailable',
    };
  }
};

// Get newsletters
router.get('/', async function (req, res, next) {
    try {
        const newsletters = await Newsletter.findAll();
        res.json(newsletters);
    } catch (error) {
        next(error);
    }

});

// Post creat a newsletter
const newsletterSchema = z
    .object({
        email: safeEmail,
        language_pref: z.enum(['fr', 'en']),
        consent_at: dateString,
    })
    .strict();

router.post('/', validateRequest({ body: newsletterSchema }), async function (req, res, next) {
    try {
        const { email, language_pref, consent_at } = req.body;

        // Vérifier si l'email est déjà inscrit
        const existing = await Newsletter.findOne({ where: { email } });
        if (existing) {
            return res.status(409).json({ error: 'EMAIL_ALREADY_REGISTERED' });
        }

        const newNewsletter = await Newsletter.create({ email, language_pref, consent_at });
        const warnings = [];

        // 1. Transactional welcome email.
        const renderedWelcome = await renderWelcomeEmailHtml(email);
        if (renderedWelcome.warning) {
          warnings.push(renderedWelcome.warning);
        }

        const emailResult = await sendEmail({
            to: email,
            subject: 'Bienvenue sur Mars.AI !',
            html: renderedWelcome.html
        });
        if (!emailResult.success) {
          warnings.push('welcome_email_send_failed');
        }

        // 2. Marketing contact sync for future broadcasts.
        const contactResult = await addContact({
            email,
        });
        if (!contactResult.success) {
          warnings.push('newsletter_contact_sync_failed');
        }

        if (warnings.length) {
          return res.status(201).json({
            ...newNewsletter.toJSON(),
            warnings,
          });
        }

        return res.status(201).json(newNewsletter);
    } catch (error) {
        next(error);
    }

})

// Schema pour l'envoi d'une newsletter (broadcast)
const broadcastSchema = z.object({
    subject: z.string().min(1, "Subject is required"),
    content: z.string().min(1, "Content (HTML) is required"),
    name: z.string().optional()
}).strict();

// Endpoint pour déclencher un broadcast
router.post('/broadcast', validateRequest({ body: broadcastSchema }), async function (req, res, next) {
    try {
        const { subject, content, name } = req.body;
        
        // Attention: Dans une vraie app, vérifier que l'utilisateur est ADMIN ici
        
        const result = await sendBroadcast({
            subject,
            html: content,
            name // Nom interne de la campagne
        });

        if (!result.success) {
            const code = result?.error?.code || 'BROADCAST_FAILED';
            const message = result?.error?.message || 'Unable to send broadcast.';
            const status = code === 'EMAIL_PROVIDER_UNAVAILABLE' ? 503 : 500;
            return res.status(status).json({ error: code, message });
        }

        res.json({ message: "Broadcast sent successfully", data: result.data });
    } catch (error) {
        next(error);
    }
});

export default router;
