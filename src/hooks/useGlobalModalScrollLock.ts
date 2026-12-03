'use client';

import { useEffect } from 'react';

/**
 * Global observer hook that detects whenever a modal overlay is present in the DOM.
 * Applies `body.has-open-modal` class to lock background scrolling cleanly
 * without layout shifts (using scrollbar-gutter: stable), and removes it when all modals close.
 */
export function useGlobalModalScrollLock() {
  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    const checkModals = () => {
      // Check if any modal backdrop or fixed overlay is currently active in the DOM
      const hasModal = Boolean(
        document.querySelector('.fixed.inset-0.z-50, .fixed.inset-0.z-60, [role="dialog"]')
      );

      if (hasModal) {
        if (!document.body.classList.contains('has-open-modal')) {
          document.body.classList.add('has-open-modal');
        }
      } else {
        if (document.body.classList.contains('has-open-modal')) {
          document.body.classList.remove('has-open-modal');
        }
      }
    };

    // Initial check
    checkModals();

    // Observe changes to the DOM body to automatically detect modal insertions/removals
    const observer = new MutationObserver(() => {
      checkModals();
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class', 'style', 'hidden'],
    });

    return () => {
      observer.disconnect();
      document.body.classList.remove('has-open-modal');
    };
  }, []);
}
