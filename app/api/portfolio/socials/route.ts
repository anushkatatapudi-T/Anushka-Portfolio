import { contentApi } from '@/lib/content-api';
export const dynamic = 'force-dynamic';
const handlers = contentApi('socials');
export const GET = handlers.GET;
export const PUT = handlers.PUT;
