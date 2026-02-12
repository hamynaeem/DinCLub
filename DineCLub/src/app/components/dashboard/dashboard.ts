import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})
export class DashboardComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  // Current user info
  currentUser = this.authService.currentUser;

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  hasPermission(feature: string): boolean {
    return this.authService.hasPermission(feature);
  }

  // Navigation methods
  navigateToNewOrder(): void {
    this.router.navigate(['/new-order']);
  }

  navigateToOrders(): void {
    this.router.navigate(['/orders']);
  }

  navigateToTables(): void {
    this.router.navigate(['/tables']);
  }

  navigateToMenu(): void {
    this.router.navigate(['/menu']);
  }
  navigateToCashier(): void {
    this.router.navigate(['/cashier']);
  }
  navigateToHall(): void {
    this.router.navigate(['/hall']);
  }
  navigateToCategories(): void {
    this.router.navigate(['/categories']);
  }

  navigateToStaff(): void {
    this.router.navigate(['/staff']);
  }
}
