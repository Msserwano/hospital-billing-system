const axios = require('axios');

async function testBilling() {
  try {
    // 1. Login
    const loginRes = await axios.post('http://localhost:3000/api/auth/login', {
      username: 'admin',
      password: 'password123'
    });
    const cookies = loginRes.headers['set-cookie'];
    const headers = { Cookie: cookies ? cookies.join('; ') : '' };

    // 2. Get a patient
    const pRes = await axios.get('http://localhost:3000/api/patients', { headers });
    const patient = pRes.data[0];
    if (!patient) throw new Error('No patient found');

    // 3. Generate Bill
    const billPayload = {
      patientId: patient.id,
      subtotal: 10000,
      tax: 1800,
      total: 11800,
      items: [
        {
          price: 10000,
          quantity: 1,
          total: 10000,
          serviceId: 6 // Consultation Fee
        }
      ]
    };

    console.log('Generating bill...');
    const billRes = await axios.post('http://localhost:3000/api/bills', billPayload, { headers });
    console.log('Bill Generated:', billRes.data.billId);

    // 4. Verify Invoice exists
    const invRes = await axios.get('http://localhost:3000/api/invoices', { headers });
    const invoice = invRes.data.find(i => i.billId === billRes.data.id);
    console.log('Invoice Found:', invoice ? invoice.invoiceId : 'NO');
    if (invoice) {
        console.log('Invoice Patient Name Flat:', invoice.patientName);
    }

    // 5. Test Payment
    const payPayload = {
        invoiceId: invoice.id,
        amount: invoice.amount,
        method: 'Cash',
        reference: 'REF123'
    };
    console.log('Recording payment...');
    const payRes = await axios.post('http://localhost:3000/api/payments', payPayload, { headers });
    console.log('Payment Recorded:', payRes.data.paymentId);
    console.log('Payment Patient Name Flat:', payRes.data.patientName);

  } catch (error) {
    if (error.response) {
      console.error('Test Failed:', error.response.status);
      console.error('Full Error Data:', JSON.stringify(error.response.data, null, 2));
    } else {
      console.error('Test Failed:', error.message);
    }
  }
}

testBilling();
