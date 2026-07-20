import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import type { UUID } from '../types/api';

interface BranchState {
  activeBranchId: UUID | null;
  setActiveBranchId: (id: UUID | null) => void;
}

export const useBranchStore = create<BranchState>()(
  persist(
    (set) => ({
      activeBranchId: null,
      setActiveBranchId: (id) => set({ activeBranchId: id }),
    }),
    {
      name: 'ivedi-active-branch',
    }
  )
);
