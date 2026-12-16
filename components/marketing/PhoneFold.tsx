import type { ReactNode } from 'react';

export function PhoneFold({
  summary, children, className = '',
}: {
  summary: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <details className={['lx-fold', className].filter(Boolean).join(' ')}>
      <summary>{summary}</summary>
      <div className="lx-fold-body">{children}</div>
    </details>
  );
}
