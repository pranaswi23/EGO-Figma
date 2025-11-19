import { useEffect, useRef } from 'react';

interface PerformanceMonitorProps {
  componentName: string;
  children: React.ReactNode;
}

export function PerformanceMonitor({ componentName, children }: PerformanceMonitorProps) {
  const startTimeRef = useRef<number>(performance.now());
  const mounted = useRef<boolean>(false);

  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      const loadTime = performance.now() - startTimeRef.current;
      
      if (loadTime > 1000) {
        console.warn(`${componentName} took ${loadTime.toFixed(2)}ms to mount`);
      }
      
      if (loadTime > 10000) {
        console.error(`${componentName} exceeded 10s load time: ${loadTime.toFixed(2)}ms`);
      }
    }
  }, [componentName]);

  return <>{children}</>;
}