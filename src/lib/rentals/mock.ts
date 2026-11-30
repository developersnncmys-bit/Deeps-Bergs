/**
 * Rental bookings — mock store for the UI phase.
 * Mirrors the shape the real rental service will return (SOW R05 — rentals,
 * extensions, deposit lifecycle). Swap `loadRentals` for an API call later.
 */

export type RentalStatus =
  | "upcoming" // booked, not yet shipped
  | "active" // in the customer's hands
  | "due-return" // return window open
  | "returned" // back at the atelier
  | "cancelled";

export type DepositStatus =
  | "held" // paid, waiting on return
  | "refunded" // full deposit returned
  | "deducted" // some or all withheld (damage/late)
  | "pending-refund"; // return received, refund processing

/**
 * SOW R01 done-when: "A rental is a two leg shipment, out and back, both
 * tracked." Each leg carries its own courier + AWB so the UI can render the
 * two independently, and the booking can move automatically when the inbound
 * return reaches the facility.
 */
export type ShipmentLegStatus =
  | "pending" // not yet handed to the courier
  | "in-transit" // picked up, moving
  | "out-for-delivery"
  | "delivered"
  | "failed";

export interface ShipmentLeg {
  courier: string; // e.g. "Shiprocket", "Delhivery"
  awb: string; // airway bill
  trackingUrl?: string;
  status: ShipmentLegStatus;
  pickedUpAt?: string;
  deliveredAt?: string;
}

export interface Rental {
  id: string;
  productId: string;
  productName: string;
  productImage: string;
  size: string;
  startDate: string; // ISO
  endDate: string; // ISO — due back by this date
  durationDays: 3 | 5 | 7;
  rentalFee: number;
  deposit: number;
  depositStatus: DepositStatus;
  depositDeductedAmount?: number;
  depositDeductedReason?: string;
  status: RentalStatus;
  bookedAt: string; // ISO
  extended?: boolean;
  extensionDays?: number;
  // R01 — two-leg shipment tracking.
  outboundShipment?: ShipmentLeg;
  returnShipment?: ShipmentLeg;
}

/**
 * Deterministic mock rentals keyed to today so "due date" / "returned" states
 * stay meaningful whenever the user opens the page.
 */
export function loadRentals(): Rental[] {
  const today = new Date();
  const d = (offsetDays: number) => {
    const x = new Date(today);
    x.setDate(x.getDate() + offsetDays);
    x.setHours(0, 0, 0, 0);
    return x.toISOString();
  };

  const trackingUrl = (awb: string) =>
    `https://shiprocket.co/tracking/${awb}`;

  return [
    {
      id: "rnt_001",
      productId: "amara-bridal-lehenga",
      productName: "Amara Bridal Lehenga",
      productImage: "/images/products/amara-bridal-lehenga-1.jpg",
      size: "M",
      startDate: d(5),
      endDate: d(12),
      durationDays: 7,
      rentalFee: 8900,
      deposit: 20000,
      depositStatus: "held",
      status: "upcoming",
      bookedAt: d(-2),
      outboundShipment: {
        courier: "Shiprocket",
        awb: "SR120994381",
        trackingUrl: trackingUrl("SR120994381"),
        status: "pending",
      },
    },
    {
      id: "rnt_002",
      productId: "midnight-zardozi-sherwani",
      productName: "Midnight Zardozi Sherwani",
      productImage: "/images/products/midnight-zardozi-sherwani-1.jpg",
      size: "L",
      startDate: d(-2),
      endDate: d(3),
      durationDays: 5,
      rentalFee: 6500,
      deposit: 15000,
      depositStatus: "held",
      status: "active",
      bookedAt: d(-10),
      outboundShipment: {
        courier: "Delhivery",
        awb: "DL778821046",
        trackingUrl: trackingUrl("DL778821046"),
        status: "delivered",
        pickedUpAt: d(-3),
        deliveredAt: d(-1),
      },
    },
    {
      id: "rnt_003",
      productId: "rosewood-bridal-lehenga",
      productName: "Rosewood Bridal Lehenga",
      productImage: "/images/products/rosewood-bridal-lehenga-1.jpg",
      size: "S",
      startDate: d(-8),
      endDate: d(-1),
      durationDays: 7,
      rentalFee: 12500,
      deposit: 25000,
      depositStatus: "held",
      status: "due-return",
      bookedAt: d(-14),
      extended: true,
      extensionDays: 2,
      outboundShipment: {
        courier: "Shiprocket",
        awb: "SR120994712",
        trackingUrl: trackingUrl("SR120994712"),
        status: "delivered",
        pickedUpAt: d(-10),
        deliveredAt: d(-8),
      },
      returnShipment: {
        courier: "Shiprocket",
        awb: "SR120994712-R",
        trackingUrl: trackingUrl("SR120994712-R"),
        status: "pending",
      },
    },
    {
      id: "rnt_004",
      productId: "ivory-chikankari-saree",
      productName: "Ivory Chikankari Saree",
      productImage: "/images/products/ivory-chikankari-saree-1.jpg",
      size: "Free",
      startDate: d(-20),
      endDate: d(-15),
      durationDays: 5,
      rentalFee: 3500,
      deposit: 8000,
      depositStatus: "refunded",
      status: "returned",
      bookedAt: d(-25),
      outboundShipment: {
        courier: "Delhivery",
        awb: "DL778820014",
        trackingUrl: trackingUrl("DL778820014"),
        status: "delivered",
        pickedUpAt: d(-22),
        deliveredAt: d(-20),
      },
      returnShipment: {
        courier: "Delhivery",
        awb: "DL778820014-R",
        trackingUrl: trackingUrl("DL778820014-R"),
        status: "delivered",
        pickedUpAt: d(-15),
        deliveredAt: d(-13),
      },
    },
    {
      id: "rnt_005",
      productId: "terracotta-co-ord",
      productName: "Terracotta Co-ord Set",
      productImage: "/images/products/terracotta-co-ord-1.jpg",
      size: "M",
      startDate: d(-35),
      endDate: d(-30),
      durationDays: 5,
      rentalFee: 4200,
      deposit: 10000,
      depositStatus: "deducted",
      depositDeductedAmount: 1200,
      depositDeductedReason: "Minor stain on cuff — dry-clean recovery",
      status: "returned",
      bookedAt: d(-40),
      outboundShipment: {
        courier: "Shiprocket",
        awb: "SR120994129",
        trackingUrl: trackingUrl("SR120994129"),
        status: "delivered",
        pickedUpAt: d(-37),
        deliveredAt: d(-35),
      },
      returnShipment: {
        courier: "Shiprocket",
        awb: "SR120994129-R",
        trackingUrl: trackingUrl("SR120994129-R"),
        status: "delivered",
        pickedUpAt: d(-30),
        deliveredAt: d(-28),
      },
    },
  ];
}
