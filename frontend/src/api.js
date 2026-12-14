export async function api(path, method = 'GET', body) {
  const token = localStorage.getItem('token');
  const res = await fetch(`/api${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({ message: 'Cannot reach the server' }));
  if (res.status === 401 && token) { localStorage.clear(); location.assign('/login'); }
  if (!res.ok) throw new Error(data.message);
  return data;
}
