-- MediCare Hospital Billing System
-- Seed Data for Development

-- ==================== Patients ====================
INSERT INTO patients (patient_id, first_name, last_name, gender, date_of_birth, age, phone, email, address, region, registered_date) VALUES
('P-001', 'John', 'Mukasa', 'Male', '1981-03-15', 45, '+256 700 123456', 'john.mukasa@email.com', 'Kampala, Central Division', 'Central', '2025-12-15'),
('P-002', 'Sarah', 'Nakato', 'Female', '1994-07-22', 32, '+256 701 234567', 'sarah.nakato@email.com', 'Entebbe, Wakiso', 'Central', '2026-01-10'),
('P-003', 'David', 'Okello', 'Male', '1968-01-05', 58, '+256 702 345678', 'david.okello@email.com', 'Jinja, Eastern Region', 'Eastern', '2026-02-05'),
('P-004', 'Grace', 'Auma', 'Female', '1998-05-18', 28, '+256 703 456789', 'grace.auma@email.com', 'Gulu, Northern Region', 'Northern', '2026-02-20'),
('P-005', 'Peter', 'Ssempa', 'Male', '1975-11-30', 51, '+256 704 567890', 'peter.ssempa@email.com', 'Mbarara, Western Region', 'Western', '2026-03-01'),
('P-006', 'Agnes', 'Nalwanga', 'Female', '1987-09-12', 39, '+256 705 678901', 'agnes.nalwanga@email.com', 'Mukono, Central Region', 'Central', '2026-03-05');

-- ==================== Doctors ====================
INSERT INTO doctors (doctor_id, first_name, last_name, specialization, department, phone, email, availability, registered_date) VALUES
('D-001', 'Dr. James', 'Kiggundu', 'General Medicine', 'General', '+256 770 111222', 'james.kiggundu@medicare.com', 'Mon-Fri', '2024-06-15'),
('D-002', 'Dr. Faith', 'Namugere', 'Pediatrics', 'Pediatrics', '+256 771 222333', 'faith.namugere@medicare.com', 'Mon-Sat', '2024-08-20'),
('D-003', 'Dr. Robert', 'Ochen', 'Surgery', 'Surgery', '+256 772 333444', 'robert.ochen@medicare.com', 'Mon-Fri', '2024-10-01'),
('D-004', 'Dr. Mary', 'Birungi', 'Obstetrics & Gynecology', 'OB/GYN', '+256 773 444555', 'mary.birungi@medicare.com', 'Mon-Fri', '2025-01-10');

-- ==================== Services ====================
INSERT INTO services (service_id, name, description, category, price) VALUES
('S-001', 'General Consultation', 'Initial patient examination and diagnosis', 'Consultation', 50000),
('S-002', 'Blood Test - Complete Blood Count', 'Full blood analysis including WBC, RBC, platelets', 'Laboratory', 25000),
('S-003', 'X-Ray', 'Radiographic imaging of specified body part', 'Radiology', 80000),
('S-004', 'Ultrasound Scan', 'Diagnostic ultrasound imaging', 'Radiology', 120000),
('S-005', 'Specialist Consultation', 'Consultation with a specialist doctor', 'Consultation', 100000),
('S-006', 'Malaria Test (RDT)', 'Rapid diagnostic test for malaria', 'Laboratory', 15000),
('S-007', 'Urinalysis', 'Complete urine analysis', 'Laboratory', 20000),
('S-008', 'ECG', 'Electrocardiogram heart test', 'Cardiology', 75000);

-- ==================== Appointments ====================
INSERT INTO appointments (appointment_id, patient_id, doctor_id, date, time, status, notes) VALUES
('APT-001', 1, 1, '2026-03-08', '09:00 AM', 'Scheduled', 'Follow-up checkup'),
('APT-002', 2, 2, '2026-03-08', '10:30 AM', 'Scheduled', 'Initial consultation'),
('APT-003', 3, 3, '2026-03-07', '02:00 PM', 'Completed', 'Pre-surgery evaluation'),
('APT-004', 4, 4, '2026-03-09', '11:00 AM', 'Scheduled', 'Prenatal checkup'),
('APT-005', 5, 1, '2026-03-06', '03:30 PM', 'Cancelled', 'Regular checkup');

-- ==================== Bills ====================
INSERT INTO bills (bill_id, patient_id, subtotal, tax, total, status, created_date) VALUES
('BIL-001', 1, 155000, 27900, 182900, 'Paid', '2026-03-08'),
('BIL-002', 2, 220000, 39600, 259600, 'Pending', '2026-03-07'),
('BIL-003', 3, 125000, 22500, 147500, 'Overdue', '2026-02-28');

-- ==================== Bill Items ====================
INSERT INTO bill_items (bill_id, service_id, quantity, price, total) VALUES
(1, 1, 1, 50000, 50000),
(1, 2, 1, 25000, 25000),
(1, 3, 1, 80000, 80000),
(2, 5, 1, 100000, 100000),
(2, 4, 1, 120000, 120000),
(3, 1, 1, 50000, 50000),
(3, 8, 1, 75000, 75000);

-- ==================== Invoices ====================
INSERT INTO invoices (invoice_id, bill_id, patient_id, date, due_date, amount, status) VALUES
('INV-001', 1, 1, '2026-03-08', '2026-03-15', 182900, 'Paid'),
('INV-002', 2, 2, '2026-03-07', '2026-03-14', 259600, 'Pending'),
('INV-003', 3, 3, '2026-02-28', '2026-03-07', 147500, 'Overdue');

-- ==================== Payments ====================
INSERT INTO payments (payment_id, invoice_id, amount, method, date, reference, status) VALUES
('PAY-001', 1, 182900, 'Mobile Money', '2026-03-08', 'MM-78234561', 'Completed'),
('PAY-002', 1, 70000, 'Cash', '2026-03-02', 'CSH-00234', 'Completed');
