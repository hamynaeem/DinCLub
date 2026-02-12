import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MenuItem } from '../../models/menu.model';
import { OrderItem, OrderType } from '../../models/order.model';
import { AuthService } from '../../services/auth.service';
import { MenuService } from '../../services/menu.service';
import { OrderService } from '../../services/order.service';
import { TableService } from '../../services/table.service';

@Component({
  selector: 'app-new-order',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './new-order.html',
  styleUrl: './new-order.scss'
})
export class NewOrderComponent {
  private authService = inject(AuthService);
  private menuService = inject(MenuService);
  private orderService = inject(OrderService);
  private tableService = inject(TableService);
  private router = inject(Router);

  // Signals for reactive state
  availableMenuItems = this.menuService.menuItems;
  currentUser = this.authService.currentUser;

  // Order details
  selectedTable = signal<number | null>(null);
  orderType = signal<OrderType>('dine-in');
  customerName = signal<string>('');
  customerPhone = signal<string>('');
  orderNotes = signal<string>('');
  orderItems = signal<OrderItem[]>([]);
  availableTables = signal<any[]>([]);

  // UI state
  isSubmitting = signal<boolean>(false);

  // Order types for template
  orderTypes: OrderType[] = ['dine-in', 'takeaway', 'delivery'];

  // Categories for filtering
  categories = ['Appetizers', 'Main Course', 'Desserts', 'Beverages', 'Specials'];
  selectedCategory = signal<string>('All');

  constructor() {
    // Load available tables
    this.loadAvailableTables();
  }

  private loadAvailableTables(): void {
    this.tableService.getAvailableTables().subscribe(tables => {
      this.availableTables.set(tables);
    });
  }

  get filteredMenuItems(): MenuItem[] {
    const items = this.availableMenuItems();
    if (this.selectedCategory() === 'All') {
      return items;
    }
    return items.filter(item => item.category === this.selectedCategory());
  }

  get subtotal(): number {
    return this.orderItems().reduce((sum, item) => sum + item.totalPrice, 0);
  }

  get tax(): number {
    return this.subtotal * 0.1; // 10% tax
  }

  get total(): number {
    return this.subtotal + this.tax;
  }

  // Helper methods for template
  setOrderType(type: OrderType): void {
    this.orderType.set(type);
    // Reset table selection when changing order type
    if (type !== 'dine-in') {
      this.selectedTable.set(null);
    }
  }

  getOrderTypeIcon(type: string): string {
    switch (type) {
      case 'dine-in': return '🍽️';
      case 'takeaway': return '🥡';
      case 'delivery': return '🚚';
      default: return '📋';
    }
  }

  getOrderTypeLabel(type: string): string {
    switch (type) {
      case 'dine-in': return 'Dine In';
      case 'takeaway': return 'Takeaway';
      case 'delivery': return 'Delivery';
      default: return type;
    }
  }

  getCategoryIcon(category: string): string {
    switch (category.toLowerCase()) {
      case 'all': return '🍽️';
      case 'appetizers': return '🥗';
      case 'main course': return '🍖';
      case 'desserts': return '🍰';
      case 'beverages': return '🥤';
      case 'specials': return '⭐';
      default: return '🍴';
    }
  }

  getTotalQuantity(): number {
    return this.orderItems().reduce((sum, item) => sum + item.quantity, 0);
  }

  trackByItemId(index: number, item: OrderItem): number {
    return item.id;
  }

  canSubmitOrder(): boolean {
    // Check if order can be submitted
    if (this.orderItems().length === 0) return false;
    if (this.orderType() === 'dine-in' && !this.selectedTable()) return false;
    if (!this.customerName().trim()) return false;
    return true;
  }

  getSubmitErrorMessage(): string {
    if (this.orderItems().length === 0) {
      return 'Please add items to the order';
    }
    if (this.orderType() === 'dine-in' && !this.selectedTable()) {
      return 'Please select a table for dine-in orders';
    }
    if (!this.customerName().trim()) {
      return 'Please enter customer name';
    }
    return '';
  }

  addItemToOrder(menuItem: MenuItem): void {
    const existingItem = this.orderItems().find(item => item.id === menuItem.id);

    if (existingItem) {
      // Increase quantity if item already exists
      const updatedItems = this.orderItems().map(item =>
        item.id === menuItem.id
          ? { ...item, quantity: item.quantity + 1, totalPrice: (item.quantity + 1) * item.price }
          : item
      );
      this.orderItems.set(updatedItems);
    } else {
      // Add new item
      const newItem: OrderItem = {
        id: menuItem.id,
        name: menuItem.name,
        price: menuItem.price,
        quantity: 1,
        totalPrice: menuItem.price,
        image: menuItem.image
      };
      this.orderItems.set([...this.orderItems(), newItem]);
    }
  }

  updateItemQuantity(itemId: number, quantity: number): void {
    if (quantity <= 0) {
      this.removeItem(itemId);
      return;
    }

    const updatedItems = this.orderItems().map(item =>
      item.id === itemId
        ? { ...item, quantity, totalPrice: quantity * item.price }
        : item
    );
    this.orderItems.set(updatedItems);
  }

