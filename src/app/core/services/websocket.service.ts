import { Injectable, signal } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { Observable, Subject } from 'rxjs';
import { environment } from '../../../environments/environment';
import { MaintenanceRequest, Status } from '../../models';

export interface WebSocketMessage<T = any> {
  type: string;
  data: T;
  timestamp: string;
}

export interface StatusChangeData {
  request: MaintenanceRequest;
  oldStatus: Status;
  newStatus: Status;
}

@Injectable({
  providedIn: 'root',
})
export class WebsocketService {
  private socket: Socket | null = null;
  private isConnectedSignal = signal<boolean>(false);

  // Subjects for different events
  private requestCreated$ = new Subject<WebSocketMessage<MaintenanceRequest>>();
  private requestAssigned$ = new Subject<WebSocketMessage<MaintenanceRequest>>();
  private statusChanged$ = new Subject<WebSocketMessage<StatusChangeData>>();
  private newAssignment$ = new Subject<WebSocketMessage<MaintenanceRequest>>();
  private requestUpdated$ = new Subject<WebSocketMessage<MaintenanceRequest>>();

  readonly isConnected = this.isConnectedSignal.asReadonly();

  connect(): void {
    if (this.socket?.connected) return;

    this.socket = io(environment.wsUrl, {
      transports: ['websocket'],
      autoConnect: true,
    });

    this.socket.on('connect', () => {
      console.log('WebSocket connected');
      this.isConnectedSignal.set(true);
    });

    this.socket.on('disconnect', () => {
      console.log('WebSocket disconnected');
      this.isConnectedSignal.set(false);
    });

    this.socket.on('requestCreated', (data: WebSocketMessage<MaintenanceRequest>) => {
      this.requestCreated$.next(data);
    });

    this.socket.on('requestAssigned', (data: WebSocketMessage<MaintenanceRequest>) => {
      this.requestAssigned$.next(data);
    });

    this.socket.on('statusChanged', (data: WebSocketMessage<StatusChangeData>) => {
      this.statusChanged$.next(data);
    });

    this.socket.on('newAssignment', (data: WebSocketMessage<MaintenanceRequest>) => {
      this.newAssignment$.next(data);
    });

    this.socket.on('requestUpdated', (data: WebSocketMessage<MaintenanceRequest>) => {
      this.requestUpdated$.next(data);
    });
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  joinRoom(room: string): void {
    this.socket?.emit('joinRoom', room);
  }

  leaveRoom(room: string): void {
    this.socket?.emit('leaveRoom', room);
  }

  joinTechnicianRoom(technicianId: string): void {
    this.joinRoom(`technician-${technicianId}`);
  }

  joinRequestRoom(requestId: string): void {
    this.joinRoom(`request-${requestId}`);
  }

  onRequestCreated(): Observable<WebSocketMessage<MaintenanceRequest>> {
    return this.requestCreated$.asObservable();
  }

  onRequestAssigned(): Observable<WebSocketMessage<MaintenanceRequest>> {
    return this.requestAssigned$.asObservable();
  }

  onStatusChanged(): Observable<WebSocketMessage<StatusChangeData>> {
    return this.statusChanged$.asObservable();
  }

  onNewAssignment(): Observable<WebSocketMessage<MaintenanceRequest>> {
    return this.newAssignment$.asObservable();
  }

  onRequestUpdated(): Observable<WebSocketMessage<MaintenanceRequest>> {
    return this.requestUpdated$.asObservable();
  }
}
