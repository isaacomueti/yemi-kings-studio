import { Helmet } from "react-helmet-async";

const SITE = "";

interface Props {
  title: string;
  description?: string | null;
  path?: string;
  image?: string | null;
  type?: "website" | "article" | "profile";
  publishedAt?: string | null;
  author?: string | null;
  keywords?: string[];
  jsonLd?: Record<string, any> | Record<string, any>[];
  breadcrumbs?: { name: string; path: string }[];
}

export function SEO({
  title,
  description,
  path = "/",
  image,
  type = "website",
  publishedAt,
  author,
  keywords,
  jsonLd,
  breadcrumbs,
}: Props) {
  const url = `${SITE}${path}`;
  const fullTitle = title.includes("Yemi Kings") ? title : `${title} | Yemi Kings`;
  const desc = description ?? "Yemi Kings — portrait, editorial and wedding photography. Capturing true essence.";
  const img = image ?? `${SITE}/favicon.png`;

  const lds: Record<string, any>[] = [];
  if (jsonLd) lds.push(...(Array.isArray(jsonLd) ? jsonLd : [jsonLd]));
  if (breadcrumbs && breadcrumbs.length) {
    lds.push({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: breadcrumbs.map((b, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: b.name,
        item: `${SITE}${b.path}`,
      })),
    });
  }

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={desc} />
      {keywords && keywords.length > 0 && (
        <meta name="keywords" content={keywords.join(", ")} />
      )}
      {author && <meta name="author" content={author} />}
      <link rel="canonical" href={url} />
      <meta property="og:type" content={type} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={desc} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={img} />
      <meta property="og:site_name" content="Yemi Kings" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={desc} />
      <meta name="twitter:image" content={img} />
      {publishedAt && <meta property="article:published_time" content={publishedAt} />}
      {author && <meta property="article:author" content={author} />}
      {lds.map((ld, i) => (
        <script key={i} type="application/ld+json">{JSON.stringify(ld)}</script>
      ))}
    </Helmet>
  );
}

export const SITE_URL = SITE;
