const axios = require('axios');

async function testMe() {
  try {
    const res = await axios.post('http://localhost:3000/api/auth/login', {
      username: 'admin',
      password: 'password123'
    });
    
    const cookies = res.headers['set-cookie'];
    const authHeaders = {
      Cookie: cookies ? cookies.join('; ') : ''
    };

    const meRes = await axios.get('http://localhost:3000/api/auth/me', {
      headers: authHeaders
    });
    
    console.log('Me Response:', JSON.stringify(meRes.data, null, 2));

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
    
    console.log('Pharmacy Response:', pharmacyRes.data);
  } catch (error) {
    console.error('Failed:', error.response ? error.response.status : error.message);
    if (error.response) {
      console.error('Error Data:', JSON.stringify(error.response.data, null, 2));
    }
  }
}

testMe();
