import { createFromSource } from 'fumadocs-core/search/server';
import { source } from '@/lib/source';

const server = createFromSource(source, {
  language: 'english',
});

export function GET(request: Request): Promise<Response> {
  return server.GET(request);
}
