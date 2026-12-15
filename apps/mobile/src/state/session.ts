import { create } from "zustand";

interface ISession {
  toast: string;
  notify: (toast: string) => void;
  freshChat: boolean;
  fullAccess: string | null;
  setAccess: (provider: string | null) => void;
}

export const useSession = create<ISession>((set) => ({
  toast: "",
  notify: (toast) => set({ toast }),
  freshChat: false,
  fullAccess: null,
  setAccess: (fullAccess) => set({ fullAccess }),
}));
