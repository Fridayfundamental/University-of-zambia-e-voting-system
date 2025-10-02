import { useState, useLayoutEffect, useRef, useCallback } from 'react';

export function useParentSize<T extends HTMLElement>() {
  const parentRef = useRef<T | null>(null);
  const [size, setSize] = useState<{width: number, height: number}>({ width: 0, height: 0 });

  const ref = useCallback((node: T | null) => {
    if (node) {
      parentRef.current = node;
      // Trigger a re-measure when the ref is attached.
      observe();
    }
  }, []);

  const observe = () => {
    const parent = parentRef.current;
    if (!parent) return;
    
    const resizeObserver = new ResizeObserver(entries => {
      if (!entries || entries.length === 0) {
        return;
      }
      const { width, height } = entries[0].contentRect;
      setSize({ width, height });
    });
    
    resizeObserver.observe(parent);
    
    return () => {
      resizeObserver.disconnect();
    };
  }

  useLayoutEffect(observe, [parentRef.current]);

  return { ref, ...size };
}
