import { Injectable, signal } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { MenuCategory, MenuItem } from '../models/menu.model';

@Injectable({
  providedIn: 'root'
})
export class MenuService {
  private menuItemsSubject = new BehaviorSubject<MenuItem[]>([]);
  private categoriesSubject = new BehaviorSubject<MenuCategory[]>([]);

  // Signals
  menuItems = signal<MenuItem[]>([]);
  categories = signal<MenuCategory[]>([]);

  // Observables
  menuItems$ = this.menuItemsSubject.asObservable();
  categories$ = this.categoriesSubject.asObservable();

  // Sample menu items
  private sampleMenuItems: MenuItem[] = [
    {
      id: 1,
      name: 'Classic Burger',
      price: 15.99,
      description: 'Beef patty with lettuce, tomato, cheese',
      category: 'Main Course',
      image: '🍔',
      isActive: true,
      preparationTime: 15
    },
    {
      id: 2,
      name: 'Margherita Pizza',
      price: 18.99,
      description: 'Fresh mozzarella, tomato sauce, basil',
      category: 'Main Course',
      image: '🍕',
      isActive: true,
      preparationTime: 20
    },
    {
      id: 3,
      name: 'Caesar Salad',
      price: 12.99,
      description: 'Romaine lettuce, croutons, parmesan',
      category: 'Appetizer',
      image: '🥗',
      isActive: true,
      preparationTime: 10
    },
    {
      id: 4,
      name: 'Chocolate Cake',
      price: 8.99,
      description: 'Rich chocolate cake with vanilla ice cream',
      category: 'Dessert',
      image: '🍰',
      isActive: true,
      preparationTime: 5
    },
    {
      id: 5,
      name: 'Fresh Orange Juice',
      price: 4.99,
      description: 'Freshly squeezed orange juice',
      category: 'Beverage',
      image: '🥤',
      isActive: true,
      preparationTime: 2
    },
    {
      id: 6,
      name: 'Grilled Salmon',
      price: 24.99,
      description: 'Atlantic salmon with herbs and lemon',
      category: 'Main Course',
      image: '🐟',
      isActive: true,
      preparationTime: 25
    }
  ];

  // Sample categories
  private sampleCategories: MenuCategory[] = [
    { id: 'appetizer', name: 'Appetizer', displayOrder: 1, isActive: true },
    { id: 'main-course', name: 'Main Course', displayOrder: 2, isActive: true },
    { id: 'dessert', name: 'Dessert', displayOrder: 3, isActive: true },
    { id: 'beverage', name: 'Beverage', displayOrder: 4, isActive: true }
  ];

  constructor() {
    this.menuItems.set(this.sampleMenuItems);
    this.categories.set(this.sampleCategories);
    this.menuItemsSubject.next(this.sampleMenuItems);
    this.categoriesSubject.next(this.sampleCategories);
  }

  getAllMenuItems(): Observable<MenuItem[]> {
    return of(this.sampleMenuItems);
  }

  getActiveMenuItems(): Observable<MenuItem[]> {
    const activeItems = this.sampleMenuItems.filter(item => item.isActive);
    return of(activeItems);
  }

  getMenuItemsByCategory(category: string): Observable<MenuItem[]> {
    const items = this.sampleMenuItems.filter(item =>
      item.category === category && item.isActive
    );
    return of(items);
  }

  getMenuItemById(id: number): Observable<MenuItem | undefined> {
    const item = this.sampleMenuItems.find(item => item.id === id);
    return of(item);
  }

  getAllCategories(): Observable<MenuCategory[]> {
    return of(this.sampleCategories);
  }

  getActiveCategories(): Observable<MenuCategory[]> {
    const activeCategories = this.sampleCategories.filter(cat => cat.isActive);
    return of(activeCategories.sort((a, b) => a.displayOrder - b.displayOrder));
  }

  addMenuItem(item: Omit<MenuItem, 'id'>): Observable<MenuItem> {
    return new Observable(observer => {
      const newId = Math.max(...this.sampleMenuItems.map(i => i.id)) + 1;
      const newItem: MenuItem = { ...item, id: newId };

      this.sampleMenuItems.push(newItem);
      this.menuItems.set([...this.sampleMenuItems]);
      this.menuItemsSubject.next([...this.sampleMenuItems]);

      observer.next(newItem);
      observer.complete();
    });
  }

  updateMenuItem(id: number, updates: Partial<MenuItem>): Observable<MenuItem> {
    return new Observable(observer => {
      const itemIndex = this.sampleMenuItems.findIndex(item => item.id === id);
      if (itemIndex >= 0) {
        this.sampleMenuItems[itemIndex] = { ...this.sampleMenuItems[itemIndex], ...updates };
        this.menuItems.set([...this.sampleMenuItems]);
        this.menuItemsSubject.next([...this.sampleMenuItems]);
        observer.next(this.sampleMenuItems[itemIndex]);
      } else {
        observer.error('Menu item not found');
      }
      observer.complete();
    });
  }

  deleteMenuItem(id: number): Observable<boolean> {
    return new Observable(observer => {
      const itemIndex = this.sampleMenuItems.findIndex(item => item.id === id);
      if (itemIndex >= 0) {
        this.sampleMenuItems.splice(itemIndex, 1);
        this.menuItems.set([...this.sampleMenuItems]);
        this.menuItemsSubject.next([...this.sampleMenuItems]);
        observer.next(true);
      } else {
        observer.error('Menu item not found');
      }
      observer.complete();
    });
  }

  toggleMenuItemStatus(id: number): Observable<MenuItem> {
    return new Observable(observer => {
      const itemIndex = this.sampleMenuItems.findIndex(item => item.id === id);
      if (itemIndex >= 0) {
        this.sampleMenuItems[itemIndex].isActive = !this.sampleMenuItems[itemIndex].isActive;
        this.menuItems.set([...this.sampleMenuItems]);
        this.menuItemsSubject.next([...this.sampleMenuItems]);
        observer.next(this.sampleMenuItems[itemIndex]);
      } else {
        observer.error('Menu item not found');
      }
      observer.complete();
    });
  }
}
