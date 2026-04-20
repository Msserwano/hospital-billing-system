const axios = require('axios');

const BASE_URL = 'http://localhost:3000/api';

async function runTests() {
  console.log('--- Starting Role-Based Access Control (RBAC) Tests ---');

  try {
    // 1. LOGIN as ADMIN
    console.log('\nTesting Login as ADMIN...');
    const loginRes = await axios.post(`${BASE_URL}/auth/login`, {
      username: 'admin',
      password: 'password123'
    });
    
    const token = loginRes.data.token;
    console.log('✓ Login Successful. Token received.');

    const config = {
      headers: { Cookie: `auth_token=${token}` }
    };

    // 2. Test Secured Pharmacy API (ADMIN should have access)
    console.log('\nTesting Pharmacy Access (ADMIN)...');
    const pharmacyRes = await axios.get(`${BASE_URL}/pharmacy`, config);
    console.log(`✓ Pharmacy Access Successful. Items found: ${pharmacyRes.data.length}`);

    // 3. Test Secured Reports API (ADMIN should have access)
    console.log('\nTesting Reports Access (ADMIN)...');
    const reportsRes = await axios.get(`${BASE_URL}/reports?period=monthly`, config);
    console.log('✓ Reports Access Successful.');

    // 4. Test Notification Creation (Triggered by Bill)
    console.log('\nTesting Notification Trigger (Generating Bill)...');
    const patients = await axios.get(`${BASE_URL}/patients`, config);
    const services = await axios.get(`${BASE_URL}/services`, config);
    
    if (patients.data.length > 0 && services.data.length > 0) {
      await axios.post(`${BASE_URL}/bills`, {
        patientId: patients.data[0].id,
        subtotal: 50000,
        tax: 9000,
        total: 59000,
        items: [{
          serviceId: services.data[0].id,
          quantity: 1,
          price: 50000,
          total: 50000
        }]
      }, config);
      console.log('✓ Bill Generated.');

      const notifications = await axios.get(`${BASE_URL}/notifications`, config);
      const lastNote = notifications.data[0];
      console.log(`✓ Notification Created: "${lastNote.message}"`);
    }

    console.log('\n--- RBAC & Advanced Features Verification Complete ---');
  } catch (error) {
    console.error('\n✖ Test Failed:', error.response?.data || error.message);
  }
}

runTests();
