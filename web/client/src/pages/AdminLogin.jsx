import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function AdminLogin() {
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    axios.post('/admin/login', { password }).then(res => {
      if (res.data.success) navigate('/admin/dashboard');
    }).catch(console.error);
  };

  return (
    <div className="admin-login">
      <form onSubmit={handleLogin}>
        <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Admin Password" />
        <button type="submit">Login</button>
      </form>
    </div>
  );
}
