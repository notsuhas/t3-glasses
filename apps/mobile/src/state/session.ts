import { create } from "zustand";

interface ISession {
  preview: string | null;
  showPreview: (preview: string | null) => void;
  toast: string;
  notify: (toast: string) => void;
  fullAccess: string | null;
  setAccess: (provider: string | null) => void;
}

export const useSession = create<ISession>((set) => ({
  preview: null,
  showPreview: (preview) => set({ preview }),
  toast: "",
  notify: (toast) => set({ toast }),
  fullAccess: null,
  setAccess: (fullAccess) => set({ fullAccess }),
}));
