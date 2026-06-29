'use client';

import { createContext, useContext } from 'react';

export interface ImmersiveNavContextValue {
  collapsible: boolean;
  sidebarOpen: boolean;
  toggleSidebar: () => void;
}

export const ImmersiveNavContext = createContext<ImmersiveNavContextValue | null>(null);

export function useImmersiveNav(): ImmersiveNavContextValue | null {
  return useContext(ImmersiveNavContext);
}
