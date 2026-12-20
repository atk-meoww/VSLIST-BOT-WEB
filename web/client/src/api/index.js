import axios from 'axios';

const api = axios.create({
  baseURL: '',
  timeout: 10000,
});

export async function fetchPlayers() {
  const { data } = await api.get('/api/players');
  return data;
}

export async function fetchPlayer(username) {
  const { data } = await api.get(`/api/player/${encodeURIComponent(username)}`);
  return data;
}

export async function searchPlayers(query) {
  const { data } = await api.get('/api/search', { params: { q: query } });
  return data;
}

export async function adminLogin(password) {
  const { data } = await api.post('/admin/login', { password }, {
    headers: { 'Content-Type': 'application/json' }
  });
  return data;
}

export async function adminCommand(command) {
  const { data } = await api.post('/admin/api/command', { command });
  return data;
}

export async function adminLogout() {
  const { data } = await api.get('/admin/logout');
  return data;
}

export default api;
