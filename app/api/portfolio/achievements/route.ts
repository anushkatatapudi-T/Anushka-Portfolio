import { contentApi } from '@/lib/content-api';
export const dynamic = 'force-dynamic';
const handlers = contentApi('achievements');
export const GET = handlers.GET;
export const POST = handlers.POST;
export const PUT = handlers.PUT;
export const DELETE = handlers.DELETE;
