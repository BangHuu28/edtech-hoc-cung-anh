const API_BASE = import.meta.env.VITE_SERVER_URL || '';

export async function fetchLessons() {
  const response = await fetch(`${API_BASE}/api/lessons`);
  if (!response.ok) {
    throw new Error('Không tải được bài học');
  }
  return response.json();
}

export async function createCustomLesson(formData) {
  const response = await fetch(`${API_BASE}/api/lessons/custom`, {
    method: 'POST',
    body: formData,
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || 'Không lưu được bài học');
  }
  return response.json();
}

export async function deleteCustomLesson(id) {
  const response = await fetch(`${API_BASE}/api/lessons/custom/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    throw new Error('Không xóa được bài học');
  }
  return response.json();
}
