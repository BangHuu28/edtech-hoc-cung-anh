import React from 'react';

export default function WorkspaceCard({ children, className = '' }) {
  return (
    <section
      className={[
        'bg-white rounded-[32px] shadow-otsimo border border-sky-100/90',
        'p-6 md:p-10 w-full',
        className,
      ].join(' ')}
    >
      {children}
    </section>
  );
}
