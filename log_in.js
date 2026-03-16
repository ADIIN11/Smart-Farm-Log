document.getElementById('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();

  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;

  try {
    const res = await fetch('/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    const result = await res.json();

    if (result.success) {
      // ✅ Store email in localStorage
      localStorage.setItem('email', result.email);
      // ✅ Redirect to calendar page
      window.location.href = '/calendar.html';
    } else {
      alert(result.message || 'Login failed.');
    }
  } catch (err) {
    console.error('Login error:', err);
    alert('Server error during login.');
  }
});
