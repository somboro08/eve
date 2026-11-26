import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Calendar, Clock, Tag } from 'lucide-react';
import { POSTS, getPostBySlug } from '../posts';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  return {
    title: post ? `${post.title} | Blog EventFlow` : 'Article introuvable | Blog EventFlow',
    description: post?.excerpt,
  };
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const related = POSTS.filter((entry) => entry.slug !== post.slug).slice(0, 2);

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-background-secondary)', paddingBottom: '5rem' }}>
      <div style={{ maxWidth: '860px', margin: '0 auto', padding: '2.5rem 1.5rem 0' }}>
        <Link
          href="/blog"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '13px',
            fontWeight: 500,
            color: 'var(--color-text-secondary)',
            textDecoration: 'none',
            marginBottom: '2rem',
          }}
        >
          <ArrowLeft size={16} /> Retour au blog
        </Link>

        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '5px 10px',
            borderRadius: '999px',
            background: 'var(--color-background-info)',
            color: 'var(--color-text-info)',
            fontSize: '11px',
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
          }}
        >
          <Tag size={12} /> {post.category}
        </span>

        <h1
          style={{
            margin: '1rem 0 1.25rem',
            fontSize: 'clamp(2rem, 4vw, 3rem)',
            lineHeight: 1.15,
            fontWeight: 700,
            letterSpacing: '-0.03em',
            color: 'var(--color-text-primary)',
          }}
        >
          {post.title}
        </h1>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: '1.25rem',
            fontSize: '12px',
            color: 'var(--color-text-tertiary)',
            marginBottom: '2rem',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <Calendar size={14} />
            {new Date(post.createdAt).toLocaleDateString('fr-FR', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <Clock size={14} />
            {post.readingTime} min de lecture
          </span>
        </div>
      </div>

      <div style={{ maxWidth: '960px', margin: '0 auto', padding: '0 1.5rem' }}>
        <img
          src={post.coverImage}
          alt={post.title}
          style={{
            width: '100%',
            maxHeight: '440px',
            objectFit: 'cover',
            borderRadius: '16px',
            border: '0.5px solid var(--color-border-tertiary)',
          }}
        />
      </div>

      <article
        style={{
          maxWidth: '760px',
          margin: '0 auto',
          padding: '3rem 1.5rem 0',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.5rem',
        }}
      >
        <p
          style={{
            fontSize: '18px',
            lineHeight: 1.7,
            fontWeight: 500,
            color: 'var(--color-text-primary)',
          }}
        >
          {post.excerpt}
        </p>
        {post.content.map((paragraph, index) => (
          <p
            key={index}
            style={{
              margin: 0,
              fontSize: '16px',
              lineHeight: 1.85,
              color: 'var(--color-text-secondary)',
            }}
          >
            {paragraph}
          </p>
        ))}
      </article>

      {related.length > 0 && (
        <section style={{ maxWidth: '960px', margin: '4rem auto 0', padding: '0 1.5rem' }}>
          <h2
            style={{
              fontSize: '14px',
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              color: 'var(--color-text-tertiary)',
              marginBottom: '1.25rem',
            }}
          >
            À lire ensuite
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem' }}>
            {related.map((entry) => (
              <Link
                key={entry.id}
                href={`/blog/${entry.slug}`}
                style={{
                  display: 'block',
                  padding: '1.5rem',
                  borderRadius: '14px',
                  background: 'var(--color-background-primary)',
                  border: '0.5px solid var(--color-border-tertiary)',
                  textDecoration: 'none',
                }}
              >
                <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--color-text-info)', marginBottom: '8px' }}>
                  {entry.category}
                </div>
                <div style={{ fontSize: '16px', fontWeight: 600, color: 'var(--color-text-primary)', lineHeight: 1.4 }}>
                  {entry.title}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
