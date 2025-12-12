import { Injectable, signal, computed } from '@angular/core';

export interface Toast {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
  duration: number;
}

@Injectable({
  providedIn: 'root',
})
export class NotificationService {
  private toastsSignal = signal<Toast[]>([]);
  private toastId = 0;

  readonly toasts = computed(() => this.toastsSignal());

  success(message: string, duration: number = 3000): void {
    this.addToast(message, 'success', duration);
  }

  error(message: string, duration: number = 5000): void {
    this.addToast(message, 'error', duration);
  }

  info(message: string, duration: number = 3000): void {
    this.addToast(message, 'info', duration);
  }

  warning(message: string, duration: number = 4000): void {
    this.addToast(message, 'warning', duration);
  }

  private addToast(message: string, type: Toast['type'], duration: number): void {
    const id = ++this.toastId;
    const toast: Toast = { id, message, type, duration };
    
    this.toastsSignal.update(toasts => [...toasts, toast]);

    setTimeout(() => {
      this.removeToast(id);
    }, duration);
  }

  removeToast(id: number): void {
    this.toastsSignal.update(toasts => toasts.filter(t => t.id !== id));
  }
}
