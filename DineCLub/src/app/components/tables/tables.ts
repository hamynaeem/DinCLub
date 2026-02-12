import { CommonModule } from '@angular/common';
import { Component, computed, OnInit, signal } from '@angular/core';
import { MatBadgeModule } from '@angular/material/badge';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { Order } from '../../models/order.model';
import { Table, TableStatus } from '../../models/table.model';
import { OrderService } from '../../services/order.service';
import { TableService } from '../../services/table.service';

@Component({
  selector: 'app-tables',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatBadgeModule,
    MatChipsModule,
    MatDividerModule,
    MatProgressSpinnerModule,
    MatDialogModule,
    MatSnackBarModule
  ],
  templateUrl: './tables.html',
  styleUrl: './tables.scss'
})
export class TablesComponent implements OnInit {
  tables = signal<Table[]>([]);
  orders = signal<Order[]>([]);
  loading = signal(false);

  // Computed properties for filtering tables
  availableTables = computed(() =>
    this.tables().filter(table => table.status === 'available')
  );

  occupiedTables = computed(() =>
    this.tables().filter(table => table.status === 'occupied')
  );

  reservedTables = computed(() =>
    this.tables().filter(table => table.status === 'reserved')
  );

  cleaningTables = computed(() =>
    this.tables().filter(table => table.status === 'cleaning')
  );

  constructor(
    private tableService: TableService,
    private orderService: OrderService,
    private router: Router,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit() {
    this.loadTables();
    this.loadOrders();
  }

  loadTables() {
    this.loading.set(true);
    this.tableService.getAllTables().subscribe({
      next: (tables: Table[]) => {
        this.tables.set(tables);
        this.loading.set(false);
      },
      error: (error: any) => {
        console.error('Error loading tables:', error);
        this.loading.set(false);
      }
    });
  }

  loadOrders() {
    this.orderService.getAllOrders().subscribe({
      next: (orders: Order[]) => {
        this.orders.set(orders);
      },
      error: (error: any) => {
        console.error('Error loading orders:', error);
      }
    });
  }

  updateTableStatus(tableNumber: number, status: TableStatus) {
    this.tableService.updateTableStatus(tableNumber, status).subscribe({
      next: () => {
        this.loadTables(); // Refresh the tables list
        this.showSnackBar(`Table status updated to ${status}`);
      },
      error: (error: any) => {
        console.error('Error updating table status:', error);
        this.showSnackBar('Error updating table status');
      }
    });
  }

  getStatusColor(status: TableStatus): string {
    switch (status) {
      case 'available':
        return 'primary';
      case 'occupied':
        return 'warn';
      case 'reserved':
        return 'accent';
      case 'cleaning':
        return '';
      default:
        return '';
    }
  }

  getStatusIcon(status: TableStatus): string {
    switch (status) {
      case 'available':
        return 'check_circle';
      case 'occupied':
        return 'people';
      case 'reserved':
        return 'event_seat';
      case 'cleaning':
        return 'cleaning_services';
      default:
        return 'help';
    }
  }

  getTableOrders(tableNumber: number): Order[] {
    return this.orders().filter(order =>
      order.table === `Table ${tableNumber}` &&
      order.status !== 'completed'
    );
  }

  getActiveOrdersCount(tableNumber: number): number {
    return this.getTableOrders(tableNumber).length;
  }

  hasActiveOrders(tableNumber: number): boolean {
    return this.getActiveOrdersCount(tableNumber) > 0;
  }

  canChangeStatus(table: Table, newStatus: TableStatus): boolean {
    // Business logic for status transitions
    switch (newStatus) {
      case 'available':
        return !this.hasActiveOrders(table.number);
      case 'occupied':
        return table.status === 'available' || table.status === 'reserved';
      case 'reserved':
        return table.status === 'available';
      case 'cleaning':
        return !this.hasActiveOrders(table.number);
      default:
        return false;
    }
  }

  getAvailableActions(table: Table): Array<{status: TableStatus, label: string, icon: string}> {
    const actions: Array<{status: TableStatus, label: string, icon: string}> = [];

    if (this.canChangeStatus(table, 'available')) {
      actions.push({status: 'available', label: 'Mark Available', icon: 'check_circle'});
    }
    if (this.canChangeStatus(table, 'occupied')) {
      actions.push({status: 'occupied', label: 'Mark Occupied', icon: 'people'});
    }
    if (this.canChangeStatus(table, 'reserved')) {
      actions.push({status: 'reserved', label: 'Mark Reserved', icon: 'event_seat'});
    }
    if (this.canChangeStatus(table, 'cleaning')) {
      actions.push({status: 'cleaning', label: 'Mark Cleaning', icon: 'cleaning_services'});
    }

    return actions;
  }

  goBack() {
    this.router.navigate(['/dashboard']);
  }

  goToNewOrder() {
    this.router.navigate(['/new-order']);
  }

  goToOrders() {
    this.router.navigate(['/orders']);
  }

  viewTableOrders(table: Table) {
    // Navigate to orders with table filter
    this.router.navigate(['/orders'], { queryParams: { tableId: table.number } });
  }

  showSnackBar(message: string) {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      horizontalPosition: 'center',
      verticalPosition: 'bottom'
    });
  }
}
