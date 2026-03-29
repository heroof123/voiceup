import axios from 'axios';

async function test() {
  try {
    const res = await axios.post('http://localhost:3001/api/auth/login', {
      email: 'test@example.com',
      password: 'password123'
    });
    console.log('Login Success:', res.data);
  } catch (err: any) {
    console.error('Login Error:', err.response?.data || err.message);
  }
}

test();
