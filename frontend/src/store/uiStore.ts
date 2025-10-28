import { create } from 'zustand';

type ToastVariant = 'default' | 'success' | 'error' | 'warning';

export type ToastMessage = {
  id: string;
  title: string;
  description?: string;
  variant?: ToastVariant;
};

type UIState = {
  toasts: ToastMessage[];
  showToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
};

const generateId = () => window.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2, 9);

export const useUIStore = create<UIState>((set) => ({
  toasts: [],
  showToast: (toast) =>
    set((state) => ({
      toasts: [...state.toasts, { ...toast, id: generateId() }],
    })),
  dismissToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((toast) => toast.id !== id),
    })),
}));
