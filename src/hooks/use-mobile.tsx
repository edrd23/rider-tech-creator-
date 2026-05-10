import * as React from "react"

const MOBILE_BREAKPOINT = 768

export function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState<boolean | undefined>(undefined);

  React.useEffect(() => {
    // This check is important for SSR, where `window` is not defined.
    if (typeof window === 'undefined') {
        return;
    }

    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`);
    
    // Function to update state based on media query
    const onChange = () => {
        setIsMobile(mql.matches);
    };

    // Set the initial state
    onChange();

    // Add listener for changes
    mql.addEventListener("change", onChange);

    // Cleanup listener on unmount
    return () => mql.removeEventListener("change", onChange);
  }, []); // Empty dependency array ensures this runs only once on mount

  return isMobile;
}
