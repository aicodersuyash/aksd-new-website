// School fees, in rupees. The Fees page reads everything from here.
// Tuition is the 2023-24 prospectus amount plus 100 in every class; the other charges are
// unchanged from that prospectus. Update these only from figures the school has approved.
export type Charge = { item: string; when: string; amount: number };

/** Monthly tuition by class. */
export const tuition: { name: string; amount: number }[] = [
  { name: "Nursery", amount: 600 },
  { name: "LKG", amount: 650 },
  { name: "UKG", amount: 700 },
  { name: "Class 1", amount: 750 },
  { name: "Class 2", amount: 800 },
  { name: "Class 3", amount: 850 },
  { name: "Class 4", amount: 900 },
  { name: "Class 5", amount: 950 },
  { name: "Class 6", amount: 1000 },
  { name: "Class 7", amount: 1050 },
  { name: "Class 8", amount: 1100 },
  { name: "Class 9", amount: 1200 },
  { name: "Class 10", amount: 1300 },
];

export const schoolCharges: Charge[] = [
  { item: "Admission fee", when: "One time", amount: 5000 },
  { item: "Security money", when: "One time", amount: 5000 },
  { item: "Miscellaneous", when: "Every year", amount: 1000 },
  { item: "Development", when: "Every year", amount: 1000 },
];

export const hostelCharges: Charge[] = [
  { item: "Hostel admission", when: "One time", amount: 10000 },
  { item: "Security money", when: "One time, refundable", amount: 10000 },
  { item: "Miscellaneous", when: "Every year", amount: 2000 },
  { item: "Development", when: "Every year", amount: 2000 },
  { item: "Hostel charge", when: "Every year", amount: 95000 },
];

/** 95000 becomes "₹95,000", with Indian digit grouping. */
export const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;
export const total = (charges: Charge[]) => charges.reduce((sum, c) => sum + c.amount, 0);
