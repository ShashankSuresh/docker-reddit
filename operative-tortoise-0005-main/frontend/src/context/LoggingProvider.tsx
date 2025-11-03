
/**
 * @fileoverview Defines the LoggingProvider, a component that automatically logs various user interactions throughout the application.
 * It captures navigation, clicks, scrolling, hovers, key presses, and focus events.
 */

'use client';

import { useEffect, useRef, useCallback } from 'react';
import { usePathname } from 'next/navigation';
import { logEvent, ActionType } from '@/lib/logger';
import { useAuth } from './AuthContext';

/**
 * Traverses up the DOM tree from a given element to find the closest `data-testid` attribute.
 * @param {HTMLElement | null} element - The element to start searching from.
 * @returns {string | undefined} The value of the `data-testid` attribute if found, otherwise undefined.
 */
const getTestId = (element: HTMLElement | null): string | undefined => {
    let current = element;
    while (current) {
        const testId = current.getAttribute('data-testid');
        if (testId) return testId;
        current = current.parentElement;
    }
    return undefined;
}

/**
 * A provider component that sets up global event listeners to log user interactions.
 * This component should wrap the main application layout.
 *
 * @param {{ children: React.ReactNode }} props - The component props.
 * @returns {JSX.Element} The rendered children.
 */
export const LoggingProvider = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();
  const { sessionId } = useAuth();
  const previousPathname = useRef<string | null>(null);

  /**
   * A centralized logging function that sends event data to the logging service.
   * It automatically includes the session ID and page URL.
   *
   * @param {ActionType} action_type - The type of action being logged.
   * @param {string} [target_element_identifier] - The `data-testid` of the target element.
   * @param {Record<string, any>} [action_payload] - Additional data to include with the log.
   */
  const log = useCallback((action_type: ActionType, target_element_identifier?: string, action_payload?: Record<string, any>) => {
    
    if (!sessionId) {
      logEvent({
        actionType: action_type,
        payload: {
          text: action_payload?.text || 'N/A',
          page_url: window.location.href,
          element_identifier: target_element_identifier,
          ...action_payload,
        }
      }, 'guest-session');
      return;
    }
    logEvent({
      actionType: action_type,
      payload: {
        text: action_payload?.text || 'N/A',
        page_url: window.location.href,
        element_identifier: target_element_identifier,
        ...action_payload,
      }
    }, sessionId);
  }, [sessionId]);

  useEffect(() => {
    // --- NAVIGATION LOGIC ---
    if (previousPathname.current !== null && previousPathname.current !== pathname) {
        const navigationTiming = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming;
        let navigationType: 'GO_TO_URL' | 'GO_BACK' | 'GO_FORWARD' = 'GO_TO_URL';
        // This is a simplification. 'back_forward' covers both back and forward.
        if (navigationTiming.type === 'back_forward') {
            navigationType = 'GO_BACK'; // Or 'GO_FORWARD', we can't easily tell
        }
        
        log(navigationType, undefined, {
            text: `Navigated to ${pathname}`,
            target_url: pathname,
        });
    }
    previousPathname.current = pathname;
    
    
    
    // --- CLICK LISTENER ---
    /**
     * Handles click events anywhere in the document.
     * @param {MouseEvent} event - The click event.
     */
    const handleClick = (event: MouseEvent) => {
      
      const testId = getTestId(event.target as HTMLElement);
      
      log('CLICK', testId, { 
        text: (event.target as HTMLElement)?.innerText?.substring(0, 200) || "N/A",
        coordinates: { x: event.clientX, y: event.clientY } 
      });
    };

    // --- SCROLL LISTENER (DEBOUNCED) ---
    let scrollTimeout: NodeJS.Timeout;
    /**
     * Handles scroll events on the document, debounced to avoid excessive logging.
     */
    const handleScroll = () => {
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(() => {
            log('SCROLL', undefined, { 
                text: 'User scrolled the page',
                scroll_x: window.scrollX,
                scroll_y: window.scrollY
            });
        }, 300);
    };

    // --- HOVER LISTENER (DEBOUNCED) ---
    let hoverTimeout: NodeJS.Timeout;
    /**
     * Handles mouseover events on the document, debounced and filtered for elements with a `data-testid`.
     * @param {MouseEvent} event - The mouseover event.
     */
    const handleMouseOver = (event: MouseEvent) => {
        clearTimeout(hoverTimeout);
        const testId = getTestId(event.target as HTMLElement);
        if (!testId) return;

        hoverTimeout = setTimeout(() => {
            log('HOVER', testId, { 
                text: `User hovered over element with testid ${testId}`
            });
        }, 300);
    };
    
    // --- KEYDOWN LISTENER ---
    /**
     * Handles keydown events on input and textarea elements.
     * Redacts the key for password fields.
     * @param {KeyboardEvent} event - The keydown event.
     */
    const handleKeyDown = (event: KeyboardEvent) => {
        const target = event.target as HTMLInputElement | HTMLTextAreaElement;
        if (target.tagName !== 'INPUT' && target.tagName !== 'TEXTAREA') return;

        
        const testId = getTestId(target);
        const isPassword = target.type === 'password';

        log('KEY_PRESS', testId, { text: "Key pressed in element", key: isPassword ? 'REDACTED' : event.key });
    }

    // --- FOCUS LISTENER ---
    /**
     * Handles focus events on elements with a `data-testid`.
     * @param {FocusEvent} event - The focus event.
     */
    const handleFocus = (event: FocusEvent) => {
        const testId = getTestId(event.target as HTMLElement);
        if(!testId) return; // Only log focus on elements with a testid

        
        log('FOCUS', testId, { text: `User focused on element ${testId}` });
    }
    
    // --- INITIAL PAGE LOAD ---
    
    if (previousPathname.current === null) {
        log('PAGE_LOAD', undefined, { text: 'Initial page load' });
    }

    // --- ATTACH LISTENERS ---
    
    document.addEventListener('click', handleClick);
    document.addEventListener('scroll', handleScroll);
    document.addEventListener('mouseover', handleMouseOver);
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('focusin', handleFocus);

    // --- CLEANUP ---
    return () => {
      
      document.removeEventListener('click', handleClick);
      document.removeEventListener('scroll', handleScroll);
      document.removeEventListener('mouseover', handleMouseOver);
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('focusin', handleFocus);
    };
  }, [pathname, sessionId, log]);

  return <>{children}</>;
}; 