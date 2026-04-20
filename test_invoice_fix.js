const axios = require('axios');

async function testInvoiceAutoGeneration() {
  const API_URL = 'http://localhost:3000/api';
  console.log('Testing Invoice Auto-Generation...');

  try {
    // 0. Login to get cookie
    const loginRes = await axios.post(`${API_URL}/auth/login`, {
      username: 'admin',
      password: 'password123'
    });
    const cookies = loginRes.headers['set-cookie'];
    const authHeaders = { Cookie: cookies ? cookies.join('; ') : '' };

    // 1. Fetch a patient and service for the test
    const patients = await axios.get(`${API_URL}/patients`, { headers: authHeaders });
    const services = await axios.get(`${API_URL}/services`, { headers: authHeaders });

    if (patients.data.length === 0 || services.data.length === 0) {
      console.error('No patients or services found in DB. Run seed first.');
      return;
    }

    const patient = patients.data[0];
    const service = services.data[0];

    // 2. Create a Bill
    console.log(`Creating bill for patient: ${patient.firstName} ${patient.lastName}...`);
    const billRes = await axios.post(`${API_URL}/bills`, {
      patientId: patient.id,
      subtotal: service.price,
      tax: service.price * 0.18,
      total: service.price * 1.18,
      items: [
        {
          serviceId: service.id,
          quantity: 1,
          price: service.price,
          total: service.price
        }
      ]
    }, { headers: authHeaders });

    console.log('Bill created with ID:', billRes.data.billId);

    // 3. Check if an Invoice was automatically created
    console.log('Checking for auto-generated invoice...');
    const invoicesRes = await axios.get(`${API_URL}/invoices`, { headers: authHeaders });
    const linkedInvoice = invoicesRes.data.find(inv => inv.billId === billRes.data.id);

    if (linkedInvoice) {
      console.log('SUCCESS: Invoice found!', linkedInvoice.invoiceId);
    } else {
      console.error('FAILURE: No linked invoice found for the new bill.');
    }

  } catch (error) {
    console.error('Test failed:', error.response?.data || error.message);
  }
}

testInvoiceAutoGeneration();
