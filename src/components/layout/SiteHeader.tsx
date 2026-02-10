import React from 'react';
import { Link } from 'react-router-dom';

type SiteHeaderProps = {
  right?: React.ReactNode;
};

const SiteHeader: React.FC<SiteHeaderProps> = ({ right }) => {
  return (
    <header className="border-b border-white/60 bg-white/70 backdrop-blur dark:border-white/10 dark:bg-slate-950/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-4 flex items-center gap-3">
        <Link
          to="/"
          className="flex items-center gap-2 font-black text-slate-900 dark:text-slate-100 min-w-0 flex-1"
        >
          <img src="/logo.svg" alt="LudoBlast" className="h-8 w-8 sm:h-9 sm:w-9 flex-shrink-0" />
          <span className="truncate text-lg sm:text-2xl">LudoBlast</span>
        </Link>

        {right ? <div className="flex items-center gap-2 sm:gap-3 justify-end flex-shrink-0">{right}</div> : null}
      </div>
    </header>
  );
};

export default SiteHeader;
