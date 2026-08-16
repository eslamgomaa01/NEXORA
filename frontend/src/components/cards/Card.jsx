import React from 'react';

export default function Card({ children, className = '', hoverEffect = false, ...props }) {
  return (
    <div
      className={`rounded-3xl border border-slate-800 bg-[#0b1120] text-slate-100 shadow-md transition-all duration-200 ${
        hoverEffect ? 'hover:shadow-2xl hover:border-teal-500/40 hover:-translate-y-0.5' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className = '' }) {
  return (
    <div className={`p-5 border-b border-slate-800 ${className}`}>
      {children}
    </div>
  );
}

export function CardBody({ children, className = '' }) {
  return <div className={`p-5 ${className}`}>{children}</div>;
}

export function CardFooter({ children, className = '' }) {
  return (
    <div className={`p-5 border-t border-slate-800 bg-[#070b14] rounded-b-3xl ${className}`}>
      {children}
    </div>
  );
}
