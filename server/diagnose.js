async function testSignup() {
  try {
    const res = await fetch('http://localhost:5000/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Diagnostic User',
        email: 'diagnostics@example.com',
        password: 'Password123!',
      }),
    });
    const data = await res.json().catch(() => null);
    console.log('STATUS:', res.status, 'DATA:', data);
  } catch (error) {
    console.log('NETWORK ERROR:', error.message);
  }
}

testSignup();
