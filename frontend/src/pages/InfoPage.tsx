import { INFO_PAGES } from '../lib/infoContent';
import { useDocumentTitle } from '../lib/useDocumentTitle';
import { NotFoundPage } from './NotFoundPage';

export function InfoPage({ slug }: { slug: string }) {
  const page = INFO_PAGES[slug];
  useDocumentTitle(page?.title);
  if (!page) return <NotFoundPage />;

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6">
      <h1 className="text-4xl font-extrabold tracking-tight">{page.title}</h1>
      <p className="mt-4 text-lg text-ink-soft">{page.intro}</p>
      <div className="mt-10 space-y-8">
        {page.sections.map((section) => (
          <section key={section.heading}>
            <h2 className="text-xl font-bold">{section.heading}</h2>
            <p className="mt-2 leading-relaxed text-ink-soft">{section.body}</p>
          </section>
        ))}
      </div>
    </main>
  );
}
