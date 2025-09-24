"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface NavButtonsProps {
  variant?: "desktop" | "mobile";
  isFirstLoad?: boolean;
}

export function NavButtons({ 
  variant = "desktop",
  isFirstLoad = false,
}: NavButtonsProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // Check if admin token exists
    const token = localStorage.getItem('admin-token');
    setIsAuthenticated(!!token);
  }, []);


  if (variant === "mobile") {
    return (
      <div className="space-y-4">
        <Link href="/collectif">
          <Button
            variant="ghost"
            className="w-full text-blue-300 hover:text-white px-6 py-3 text-lg font-medium"
          >
            Le collectif
          </Button>
        </Link>
        <Link href="/events">
          <Button
            variant="ghost"
            className="w-full text-blue-300 hover:text-white px-6 py-3 text-lg font-medium"
          >
            Les événements
          </Button>
        </Link>
        {isAuthenticated && (
          <Link href="/admin">
            <Button
              variant="ghost"
              className="w-full text-green-300 hover:text-white px-6 py-3 text-lg font-medium"
            >
              Admin
            </Button>
          </Link>
        )}
      </div>
    );
  }

  return (
    <div className="hidden md:flex items-center space-x-8">
      <Link href="/collectif">
        <Button
          variant="ghost"
          className={`relative text-blue-300 hover:text-white px-6 py-3 text-lg font-medium overflow-hidden group ${isFirstLoad ? 'transition-all duration-300' : 'transition-colors duration-200'}`}
        >
          <span className="relative z-10">Le collectif</span>
          <div className={`absolute inset-0 bg-gradient-to-r from-blue-600/20 to-cyan-600/20 translate-y-full group-hover:translate-y-0 ${isFirstLoad ? 'transition-transform duration-300' : 'transition-transform duration-200'}`} />
        </Button>
      </Link>
      <Link href="/events">
        <Button
          variant="ghost"
          className={`relative text-blue-300 hover:text-white px-6 py-3 text-lg font-medium overflow-hidden group ${isFirstLoad ? 'transition-all duration-300' : 'transition-colors duration-200'}`}
        >
          <span className="relative z-10">Les événements</span>
          <div className={`absolute inset-0 bg-gradient-to-r from-cyan-600/20 to-sky-600/20 translate-y-full group-hover:translate-y-0 ${isFirstLoad ? 'transition-transform duration-300' : 'transition-transform duration-200'}`} />
        </Button>
      </Link>
      {isAuthenticated && (
        <Link href="/admin">
          <Button
            variant="ghost"
            className={`relative text-green-300 hover:text-white px-6 py-3 text-lg font-medium overflow-hidden group ${isFirstLoad ? 'transition-all duration-300' : 'transition-colors duration-200'}`}
          >
            <span className="relative z-10">Admin</span>
            <div className={`absolute inset-0 bg-gradient-to-r from-green-600/20 to-emerald-600/20 translate-y-full group-hover:translate-y-0 ${isFirstLoad ? 'transition-transform duration-300' : 'transition-transform duration-200'}`} />
          </Button>
        </Link>
      )}
    </div>
  );
}