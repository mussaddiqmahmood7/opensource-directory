'use client';

import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
} from 'react';

type SearchTransfer = {
  active: boolean;
  value: string;
};

type SearchExperience = {
  transfer: SearchTransfer;
  focusOnBrowseRef: React.MutableRefObject<boolean>;
  updateTransferValue: (value: string) => void;
  beginTransfer: (value: string) => void;
  finishTransfer: () => void;
};

const SearchExperienceContext = createContext<SearchExperience | null>(null);

export function SearchExperienceProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [transfer, setTransfer] = useState<SearchTransfer>({
    active: false,
    value: '',
  });
  const focusOnBrowseRef = useRef(false);

  const updateTransferValue = useCallback((value: string) => {
    setTransfer((current) => ({ ...current, value }));
  }, []);

  const beginTransfer = useCallback((value: string) => {
    focusOnBrowseRef.current = true;
    setTransfer({ active: true, value });
  }, []);

  const finishTransfer = useCallback(() => {
    focusOnBrowseRef.current = false;
    setTransfer((current) => ({ ...current, active: false }));
  }, []);

  return (
    <SearchExperienceContext.Provider
      value={{
        transfer,
        focusOnBrowseRef,
        updateTransferValue,
        beginTransfer,
        finishTransfer,
      }}
    >
      {children}
    </SearchExperienceContext.Provider>
  );
}

export function useSearchExperience() {
  const context = useContext(SearchExperienceContext);
  if (!context) {
    throw new Error(
      'useSearchExperience must be used within SearchExperienceProvider'
    );
  }
  return context;
}
