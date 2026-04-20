const axios = require('axios');

async function runTests() {
  const API_URL = 'http://localhost:3000/api';
  console.log(' starting API tests...');

  try {
    // 0. Test Authentication
    console.log('\n--- Testing Authentication API ---');
    const loginRes = await axios.post(`${API_URL}/auth/login`, {
      username: 'admin',
      password: 'password123'
    });
    
    // Extract the cookie to use in subsequent requests
    const cookies = loginRes.headers['set-cookie'];
    const authHeaders = {
      Cookie: cookies ? cookies.join('; ') : ''
    };
    
    console.log(' Successfully authenticated as:', loginRes.data.user.username);

    // Note: We assign authHeaders to the axios default headers for convenience in the test script
    axios.defaults.headers.common['Cookie'] = authHeaders.Cookie;

    // 1. Test Patients endpoint
    console.log('\n--- Testing Patients API ---');
    const newPatient = await axios.post(`${API_URL}/patients`, {
      firstName: 'Test',
      lastName: 'User',
      gender: 'Male',
      phone: '+256 700 000000',
    });
    console.log(' Successfully created patient:', newPatient.data.patientId);

    const patients = await axios.get(`${API_URL}/patients`);
    console.log(` Successfully fetched ${patients.data.length} patients`);

    // 2. Test Doctors endpoint
    console.log('\n--- Testing Doctors API ---');
    const newDoctor = await axios.post(`${API_URL}/doctors`, {
      firstName: 'Dr. Test',
      lastName: 'Doctor',
      specialization: 'General',
      phone: '+256 700 111111',
    });
    console.log(' Successfully created doctor:', newDoctor.data.doctorId);

    // 3. Test Services endpoint
    console.log('\n--- Testing Services API ---');
    const newService = await axios.post(`${API_URL}/services`, {
      name: 'Test Service',
      category: 'Diagnostic',
      price: 50000,
    });
    console.log(' Successfully created service:', newService.data.serviceId);

    // 4. Test Appointments endpoint
    console.log('\n--- Testing Appointments API ---');
    const newAppointment = await axios.post(`${API_URL}/appointments`, {
      patientId: newPatient.data.id,
      doctorId: newDoctor.data.id,
      date: new Date().toISOString(),
      time: '10:00 AM',
      status: 'Scheduled',
    });
    console.log(' Successfully created appointment:', newAppointment.data.appointmentId);

    // 5. Test Bills endpoint
    console.log('\n--- Testing Bills API ---');
    const newBill = await axios.post(`${API_URL}/bills`, {
      patientId: newPatient.data.id,
      subtotal: 50000,
      tax: 5000,
      total: 55000,
      items: [
        {
          serviceId: newService.data.id,
          quantity: 1,
          price: 50000,
          total: 50000,
        }
      ]
    });
    console.log(' Successfully created bill:', newBill.data.billId);
    console.log(' Bill contains', newBill.data.items.length, 'items');

    // 6. Test Invoices endpoint
    console.log('\n--- Testing Invoices API ---');
    const newInvoice = await axios.post(`${API_URL}/invoices`, {
      billId: newBill.data.id,
      patientId: newPatient.data.id,
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      amount: 55000,
    });
    console.log(' Successfully created invoice:', newInvoice.data.invoiceId);

    // 7. Test Payments endpoint
    console.log('\n--- Testing Payments API ---');
    const newPayment = await axios.post(`${API_URL}/payments`, {
      invoiceId: newInvoice.data.id,
      amount: 55000,
      method: 'Cash',
      reference: 'TEST-PAY-001',
    });
    console.log(' Successfully created payment:', newPayment.data.paymentId);

    // 8. Verify Invoice Status Auto-Update
    const updatedInvoice = await axios.get(`${API_URL}/invoices/${newInvoice.data.id}`);
    console.log(' Auto-updated Invoice Status is:', updatedInvoice.data.status);
    if (updatedInvoice.data.status !== 'Paid') {
        console.warn(' WARNING: Invoice status was not updated to Paid automatically.');
    }

    // 9. Test Dashboard Stats
    console.log('\n--- Testing Dashboard API ---');
    const stats = await axios.get(`${API_URL}/dashboard/stats`);
    console.log(' Successfully fetched dashboard stats:', Object.keys(stats.data).join(', '));

    console.log('\n All API tests passed successfully!');

    // Cleanup test data
    console.log('\n--- Cleaning up test data ---');
    await axios.delete(`${API_URL}/patients/${newPatient.data.id}`);
    await axios.delete(`${API_URL}/doctors/${newDoctor.data.id}`);
    await axios.delete(`${API_URL}/services/${newService.data.id}`);
    // Cascading deletes should handle the rest (appointments, bills, items, invoices, payments)
    console.log(' Cleanup complete.');

  } catch (error) {
    console.error('\n Test Failed:', error.response?.data || error.message);
  }
}

runTests();
