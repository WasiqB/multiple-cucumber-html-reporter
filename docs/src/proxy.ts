import { isMarkdownPreferred, rewritePath } from 'fumadocs-core/negotiation';
import { type NextRequest, NextResponse } from 'next/server';
import { docsContentRoute, docsRoute } from '@/lib/shared';
import { source } from '@/lib/source';

const { rewrite: rewriteDocs } = rewritePath(`${docsRoute}{/*path}`, `${docsContentRoute}{/*path}/content.md`);
const { rewrite: rewriteSuffix } = rewritePath(`${docsRoute}{/*path}.mdx`, `${docsContentRoute}{/*path}/content.md`);

function docsSlugFromPathname(pathname: string): string[] | null {
  if (pathname === docsRoute || pathname === `${docsRoute}/`) return [];
  if (!pathname.startsWith(`${docsRoute}/`)) return null;

  const slug = pathname
    .slice(docsRoute.length + 1)
    .split('/')
    .filter(Boolean);

  if (slug.at(-1)?.endsWith('.md') || slug.at(-1)?.endsWith('.mdx')) return null;
  return slug;
}

export default function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const suffixRewrite = rewriteSuffix(pathname);
  if (suffixRewrite) {
    return NextResponse.rewrite(new URL(suffixRewrite, request.nextUrl));
  }

  if (isMarkdownPreferred(request)) {
    const markdownRewrite = rewriteDocs(pathname);
    if (markdownRewrite) {
      return NextResponse.rewrite(new URL(markdownRewrite, request.nextUrl));
    }
  }

  const slug = docsSlugFromPathname(pathname);
  if (slug && !source.getPage(slug)) {
    const notFoundUrl = request.nextUrl.clone();
    notFoundUrl.pathname = '/__page-not-found__';
    return NextResponse.rewrite(notFoundUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/docs', '/docs/:path*'],
};
