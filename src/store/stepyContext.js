import { createContext, useContext } from 'react';

export const StepyContext = createContext(null);

export function useStepy() {
  const ctx = useContext(StepyContext);
  if (!ctx) throw new Error('useStepy must be used inside StepyProvider');
  return ctx;
}