  removeItem(itemId: number): void {
    const updatedItems = this.orderItems().filter(item => item.id !== itemId);
    this.orderItems.set(updatedItems);
  }

  // Action button methods
  saveDraft(): void {
    if (this.orderItems().length === 0) return;

    const draftOrder = {
      table: this.orderType() === 'dine-in' ? `Table ${this.selectedTable()}` : '',
      type: this.orderType(),
      customer: this.customerName() || 'Draft Order',
      phone: this.customerPhone(),
      notes: this.orderNotes(),
      items: this.orderItems(),
      subtotal: this.subtotal,
      tax: this.tax,
      total: this.total,
      isDraft: true
    };

    // Save to local storage or send to service
    localStorage.setItem('draftOrder', JSON.stringify(draftOrder));
    alert('Order saved as draft!');
  }

  printOrder(): void {
    if (this.orderItems().length === 0) return;

    // Create printable content
    const printContent = this.generatePrintContent();
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(printContent);
      printWindow.document.close();
      printWindow.print();
    }
  }

  cancelOrder(): void {
    if (this.orderItems().length > 0) {
      const confirmCancel = confirm('Are you sure you want to cancel this order? All items will be removed.');
      if (!confirmCancel) return;
    }

    // Reset all order data
    this.orderItems.set([]);
    this.customerName.set('');
    this.customerPhone.set('');
    this.orderNotes.set('');
    this.selectedTable.set(null);
    this.orderType.set('dine-in');

    // Navigate back to dashboard
    this.router.navigate(['/dashboard']);
  }

  private generatePrintContent(): string {
    const orderDate = new Date().toLocaleString();
    const waiterName = this.currentUser()?.name || 'Unknown Waiter';

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Order Receipt</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 10px; }
          .order-info { margin: 20px 0; }
          .items { margin: 20px 0; }
          .item { display: flex; justify-content: space-between; margin: 5px 0; }
          .totals { border-top: 2px solid #333; padding-top: 10px; margin-top: 20px; }
          .total-row { display: flex; justify-content: space-between; margin: 5px 0; }
          .final-total { font-weight: bold; font-size: 1.2em; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Restaurant Order</h1>
          <p>Date: ${orderDate}</p>
          <p>Waiter: ${waiterName}</p>
        </div>

        <div class="order-info">
          <p><strong>Order Type:</strong> ${this.getOrderTypeLabel(this.orderType())}</p>
          ${this.orderType() === 'dine-in' ? `<p><strong>Table:</strong> ${this.selectedTable()}</p>` : ''}
          <p><strong>Customer:</strong> ${this.customerName() || 'Walk-in Customer'}</p>
          ${this.customerPhone() ? `<p><strong>Phone:</strong> ${this.customerPhone()}</p>` : ''}
          ${this.orderNotes() ? `<p><strong>Notes:</strong> ${this.orderNotes()}</p>` : ''}
        </div>

        <div class="items">
          <h3>Order Items:</h3>
          ${this.orderItems().map(item => `
            <div class="item">
              <span>${item.name} x${item.quantity}</span>
              <span>$${item.totalPrice.toFixed(2)}</span>
            </div>
          `).join('')}
        </div>

        <div class="totals">
          <div class="total-row">
            <span>Subtotal:</span>
            <span>$${this.subtotal.toFixed(2)}</span>
          </div>
          <div class="total-row">
            <span>Tax (10%):</span>
            <span>$${this.tax.toFixed(2)}</span>
          </div>
          <div class="total-row final-total">
            <span>Total:</span>
            <span>$${this.total.toFixed(2)}</span>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  async submitOrder(): Promise<void> {
    if (!this.canSubmitOrder()) {
      alert(this.getSubmitErrorMessage());
      return;
    }

    this.isSubmitting.set(true);

    try {
      const newOrder = {
        table: this.orderType() === 'dine-in' ? `Table ${this.selectedTable()}` : '',
        type: this.orderType(),
        customer: this.customerName() || 'Walk-in Customer',
        phone: this.customerPhone(),
        notes: this.orderNotes(),
        items: this.orderItems(),
        subtotal: this.subtotal,
        tax: this.tax,
        total: this.total
      };

      const waiterName = this.currentUser()?.name || 'Unknown Waiter';
      await this.orderService.createOrder(newOrder, waiterName).toPromise();

      // If dine-in, update table status
      if (this.orderType() === 'dine-in' && this.selectedTable()) {
        this.tableService.updateTableStatus(this.selectedTable()!, 'occupied').subscribe();
      }

      // Clear draft if exists
      localStorage.removeItem('draftOrder');

      alert('Order created successfully!');
      this.router.navigate(['/orders']);
    } catch (error) {
      alert('Failed to create order. Please try again.');
    } finally {
      this.isSubmitting.set(false);
    }
  }

  goBack(): void {
    this.router.navigate(['/dashboard']);
  }
}
