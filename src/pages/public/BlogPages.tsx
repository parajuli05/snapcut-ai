import { Link, useParams } from 'react-router-dom';
import { BLOG_ARTICLES } from '@/constants';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export function BlogPage() {
  useDocumentTitle('Blog', 'Guides on AI background removal, e-commerce photography, and automation.');
  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
      <h1 className="text-4xl font-bold text-white">SnapCut AI Blog</h1>
      <p className="mt-2 text-slate-400">
        Practical guides for e-commerce sellers, creators, and API developers.
      </p>

      <div className="mt-10 grid gap-6">
        {BLOG_ARTICLES.map((post) => (
          <Card key={post.slug} className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="space-y-2">
              <div className="flex items-center gap-2.5 text-xs text-slate-400">
                <Badge variant="info">{post.category}</Badge>
                <span>{post.publishedAt}</span>
                <span>&bull;</span>
                <span>{post.readTime}</span>
              </div>
              <h2 className="text-xl font-semibold text-white">{post.title}</h2>
              <p className="text-sm text-slate-300">{post.excerpt}</p>
            </div>
            <Link to={`/blog/${post.slug}`} className="shrink-0">
              <Button variant="secondary" size="sm">
                Read Article
              </Button>
            </Link>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function BlogArticlePage() {
  const { slug } = useParams<{ slug: string }>();
  const article = BLOG_ARTICLES.find((a) => a.slug === slug);
  useDocumentTitle(article?.title || 'Article');

  if (!article) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-white">Article not found</h1>
        <Link to="/blog" className="mt-4 inline-block text-sm text-[#28C7FF] hover:underline">
          Back to Blog
        </Link>
      </div>
    );
  }

  return (
    <article className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <Link to="/blog" className="text-sm text-[#28C7FF] hover:underline">
        &larr; All Articles
      </Link>
      <div className="mt-5 flex items-center gap-3 text-xs text-slate-400">
        <Badge variant="info">{article.category}</Badge>
        <span>{article.publishedAt}</span>
        <span>&bull;</span>
        <span>{article.readTime}</span>
      </div>
      <h1 className="mt-3 text-3xl font-bold text-white sm:text-4xl">{article.title}</h1>
      <div className="mt-8 space-y-5 text-base leading-relaxed text-slate-300">
        {article.content.map((p, idx) => (
          <p key={idx}>{p}</p>
        ))}
      </div>
    </article>
  );
}
