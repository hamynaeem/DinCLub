import { Injectable, signal } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { CurrentOrder, Order, OrderItem, OrderStatus } from '../models/order.model';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private ordersSubject = new BehaviorSubject<Order[]>([]);
  private currentOrderSubject = new BehaviorSubject<CurrentOrder>(this.getEmptyOrder());

  // Signals
  orders = signal<Order[]>([]);
  currentOrder = signal<CurrentOrder>(this.getEmptyOrder());

  // Observables
  orders$ = this.ordersSubject.asObservable();
  currentOrder$ = this.currentOrderSubject.asObservable();

  // Sample orders
  private sampleOrders: Order[] = [
    {
      id: '001',
      table: 'Table 5',
      items: 'Burger, Fries, Coke',
      total: 45.99,
      status: 'pending',
      waiter: 'John',
      customer: 'Customer A',
      orderType: 'dine-in',
      timestamp: new Date().toLocaleString()
    },
    {
      id: '002',
      table: 'Table 3',
      items: 'Pizza, Salad',
      total: 32.50,
      status: 'preparing',
      waiter: 'Sarah',
      customer: 'Customer B',
      orderType: 'dine-in',
      timestamp: new Date().toLocaleString()
    },
    {
      id: '003',
      table: 'Table 7',
      items: 'Steak, Wine',
      total: 89.99,
      status: 'ready',
      waiter: 'Mike',
      customer: 'Customer C',
      orderType: 'dine-in',
      timestamp: new Date().toLocaleString()
    },
    {
      id: '004',
      table: 'Takeaway',
      items: 'Pasta, Juice',
      total: 24.99,
      status: 'completed',
      waiter: 'Lisa',
      customer: 'Customer D',
      orderType: 'takeaway',
      timestamp: new Date().toLocaleString()
    }
  ];

  constructor() {
    this.orders.set(this.sampleOrders);
    this.ordersSubject.next(this.sampleOrders);
  }

  private getEmptyOrder(): CurrentOrder {
    return {
      table: '',
      type: 'dine-in',
      customer: '',
      phone: '',
      notes: '',
      items: [],
      subtotal: 0,
      tax: 0,
      total: 0
    };
  }

  getAllOrders(): Observable<Order[]> {
    return of(this.sampleOrders);
  }

  getOrderById(id: string): Observable<Order | undefined> {
    const order = this.sampleOrders.find(o => o.id === id);
    return of(order);
  }

  createOrder(orderData: CurrentOrder, waiterName: string): Observable<Order> {
    return new Observable(observer => {
      const orderId = String(this.sampleOrders.length + 1).padStart(3, '0');

      const newOrder: Order = {
        id: orderId,
        table: orderData.type === 'dine-in' ? `Table ${orderData.table}` : orderData.type.charAt(0).toUpperCase() + orderData.type.slice(1),
        items: orderData.items.map(item => item.name).join(', '),
        total: orderData.total,
        status: 'pending',
        waiter: waiterName,
        customer: orderData.customer || 'Walk-in Customer',
        phone: orderData.phone,
        notes: orderData.notes,
        orderType: orderData.type,
        timestamp: new Date().toLocaleString(),
        orderItems: orderData.items
      };

      this.sampleOrders.unshift(newOrder);
      this.orders.set([...this.sampleOrders]);
      this.ordersSubject.next([...this.sampleOrders]);

      observer.next(newOrder);
      observer.complete();
    });
  }

  updateOrderStatus(orderId: string, status: OrderStatus): Observable<Order> {
    return new Observable(observer => {
      const orderIndex = this.sampleOrders.findIndex(o => o.id === orderId);
      if (orderIndex >= 0) {
        this.sampleOrders[orderIndex].status = status;
        this.orders.set([...this.sampleOrders]);
        this.ordersSubject.next([...this.sampleOrders]);
        observer.next(this.sampleOrders[orderIndex]);
      } else {
        observer.error('Order not found');
      }
      observer.complete();
    });
  }

  // Current order management
  initializeNewOrder(): void {
    const emptyOrder = this.getEmptyOrder();
    this.currentOrder.set(emptyOrder);
    this.currentOrderSubject.next(emptyOrder);
  }

  updateCurrentOrder(order: Partial<CurrentOrder>): void {
    const current = this.currentOrder();
    const updated = { ...current, ...order };
    this.calculateOrderTotal(updated);
    this.currentOrder.set(updated);
    this.currentOrderSubject.next(updated);
  }

  addItemToCurrentOrder(item: OrderItem): void {
    const current = this.currentOrder();
    const existingItemIndex = current.items.findIndex(i => i.id === item.id);

    if (existingItemIndex >= 0) {
      current.items[existingItemIndex].quantity += item.quantity;
      current.items[existingItemIndex].totalPrice = current.items[existingItemIndex].quantity * current.items[existingItemIndex].price;
    } else {
      current.items.push({ ...item });
    }

    this.calculateOrderTotal(current);
    this.currentOrder.set(current);
    this.currentOrderSubject.next(current);
  }

  updateItemQuantity(itemId: number, quantity: number): void {
    const current = this.currentOrder();
    const itemIndex = current.items.findIndex(i => i.id === itemId);

    if (itemIndex >= 0) {
      if (quantity <= 0) {
        current.items.splice(itemIndex, 1);
      } else {
        current.items[itemIndex].quantity = quantity;
        current.items[itemIndex].totalPrice = current.items[itemIndex].quantity * current.items[itemIndex].price;
      }

      this.calculateOrderTotal(current);
      this.currentOrder.set(current);
      this.currentOrderSubject.next(current);
    }
  }

  removeItemFromCurrentOrder(itemId: number): void {
    const current = this.currentOrder();
    current.items = current.items.filter(i => i.id !== itemId);
    this.calculateOrderTotal(current);
    this.currentOrder.set(current);
    this.currentOrderSubject.next(current);
  }

  private calculateOrderTotal(order: CurrentOrder): void {
    order.subtotal = order.items.reduce((sum, item) => sum + item.totalPrice, 0);
    order.tax = order.subtotal * 0.085; // 8.5% tax
    order.total = order.subtotal + order.tax;
  }

  clearCurrentOrder(): void {
    this.initializeNewOrder();
  }
}
