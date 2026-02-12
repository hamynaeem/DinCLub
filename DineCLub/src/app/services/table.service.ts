import { Injectable, signal } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { Table, TableStatus } from '../models/table.model';

@Injectable({
  providedIn: 'root'
})
export class TableService {
  private tablesSubject = new BehaviorSubject<Table[]>([]);

  // Signal
  tables = signal<Table[]>([]);

  // Observable
  tables$ = this.tablesSubject.asObservable();

  // Sample tables
  private sampleTables: Table[] = [
    { number: 1, status: 'available', capacity: 4 },
    { number: 2, status: 'occupied', capacity: 2 },
    { number: 3, status: 'reserved', capacity: 6 },
    { number: 4, status: 'available', capacity: 4 },
    { number: 5, status: 'occupied', capacity: 8 },
    { number: 6, status: 'available', capacity: 2 },
    { number: 7, status: 'cleaning', capacity: 4 },
    { number: 8, status: 'available', capacity: 6 }
  ];

  constructor() {
    this.tables.set(this.sampleTables);
    this.tablesSubject.next(this.sampleTables);
  }

  getAllTables(): Observable<Table[]> {
    return of(this.sampleTables);
  }

  getAvailableTables(): Observable<Table[]> {
    const availableTables = this.sampleTables.filter(table => table.status === 'available');
    return of(availableTables);
  }

  getTableByNumber(tableNumber: number): Observable<Table | undefined> {
    const table = this.sampleTables.find(t => t.number === tableNumber);
    return of(table);
  }

  updateTableStatus(tableNumber: number, status: TableStatus): Observable<Table> {
    return new Observable(observer => {
      const tableIndex = this.sampleTables.findIndex(t => t.number === tableNumber);
      if (tableIndex >= 0) {
        this.sampleTables[tableIndex].status = status;
        this.tables.set([...this.sampleTables]);
        this.tablesSubject.next([...this.sampleTables]);
        observer.next(this.sampleTables[tableIndex]);
      } else {
        observer.error('Table not found');
      }
      observer.complete();
    });
  }

  reserveTable(tableNumber: number, customerName: string, reservationTime?: Date): Observable<Table> {
    return new Observable(observer => {
      const tableIndex = this.sampleTables.findIndex(t => t.number === tableNumber);
      if (tableIndex >= 0 && this.sampleTables[tableIndex].status === 'available') {
        this.sampleTables[tableIndex].status = 'reserved';
        this.sampleTables[tableIndex].reservedBy = customerName;
        this.sampleTables[tableIndex].reservationTime = reservationTime || new Date();

        this.tables.set([...this.sampleTables]);
        this.tablesSubject.next([...this.sampleTables]);
        observer.next(this.sampleTables[tableIndex]);
      } else {
        observer.error('Table not available for reservation');
      }
      observer.complete();
    });
  }

  occupyTable(tableNumber: number, orderId?: string): Observable<Table> {
    return new Observable(observer => {
      const tableIndex = this.sampleTables.findIndex(t => t.number === tableNumber);
      if (tableIndex >= 0 && ['available', 'reserved'].includes(this.sampleTables[tableIndex].status)) {
        this.sampleTables[tableIndex].status = 'occupied';
        this.sampleTables[tableIndex].currentOrder = orderId;
        this.sampleTables[tableIndex].reservedBy = undefined;
        this.sampleTables[tableIndex].reservationTime = undefined;

        this.tables.set([...this.sampleTables]);
        this.tablesSubject.next([...this.sampleTables]);
        observer.next(this.sampleTables[tableIndex]);
      } else {
        observer.error('Table cannot be occupied');
      }
      observer.complete();
    });
  }

  clearTable(tableNumber: number): Observable<Table> {
    return new Observable(observer => {
      const tableIndex = this.sampleTables.findIndex(t => t.number === tableNumber);
      if (tableIndex >= 0) {
        this.sampleTables[tableIndex].status = 'available';
        this.sampleTables[tableIndex].currentOrder = undefined;
        this.sampleTables[tableIndex].reservedBy = undefined;
        this.sampleTables[tableIndex].reservationTime = undefined;

        this.tables.set([...this.sampleTables]);
        this.tablesSubject.next([...this.sampleTables]);
        observer.next(this.sampleTables[tableIndex]);
      } else {
        observer.error('Table not found');
      }
      observer.complete();
    });
  }
}
