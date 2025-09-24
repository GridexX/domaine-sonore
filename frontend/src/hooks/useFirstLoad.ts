"use client";

import { useEffect, useState } from "react";

export function useFirstLoad() {
  const [isFirstLoad, setIsFirstLoad] = useState(true);
  const [hasAnimated, setHasAnimated] = useState(false);

  useEffect(() => {
    // Check if this is the first load by looking for a session storage flag
    const hasLoadedBefore = sessionStorage.getItem('navbar-animated');
    
    if (hasLoadedBefore) {
      setIsFirstLoad(false);
      setHasAnimated(true);
    } else {
      // Mark that we've animated and set a flag in session storage
      setTimeout(() => {
        setHasAnimated(true);
        sessionStorage.setItem('navbar-animated', 'true');
      }, 10000); // Wait for animation to complete
    }
  }, []);

  return { isFirstLoad, hasAnimated };
}