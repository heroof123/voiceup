import axios from 'axios';

async function test() {
  try {
    const res = await axios.post('http://localhost:3001/api/auth/register', {
      username: 'testuser',
      email: 'test@example.com',
      password: 'password123'
    });
    console.log('Register Success:', res.data);
  } catch (err: any) {
    console.error('Register Error:', err.response?.data || err.message);
  }
}

test();
