import { CommonModule } from '@angular/common';
import { Component, computed, OnInit, signal } from '@angular/core';
import { MatBadgeModule } from '@angular/material/badge';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Router } from '@angular/router';
import { Order, OrderStatus } from '../../models/order.model';
import { OrderService } from '../../services/order.service';
import { TableService } from '../../services/table.service';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatBadgeModule,
    MatChipsModule,
    MatDividerModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './orders.html',
  styleUrl: './orders.scss'
})
export class OrdersComponent implements OnInit {
  orders = signal<Order[]>([]);
  loading = signal(false);

  // Computed properties for filtering orders
  pendingOrders = computed(() =>
    this.orders().filter(order => order.status === 'pending')
  );

  preparingOrders = computed(() =>
    this.orders().filter(order => order.status === 'preparing')
  );

  readyOrders = computed(() =>
    this.orders().filter(order => order.status === 'ready')
  );

  completedOrders = computed(() =>
    this.orders().filter(order => order.status === 'completed')
  );

  constructor(
    private orderService: OrderService,
    private tableService: TableService,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadOrders();
  }

  loadOrders() {
    this.loading.set(true);
    this.orderService.getAllOrders().subscribe({
      next: (orders: Order[]) => {
        this.orders.set(orders);
        this.loading.set(false);
      },
      error: (error: any) => {
        console.error('Error loading orders:', error);
        this.loading.set(false);
      }
    });
  }

  updateOrderStatus(orderId: string, status: OrderStatus) {
    this.orderService.updateOrderStatus(orderId, status).subscribe({
      next: () => {
        this.loadOrders(); // Refresh the orders list
      },
      error: (error) => {
        console.error('Error updating order status:', error);
      }
    });
  }

  getStatusColor(status: OrderStatus): string {
    switch (status) {
      case 'pending':
        return 'warn';
      case 'preparing':
        return 'accent';
      case 'ready':
        return 'primary';
      case 'completed':
        return '';
      default:
        return '';
    }
  }

  getStatusIcon(status: OrderStatus): string {
    switch (status) {
      case 'pending':
        return 'schedule';
      case 'preparing':
        return 'restaurant';
      case 'ready':
        return 'done';
      case 'completed':
        return 'check_circle';
      default:
        return 'help';
    }
  }

  getNextStatus(currentStatus: OrderStatus): OrderStatus | null {
    switch (currentStatus) {
      case 'pending':
        return 'preparing';
      case 'preparing':
        return 'ready';
      case 'ready':
        return 'completed';
      default:
        return null;
    }
  }

  getNextStatusLabel(currentStatus: OrderStatus): string {
    const nextStatus = this.getNextStatus(currentStatus);
    switch (nextStatus) {
      case 'preparing':
        return 'Start Preparing';
      case 'ready':
        return 'Mark Ready';
      case 'completed':
        return 'Complete Order';
      default:
        return '';
    }
  }

  canAdvanceStatus(status: OrderStatus): boolean {
    return this.getNextStatus(status) !== null;
  }

  goBack() {
    this.router.navigate(['/dashboard']);
  }

  goToNewOrder() {
    this.router.navigate(['/new-order']);
  }

  calculateOrderTotal(order: Order): number {
    return order.total;
  }

  getTableName(tableId: string): string {
    return tableId || 'Unknown Table';
  }
}
