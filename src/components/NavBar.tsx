import React from 'react';
import { AuthMode } from '../types';

interface NavBarProps {
  onOpenAuth: (mode: AuthMode) => void;
}

export const NavBar: React.FC<NavBarProps> = ({ onOpenAuth }) => {
  return (
    <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 pt-6">
      <div className="flex items-center gap-2 text-lg font-semibold text-white">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-white/15 text-white font-bold">
          Z
        </span>
        <span>NexusPay</span>
      </div>

      <div className="hidden items-center gap-7 text-sm text-white/80 md:flex">
        <a href="#capabilities" className="hover:text-white transition">Product</a>
        <a href="#pricing" className="hover:text-white transition">Pricing</a>
        <a href="#features" className="hover:text-white transition">Integration</a>
        <a href="#testimonials" className="hover:text-white transition">Resources</a>
      </div>

      <div className="flex items-center gap-2">
        <button
          id="btn-signin"
          onClick={() => onOpenAuth('signin')}
          className="rounded-full bg-white/10 px-4 py-2 text-sm text-white hover:bg-white/15 transition cursor-pointer"
        >
          Sign In
        </button>
        <button
          id="btn-get-access"
          onClick={() => onOpenAuth('signup')}
          className="rounded-full bg-highlight px-4 py-2 text-sm font-semibold text-highlight-foreground hover:brightness-95 transition cursor-pointer"
        >
          Get Access
        </button>
      </div>
    </nav>
  );
};
