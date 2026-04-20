// ==================== Patient ====================
export interface Patient {
  id: string;
  patientId: string;
  firstName: string;
  lastName: string;
  gender: 'Male' | 'Female' | 'Other';
  age: number;
  dateOfBirth: string;
  phone: string;
  email: string;
  address: string;
  region: string;
  registeredDate: string;
}

// ==================== Doctor ====================
export interface Doctor {
  id: string;
  doctorId: string;
  firstName: string;
  lastName: string;
  specialization: string;
  department: string;
  phone: string;
  email: string;
  availability: string;
  registeredDate: string;
}

// ==================== Appointment ====================
export interface Appointment {
  id: string;
  appointmentId: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  date: string;
  time: string;
  status: 'Scheduled' | 'Completed' | 'Cancelled' | 'No Show';
  notes: string;
  patient?: Patient;
  doctor?: Doctor;
}

// ==================== Pharmacy ====================
export interface PharmacyItem {
  id: string;
  itemId: string;
  name: string;
  description: string;
  category: string;
  price: number;
  stock: number;
  unit: string;
}

// ==================== Service ====================
export interface Service {
  id: string;
  serviceId: string;
  name: string;
  description: string;
  category: string;
  price: number;
}

// ==================== Bill ====================
export interface BillItem {
  id: string;
  serviceId?: string;
  pharmacyId?: string;
  serviceName?: string;
  name?: string; // Generic name for either service or drug
  quantity: number;
  price: number;
  total: number;
  service?: Service;
  pharmacy?: PharmacyItem;
}

export interface Bill {
  id: string;
  billId: string;
  patientId: string;
  patientName: string;
  items: BillItem[];
  subtotal: number;
  tax: number;
  total: number;
  status: 'Pending' | 'Paid' | 'Overdue' | 'Partially Paid';
  createdDate: string;
}

// ==================== Invoice ====================
export interface Invoice {
  id: string;
  invoiceId: string;
  billId: string;
  patientId?: string;
  patientName?: string;
  date: string;
  dueDate: string;
  amount: number;
  status: 'Paid' | 'Pending' | 'Overdue';
  patient?: Patient;
  bill?: { billId: string };
}

// ==================== Payment ====================
export interface Payment {
  id: string;
  paymentId: string;
  invoiceId: string;
  patientName: string;
  amount: number;
  method: 'Cash' | 'Mobile Money' | 'Bank Transfer' | 'Card' | 'Insurance';
  date: string;
  reference: string;
  status: 'Completed' | 'Pending' | 'Failed';
}

// ==================== Dashboard ====================
export interface DashboardStats {
  totalPatients: number;
  patientsTrend: number;
  revenue: number;
  revenueTrend: number;
  pendingInvoices: number;
  pendingTrend: number;
  collections: number;
  collectionsTrend: number;
}
