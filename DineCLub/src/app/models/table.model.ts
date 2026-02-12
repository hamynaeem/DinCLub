export type TableStatus = 'available' | 'occupied' | 'reserved' | 'cleaning';

export interface Table {
  number: number;
  status: TableStatus;
  capacity: number;
  currentOrder?: string;
  reservedBy?: string;
  reservationTime?: Date;
}
