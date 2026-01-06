// src/contexts/LoadingProvider.tsx
import { createContext, useState, type ReactNode } from "react";

interface LoadingContextType {
  loading: boolean;
  setLoading: (value: boolean) => void;
}

const LoadingContext = createContext<LoadingContextType>({
  loading: false,
  setLoading: () => {},
});

export const LoadingProvider = ({ children }: { children: ReactNode }) => {
  const [loading, setLoading] = useState(false);

  // Expose setLoading to window for testing
  /*  useEffect(() => {
    (window as any).setLoading = setLoading;
  }, []); */

  return (
    <LoadingContext.Provider value={{ loading, setLoading }}>
      {children}
    </LoadingContext.Provider>
  );
};

// Export the context separately if needed
export { LoadingContext };
