import ordersJson from "@/data/orders.json";
import { findProduct, store } from "./store-data";
import type { Order, OrderLine, OrderStatus, OrderView, ReturnableOrder, TimelineStep } from "./types";

// Orders hold customer emails, so only server code may import this file.
export const orders = ordersJson as Order[];
export const findOrder = (number: string) => orders.find((o) => o.number === number);

/** Relative labels need no clock or time zone, so they can be pre-rendered. */
export function relativeDay(offset: number): string {
  if (offset === 0) return "Today";
  if (offset === 1) return "Tomorrow";
  if (offset === -1) return "Yesterday";
  return offset > 0 ? `In ${offset} days` : `${-offset} days ago`;
}

const STATUS_LABEL: Record<OrderStatus, string> = {
  processing: "Processing",
  packed: "Packed",
  in_transit: "In transit",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  delayed: "Delayed",
  cancelled: "Cancelled",
  return_in_progress: "Return in progress",
  refunded: "Refunded",
};

function headline(o: Order): string {
  const eta = o.etaInDays === undefined ? "" : relativeDay(o.etaInDays).toLowerCase();
  switch (o.status) {
    case "processing": return `Getting ready, arriving ${eta}`;
    case "packed": return `Packed, arriving ${eta}`;
    case "in_transit": return `Arriving ${eta}`;
    case "out_for_delivery": return "Arriving today";
    case "delayed": return `Delayed, now arriving ${eta}`;
    case "delivered": return `Delivered ${relativeDay(-(o.deliveredDaysAgo ?? 0)).toLowerCase()}`;
    case "cancelled": return "This order was cancelled";
    case "return_in_progress": return "Your return is on its way";
    case "refunded": return "This order was refunded";
  }
}

function timeline(o: Order): TimelineStep[] {
  const ago = (d?: number) => (d === undefined ? "" : relativeDay(-d));
  const placed: TimelineStep = { label: "Order placed", when: ago(o.placedDaysAgo), state: "done" };
  if (o.status === "cancelled")
    return [placed, { label: "Cancelled", when: ago(o.closedDaysAgo), state: "problem" }];

  const shipped = o.shippedDaysAgo !== undefined;
  const eta = o.etaInDays === undefined ? "" : relativeDay(o.etaInDays);
  const delivered = o.deliveredDaysAgo !== undefined;

  const steps: TimelineStep[] = [
    placed,
    {
      label: "Packed",
      when: shipped ? ago(o.shippedDaysAgo) : o.status === "packed" ? "Today" : "Next step",
      state: shipped ? "done" : o.status === "packed" ? "current" : "upcoming",
    },
    {
      label: o.status === "delayed" ? "Delayed in transit" : o.status === "out_for_delivery" ? "Out for delivery" : "In transit",
      when: o.status === "out_for_delivery" ? "Today" : ago(o.shippedDaysAgo),
      state: delivered ? "done" : o.status === "delayed" ? "problem" : shipped ? "current" : "upcoming",
    },
    {
      label: "Delivered",
      when: delivered ? ago(o.deliveredDaysAgo) : eta,
      state: delivered ? "done" : "upcoming",
    },
  ];
  if (o.status === "return_in_progress") steps.push({ label: "Return in progress", when: "Now", state: "current" });
  if (o.status === "refunded") steps.push({ label: "Refunded", when: ago(o.closedDaysAgo), state: "done" });
  return steps;
}

export function orderLines(o: Order): OrderLine[] {
  return o.items.flatMap((i) => {
    const p = findProduct(i.sku);
    return p ? [{ sku: p.sku, name: p.name, size: i.size, quantity: i.quantity, price: p.price, image: p.image }] : [];
  });
}

export function toOrderView(o: Order): OrderView {
  const items = orderLines(o);
  return {
    number: o.number,
    firstName: o.customer.name.split(" ")[0],
    status: o.status,
    statusLabel: STATUS_LABEL[o.status],
    headline: headline(o),
    note: o.note,
    carrier: o.carrier,
    tracking: o.tracking,
    total: items.reduce((sum, i) => sum + i.price * i.quantity, 0),
    items,
    timeline: timeline(o),
  };
}

/** Days left in the return window, or null if the order can't be returned. */
export function returnDaysLeft(o: Order): number | null {
  if (o.status !== "delivered" || o.deliveredDaysAgo === undefined) return null;
  const left = store.returnWindowDays - o.deliveredDaysAgo;
  return left >= 0 ? left : null;
}

export function toReturnable(o: Order): ReturnableOrder | null {
  const daysLeft = returnDaysLeft(o);
  if (daysLeft === null) return null;
  return {
    number: o.number,
    deliveredLabel: `Delivered ${relativeDay(-(o.deliveredDaysAgo ?? 0)).toLowerCase()}`,
    daysLeft,
    items: orderLines(o),
  };
}

/** The shopper that visitors chat as. */
export const demoCustomerOrders = () =>
  orders.filter((o) => o.customer.email === store.demoCustomer.email);
