/**
 * POST /api/tutor on Vercel — XOLA (the mentor, the lesson tutor and the client in problem briefs) on
 * the live site. The tutor itself is server/app.mjs, the same code `npm run dev:server` runs locally.
 *
 * Learners send their own model key with each request and nothing is stored, so this function needs
 * no environment variables.
 */
import { createTutorFetchHandler } from '../server/app.mjs';

const handle = createTutorFetchHandler();

// Vercel sets x-forwarded-for itself (a client can't spoof it), so it identifies the caller for the rate limit.
const withIp = (request) => handle(request, { ip: (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || undefined });

export const POST = withIp;
export const OPTIONS = withIp;
