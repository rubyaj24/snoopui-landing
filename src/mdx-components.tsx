import type { MDXComponents } from 'mdx/types';
import Link from 'next/link';
import type { ComponentProps } from 'react';

/* Global elements for docs MDX. Docs pages wrap themselves in `.doc-content` for typography. */
const components: MDXComponents = {
  wrapper: ({ children }) => <div className="doc-content pb-20">{children}</div>,
  a: ({ href = '', ...props }: ComponentProps<'a'>) =>
    href.startsWith('/') || href.startsWith('#') ? (
      <Link href={href} className="link" {...props} />
    ) : (
      <a href={href} className="link" target="_blank" rel="noreferrer" {...props} />
    ),
  table: (props: ComponentProps<'table'>) => (
    <div className="overflow-x-auto">
      <table {...props} />
    </div>
  ),
};

export function useMDXComponents(): MDXComponents {
  return components;
}