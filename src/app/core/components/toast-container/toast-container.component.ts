import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService, Toast } from '../../services/notification.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast-container position-fixed top-0 end-0 p-3" style="z-index: 1100;">
      @for (toast of notificationService.toasts(); track toast.id) {
        <div class="toast show" 
             [class.bg-success]="toast.type === 'success'"
             [class.bg-danger]="toast.type === 'error'"
             [class.bg-info]="toast.type === 'info'"
             [class.bg-warning]="toast.type === 'warning'"
             [class.text-white]="toast.type !== 'warning'"
             role="alert">
          <div class="toast-header"
               [class.bg-success]="toast.type === 'success'"
               [class.bg-danger]="toast.type === 'error'"
               [class.bg-info]="toast.type === 'info'"
               [class.bg-warning]="toast.type === 'warning'"
               [class.text-white]="toast.type !== 'warning'">
            <i class="fas me-2" 
               [class.fa-check-circle]="toast.type === 'success'"
               [class.fa-times-circle]="toast.type === 'error'"
               [class.fa-info-circle]="toast.type === 'info'"
               [class.fa-exclamation-triangle]="toast.type === 'warning'">
            </i>
            <strong class="me-auto">
              {{ toast.type === 'success' ? 'Success' : 
                 toast.type === 'error' ? 'Error' : 
                 toast.type === 'info' ? 'Info' : 'Warning' }}
            </strong>
            <button type="button" class="btn-close" 
                    [class.btn-close-white]="toast.type !== 'warning'"
                    (click)="notificationService.removeToast(toast.id)">
            </button>
          </div>
          <div class="toast-body">
            {{ toast.message }}
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .toast {
      min-width: 300px;
      margin-bottom: 0.5rem;
      animation: slideIn 0.3s ease-out;
    }

    @keyframes slideIn {
      from {
        transform: translateX(100%);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }

    .toast-header {
      border-bottom-color: rgba(255, 255, 255, 0.2);
    }

    .bg-success .toast-header,
    .bg-danger .toast-header,
    .bg-info .toast-header {
      border-bottom-color: rgba(255, 255, 255, 0.2);
    }

    .bg-warning .toast-header {
      border-bottom-color: rgba(0, 0, 0, 0.1);
    }
  `]
})
export class ToastContainerComponent {
  notificationService = inject(NotificationService);
}
