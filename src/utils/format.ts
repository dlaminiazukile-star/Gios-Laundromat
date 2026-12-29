import { OrderItem } from '../types';

/** Items sold per kg are weighed at pickup, so they carry no quantity until then. */
export const isWeighedAtPickup = (item: Pick<OrderItem, 'unit'>) => item.unit === 'kg';

/** Human readable quantity: "Weighed at pickup" for kg items not yet weighed. */
export const formatItemQty = (item: Pick<OrderItem, 'unit' | 'quantity'>) =>
  item.unit === 'kg' && item.quantity <= 0 ? 'Weighed at pickup' : `${item.quantity} ${item.unit}`;
