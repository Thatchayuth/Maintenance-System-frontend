import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, from, of } from 'rxjs';
import { catchError, switchMap, tap } from 'rxjs/operators';
import { Router } from '@angular/router';

interface PushSubscriptionResponse {
  message: string;
  subscriptionId: string;
  ipAddress: string;
}

interface VapidKeyResponse {
  publicKey: string;
}

@Injectable({
  providedIn: 'root'
})
export class PushNotificationService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly apiUrl = 'http://localhost:3000/api/notifications';

  private swRegistration: ServiceWorkerRegistration | null = null;
  private isSubscribed = new BehaviorSubject<boolean>(false);
  private permission = new BehaviorSubject<NotificationPermission>('default');

  readonly isSubscribed$ = this.isSubscribed.asObservable();
  readonly permission$ = this.permission.asObservable();

  constructor() {
    this.initServiceWorker();
    this.listenToServiceWorkerMessages();
  }

  private async initServiceWorker(): Promise<void> {
    if (!('serviceWorker' in navigator)) {
      console.warn('Service Worker not supported in this browser');
      return;
    }

    try {
      this.swRegistration = await navigator.serviceWorker.register('/sw.js', {
        scope: '/'
      });
      console.log('Service Worker registered successfully');

      // Check current subscription status
      const subscription = await this.swRegistration.pushManager.getSubscription();
      this.isSubscribed.next(!!subscription);

      // Update permission status
      if ('Notification' in window) {
        this.permission.next(Notification.permission);
      }
    } catch (error) {
      console.error('Service Worker registration failed:', error);
    }
  }

  private listenToServiceWorkerMessages(): void {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', (event) => {
        if (event.data?.type === 'NOTIFICATION_CLICK') {
          const url = event.data.url;
          if (url) {
            this.router.navigateByUrl(url);
          }
        }
      });
    }
  }

  async requestPermission(): Promise<NotificationPermission> {
    if (!('Notification' in window)) {
      console.warn('Notifications not supported');
      return 'denied';
    }

    const permission = await Notification.requestPermission();
    this.permission.next(permission);
    return permission;
  }

  getVapidPublicKey(): Observable<string> {
    return this.http.get<VapidKeyResponse>(`${this.apiUrl}/vapid-public-key`).pipe(
      switchMap(response => of(response.publicKey)),
      catchError(error => {
        console.error('Failed to get VAPID public key:', error);
        throw error;
      })
    );
  }

  subscribe(deviceName?: string): Observable<PushSubscriptionResponse> {
    return this.getVapidPublicKey().pipe(
      switchMap(vapidPublicKey => 
        from(this.subscribeToPush(vapidPublicKey, deviceName))
      ),
      tap(() => this.isSubscribed.next(true)),
      catchError(error => {
        console.error('Failed to subscribe to push notifications:', error);
        throw error;
      })
    );
  }

  private async subscribeToPush(vapidPublicKey: string, deviceName?: string): Promise<PushSubscriptionResponse> {
    if (!this.swRegistration) {
      throw new Error('Service Worker not registered');
    }

    // Request permission if not granted
    const permission = await this.requestPermission();
    if (permission !== 'granted') {
      throw new Error('Notification permission denied');
    }

    // Convert VAPID key
    const applicationServerKey = this.urlBase64ToUint8Array(vapidPublicKey);

    // Subscribe to push manager
    const subscription = await this.swRegistration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: applicationServerKey as BufferSource
    });

    // Send subscription to server
    const subscriptionJson = subscription.toJSON();
    
    const response = await this.http.post<PushSubscriptionResponse>(
      `${this.apiUrl}/subscribe`,
      {
        endpoint: subscriptionJson.endpoint,
        keys: subscriptionJson.keys,
        deviceName: deviceName || this.getDeviceName()
      }
    ).toPromise();

    return response!;
  }

  unsubscribe(): Observable<void> {
    return from(this.unsubscribeFromPush()).pipe(
      tap(() => this.isSubscribed.next(false)),
      catchError(error => {
        console.error('Failed to unsubscribe from push notifications:', error);
        throw error;
      })
    );
  }

  private async unsubscribeFromPush(): Promise<void> {
    if (!this.swRegistration) {
      return;
    }

    const subscription = await this.swRegistration.pushManager.getSubscription();
    if (subscription) {
      await this.http.delete(`${this.apiUrl}/unsubscribe`, {
        body: { endpoint: subscription.endpoint }
      }).toPromise();
      
      await subscription.unsubscribe();
    }
  }

  sendTestNotification(): Observable<{ message: string; success: number; failed: number }> {
    return this.http.post<{ message: string; success: number; failed: number }>(
      `${this.apiUrl}/test`,
      {}
    );
  }

  getSubscriptions(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/subscriptions`);
  }

  private urlBase64ToUint8Array(base64String: string): Uint8Array {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding)
      .replace(/-/g, '+')
      .replace(/_/g, '/');

    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);

    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  }

  private getDeviceName(): string {
    const userAgent = navigator.userAgent;
    
    if (/Windows/.test(userAgent)) {
      return 'Windows PC';
    } else if (/Macintosh/.test(userAgent)) {
      return 'Mac';
    } else if (/Linux/.test(userAgent)) {
      return 'Linux PC';
    } else if (/iPhone|iPad/.test(userAgent)) {
      return 'iOS Device';
    } else if (/Android/.test(userAgent)) {
      return 'Android Device';
    }
    
    return 'Unknown Device';
  }

  // Check if push notifications are supported
  isSupported(): boolean {
    return 'serviceWorker' in navigator && 
           'PushManager' in window && 
           'Notification' in window;
  }
}
