const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export function getErrorMessage(err) {
  if (typeof err === 'string') return err;
  return err?.response?.data?.message || err?.message || 'An unexpected error occurred';
}

export async function getEvents(params = {}) {
  const query = new URLSearchParams();
  if (params.search) query.set('search', params.search);
  if (params.status) query.set('status', params.status);
  if (params.category) query.set('category', params.category);

  const qs = query.toString() ? `?${query.toString()}` : '';
  const res = await fetch(`${API_BASE}/events${qs}`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Failed to fetch events');
  }
  const json = await res.json();
  const list = Array.isArray(json) ? json : (json.events || json.data || []);
  const events = list.map(e => ({
    ...e,
    venue: e.venue || e.location || 'Campus Venue',
    capacity: e.capacity || 50,
    registrationCount: e.registrationCount ?? e.totalRegistrations ?? 0
  }));
  return { data: events };
}

export async function getStats() {
  try {
    const res = await fetch(`${API_BASE}/dashboard/stats`);
    if (res.ok) {
      const json = await res.json();
      return { data: json.data || json };
    }
  } catch {
    // fallback if dedicated stats endpoint doesn't exist
  }

  const [eventsRes, studentsRes, regRes] = await Promise.allSettled([
    getEvents(),
    getStudents(),
    getRegistrations()
  ]);

  const events = eventsRes.status === 'fulfilled' ? eventsRes.value.data : [];
  const students = studentsRes.status === 'fulfilled' ? studentsRes.value.data : [];
  const registrations = regRes.status === 'fulfilled' ? regRes.value.data : [];

  const upcomingEvents = events.filter(e => e.status === 'Scheduled' || e.status === 'Upcoming').length;

  return {
    data: {
      totalEvents: events.length,
      totalStudents: students.length,
      totalRegistrations: registrations.length,
      upcomingEvents
    }
  };
}

export async function createEvent(payload) {
  const body = {
    ...payload,
    venue: payload.venue || payload.location || 'Campus Venue',
    capacity: Number(payload.capacity) || 50
  };

  const res = await fetch(`${API_BASE}/events`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Failed to create event');
  }

  const json = await res.json();
  return { data: json.event || json.data || json };
}

export async function updateEvent(id, payload) {
  const body = {
    ...payload,
    venue: payload.venue || payload.location,
    capacity: payload.capacity ? Number(payload.capacity) : undefined
  };

  const res = await fetch(`${API_BASE}/events/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Failed to update event');
  }

  const json = await res.json();
  return { data: json.event || json.data || json };
}

export async function deleteEvent(id) {
  const res = await fetch(`${API_BASE}/events/${id}`, {
    method: 'DELETE'
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Failed to delete event');
  }

  const json = await res.json();
  return { data: json };
}

export async function getStudents() {
  const res = await fetch(`${API_BASE}/students`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Failed to fetch students');
  }

  const json = await res.json();
  const list = Array.isArray(json) ? json : (json.students || json.data || []);
  const students = list.map(s => ({
    ...s,
    usn: s.usn || (s.email ? s.email.split('@')[0].toUpperCase() : 'MCA'),
    department: s.department || 'MCA'
  }));

  return { data: students };
}

export async function createStudent(payload) {
  const res = await fetch(`${API_BASE}/students`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Failed to create student');
  }

  const json = await res.json();
  return { data: json.student || json.data || json };
}

export async function getRegistrations() {
  const res = await fetch(`${API_BASE}/registrations`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Failed to fetch registrations');
  }

  const json = await res.json();
  const list = Array.isArray(json) ? json : (json.registrations || json.data || []);
  const registrations = list.map(r => ({
    ...r,
    registrationDate: r.registrationDate || r.createdAt || new Date().toISOString()
  }));

  return { data: registrations };
}

export async function createRegistration(payload) {
  const body = {
    studentId: payload.studentId || payload.student,
    eventId: payload.eventId || payload.event,
    student: payload.studentId || payload.student,
    event: payload.eventId || payload.event
  };

  const res = await fetch(`${API_BASE}/registrations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Failed to register student');
  }

  const json = await res.json();
  return { data: json.registration || json.data || json };
}

export async function deleteRegistration(id) {
  const res = await fetch(`${API_BASE}/registrations/${id}`, {
    method: 'DELETE'
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Failed to cancel registration');
  }

  const json = await res.json();
  return { data: json };
}

