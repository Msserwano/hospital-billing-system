const axios = require('axios');

async function testAddPharmacy() {
  try {
    const res = await axios.post('http://localhost:3000/api/auth/login', {
      username: 'admin',
      password: 'password123'
    });
    
    const cookies = res.headers['set-cookie'];
    const authHeaders = {
      Cookie: cookies ? cookies.join('; ') : ''
    };

    const newItem = {
      name: 'Test Medicine',
      category: 'Analgesics',
      price: 5000,
      stock: 100,
      unit: 'Tablets'
    };

    const pharmacyRes = await axios.post('http://localhost:3000/api/pharmacy', newItem, {
      headers: authHeaders
    });
    
    console.log('Success:', pharmacyRes.data);
  } catch (error) {
    console.error('Failed:', error.response ? error.response.status : error.message);
    if (error.response) {
      console.error('Error Data:', JSON.stringify(error.response.data, null, 2));
    }
  }
}

testAddPharmacy();
