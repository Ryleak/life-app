import { getCollection } from 'astro:content';

/** Uygulama içindeki öneriler için bütün tarifler. */
export async function GET() {
  const l = await getCollection('tarifler');
  return Response.json(l.map((t) => ({ id: t.id, ...t.data })));
}
