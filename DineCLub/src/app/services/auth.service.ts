import { Injectable, signal } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { CurrentUser, ROLE_PERMISSIONS, User, UserRole } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<CurrentUser | null>(null);
  private isLoggedInSubject = new BehaviorSubject<boolean>(false);

  // Signals for reactive UI
  currentUser = signal<CurrentUser | null>(null);
  isLoggedIn = signal<boolean>(false);

  // Observables for components that need them
  currentUser$ = this.currentUserSubject.asObservable();
  isLoggedIn$ = this.isLoggedInSubject.asObservable();

  // Sample users for demo
  private sampleUsers: User[] = [
    { id: '1', name: 'John Smith', role: 'waiter', username: 'waiter', isActive: true },
    { id: '2', name: 'Sarah Johnson', role: 'cashier', username: 'cashier', isActive: true },
    { id: '3', name: 'Mike Wilson', role: 'manager', username: 'manager', isActive: true },
    { id: '4', name: 'Restaurant Owner', role: 'owner', username: 'owner', isActive: true }
  ];

  constructor() {
    // Check for existing session
    this.initializeAuth();
  }

  private initializeAuth(): void {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      const user = JSON.parse(storedUser);
      this.setCurrentUser(user);
    }
  }

  quickLogin(role: UserRole): Observable<CurrentUser> {
    return new Observable(observer => {
      const user = this.sampleUsers.find(u => u.role === role);
      if (user) {
        const currentUser: CurrentUser = {
          role: user.role,
          name: user.name,
          permissions: ROLE_PERMISSIONS[user.role]
        };

        this.setCurrentUser(currentUser);
        observer.next(currentUser);
        observer.complete();
      } else {
        observer.error('Invalid role');
      }
    });
  }

  login(username: string, password: string, role?: UserRole): Observable<CurrentUser> {
    return new Observable(observer => {
      // Simulate authentication
      setTimeout(() => {
        if (username && password) {
          let user: User | undefined;

          if (role) {
            // Use provided role
            user = this.sampleUsers.find(u => u.role === role);
          } else {
            // Try to find user by username
            user = this.sampleUsers.find(u => u.username === username);
          }

          if (user) {
            const currentUser: CurrentUser = {
              role: user.role,
              name: username, // Use entered username as display name
              permissions: ROLE_PERMISSIONS[user.role]
            };

            this.setCurrentUser(currentUser);
            observer.next(currentUser);
            observer.complete();
          } else {
            observer.error('Invalid credentials');
          }
        } else {
          observer.error('Username and password required');
        }
      }, 500); // Simulate network delay
    });
  }

  logout(): void {
    localStorage.removeItem('currentUser');
    this.currentUserSubject.next(null);
    this.isLoggedInSubject.next(false);
    this.currentUser.set(null);
    this.isLoggedIn.set(false);
  }

  private setCurrentUser(user: CurrentUser): void {
    localStorage.setItem('currentUser', JSON.stringify(user));
    this.currentUserSubject.next(user);
    this.isLoggedInSubject.next(true);
    this.currentUser.set(user);
    this.isLoggedIn.set(true);
  }

  hasPermission(feature: string): boolean {
    const user = this.currentUser();
    return user?.permissions.features[feature] || false;
  }

  hasTabAccess(tab: string): boolean {
    const user = this.currentUser();
    return user?.permissions.tabs.includes(tab) || false;
  }

  getCurrentUserRole(): UserRole | null {
    return this.currentUser()?.role || null;
  }
}
