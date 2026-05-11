import React, { useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "bathroom_register_app_v2";

function makeId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

const initialData = {
  users: [
    {
      id: "admin-1",
      name: "Administrador",
      username: "admin",
      password: "admin123",
      role: "admin",
      active: true,
    },
  ],
  students: [
    { id: "student-example-1", name: "Alumno de ejemplo", classGroup: "3º ESO A", active: true },
  ],
  records: [],
};

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialData;
    const parsed = JSON.parse(raw);
    return {
      users: Array.isArray(parsed.users) ? parsed.users : initialData.users,
      students: Array.isArray(parsed.students) ? parsed.students : initialData.students,
      records: Array.isArray(parsed.records) ? parsed.records : initialData.records,
    };
  } catch {
    return initialData;
  }
}

function saveData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Si el navegador bloquea localStorage, la app sigue funcionando durante la sesión.
  }
}

function formatDateTime(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("es-ES", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function minutesBetween(start, end) {
  if (!start || !end) return "—";
  const startDate = new Date(start);
  const endDate = new Date(end);
  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) return "—";
  const mins = Math.max(0, Math.round((endDate - startDate) / 60000));
  return `${mins} min`;
}

function escapeCSVCell(cell) {
  return `"${String(cell ?? "").replaceAll('"', '""')}"`;
}

function buildCSV(records) {
  const headers = ["Alumno", "Clase", "Registrado por", "Salida", "Entrada", "Duración", "Estado", "Observaciones"];
  const rows = records.map((r) => [
    r.studentName,
    r.classGroup,
    r.createdByName,
    formatDateTime(r.outAt),
    formatDateTime(r.inAt),
    minutesBetween(r.outAt, r.inAt),
    r.inAt ? "Finalizado" : "Fuera",
    r.notes || "",
  ]);

  return [headers, ...rows].map((row) => row.map(escapeCSVCell).join(";")).join("\n");
}

function downloadCSV(records) {
  const csv = buildCSV(records);
  const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `registro-bano-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function runSelfTests() {
  const csv = buildCSV([
    {
      studentName: 'Ana "A"',
      classGroup: "3º ESO A",
      createdByName: "Profesor",
      outAt: "2026-05-11T10:00:00.000Z",
      inAt: "2026-05-11T10:05:00.000Z",
      notes: "Necesita permiso",
    },
  ]);

  console.assert(csv.includes('"Ana ""A"""'), "CSV debe escapar comillas dobles correctamente.");
  console.assert(minutesBetween("2026-05-11T10:00:00.000Z", "2026-05-11T10:05:00.000Z") === "5 min", "La duración debe calcularse en minutos.");
  console.assert(formatDateTime(null) === "—", "Las fechas vacías deben mostrarse como guion.");
}

if (typeof window !== "undefined" && !window.__bathroomRegisterTestsDone) {
  window.__bathroomRegisterTestsDone = true;
  runSelfTests();
}

function Icon({ name, size = 18, className = "" }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className,
    "aria-hidden": true,
  };

  const paths = {
    download: (
      <>
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <path d="M7 10l5 5 5-5" />
        <path d="M12 15V3" />
      </>
    ),
    logout: (
      <>
        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
        <path d="M16 17l5-5-5-5" />
        <path d="M21 12H9" />
      </>
    ),
    plus: (
      <>
        <path d="M12 5v14" />
        <path d="M5 12h14" />
      </>
    ),
    trash: (
      <>
        <path d="M3 6h18" />
        <path d="M8 6V4h8v2" />
        <path d="M19 6l-1 14H6L5 6" />
        <path d="M10 11v6" />
        <path d="M14 11v6" />
      </>
    ),
    userPlus: (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M19 8v6" />
        <path d="M16 11h6" />
      </>
    ),
    check: (
      <>
        <path d="M20 6L9 17l-5-5" />
      </>
    ),
    door: (
      <>
        <path d="M4 21h16" />
        <path d="M6 21V3h12v18" />
        <path d="M14 12h.01" />
      </>
    ),
    search: (
      <>
        <circle cx="11" cy="11" r="8" />
        <path d="M21 21l-4.3-4.3" />
      </>
    ),
    shield: (
      <>
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
        <path d="M9 12l2 2 4-4" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="10" />
        <path d="M12 6v6l4 2" />
      </>
    ),
  };

  return <svg {...common}>{paths[name] || paths.check}</svg>;
}

export default function BathroomRegisterApp() {
  const [data, setData] = useState(loadData);
  const [currentUser, setCurrentUser] = useState(null);
  const [loginForm, setLoginForm] = useState({ username: "", password: "" });
  const [loginError, setLoginError] = useState("");
  const [studentForm, setStudentForm] = useState({ name: "", classGroup: "" });
  const [userForm, setUserForm] = useState({ name: "", username: "", password: "", role: "teacher" });
  const [recordForm, setRecordForm] = useState({ studentId: "", notes: "" });
  const [query, setQuery] = useState("");

  useEffect(() => saveData(data), [data]);

  const activeStudents = data.students.filter((s) => s.active);
  const activeRecords = data.records.filter((r) => !r.inAt);

  const filteredRecords = useMemo(() => {
    const q = query.trim().toLowerCase();
    const sorted = [...data.records].sort((a, b) => new Date(b.outAt) - new Date(a.outAt));
    if (!q) return sorted;
    return sorted.filter((r) => [r.studentName, r.classGroup, r.createdByName, r.notes].join(" ").toLowerCase().includes(q));
  }, [data.records, query]);

  function updateData(updater) {
    setData((prev) => (typeof updater === "function" ? updater(prev) : updater));
  }

  function handleLogin(e) {
    e.preventDefault();
    const user = data.users.find(
      (u) =>
        u.username.trim().toLowerCase() === loginForm.username.trim().toLowerCase() &&
        u.password === loginForm.password &&
        u.active
    );

    if (!user) {
      setLoginError("Usuario o contraseña incorrectos.");
      return;
    }

    setCurrentUser(user);
    setLoginError("");
    setLoginForm({ username: "", password: "" });
  }

  function addStudent(e) {
    e.preventDefault();
    if (!studentForm.name.trim() || !studentForm.classGroup.trim()) return;

    updateData((prev) => ({
      ...prev,
      students: [
        ...prev.students,
        {
          id: makeId(),
          name: studentForm.name.trim(),
          classGroup: studentForm.classGroup.trim(),
          active: true,
        },
      ],
    }));
    setStudentForm({ name: "", classGroup: "" });
  }

  function addUser(e) {
    e.preventDefault();
    if (!userForm.name.trim() || !userForm.username.trim() || !userForm.password.trim()) return;

    const exists = data.users.some((u) => u.username.toLowerCase() === userForm.username.trim().toLowerCase());
    if (exists) {
      alert("Ese nombre de usuario ya existe.");
      return;
    }

    updateData((prev) => ({
      ...prev,
      users: [
        ...prev.users,
        {
          id: makeId(),
          name: userForm.name.trim(),
          username: userForm.username.trim(),
          password: userForm.password,
          role: userForm.role,
          active: true,
        },
      ],
    }));
    setUserForm({ name: "", username: "", password: "", role: "teacher" });
  }

  function startBathroomRecord(e) {
    e.preventDefault();
    const student = data.students.find((s) => s.id === recordForm.studentId);
    if (!student) return;

    const alreadyOut = data.records.some((r) => r.studentId === student.id && !r.inAt);
    if (alreadyOut) {
      alert("Este alumno ya aparece como fuera del aula.");
      return;
    }

    updateData((prev) => ({
      ...prev,
      records: [
        {
          id: makeId(),
          studentId: student.id,
          studentName: student.name,
          classGroup: student.classGroup,
          createdById: currentUser.id,
          createdByName: currentUser.name,
          outAt: new Date().toISOString(),
          inAt: null,
          notes: recordForm.notes.trim(),
        },
        ...prev.records,
      ],
    }));
    setRecordForm({ studentId: "", notes: "" });
  }

  function finishBathroomRecord(recordId) {
    updateData((prev) => ({
      ...prev,
      records: prev.records.map((r) => (r.id === recordId ? { ...r, inAt: new Date().toISOString() } : r)),
    }));
  }

  function deleteRecord(recordId) {
    if (!confirm("¿Seguro que quieres borrar este registro?")) return;
    updateData((prev) => ({ ...prev, records: prev.records.filter((r) => r.id !== recordId) }));
  }

  function deleteStudent(studentId) {
    if (!confirm("¿Seguro que quieres desactivar este alumno?")) return;
    updateData((prev) => ({
      ...prev,
      students: prev.students.map((s) => (s.id === studentId ? { ...s, active: false } : s)),
    }));
  }

  function deleteUser(userId) {
    if (userId === currentUser.id) {
      alert("No puedes desactivar tu propio usuario mientras estás dentro.");
      return;
    }
    if (!confirm("¿Seguro que quieres desactivar este usuario?")) return;
    updateData((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === userId ? { ...u, active: false } : u)),
    }));
  }

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center">
              <Icon name="shield" size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Registro de baño</h1>
              <p className="text-sm text-slate-500">Acceso para profesores y administración</p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-slate-700">Usuario</label>
              <input
                className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-slate-900"
                value={loginForm.username}
                onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
                placeholder="admin"
                autoComplete="username"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Contraseña</label>
              <input
                type="password"
                className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-slate-900"
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                placeholder="admin123"
                autoComplete="current-password"
              />
            </div>
            {loginError && <p className="text-sm text-red-600">{loginError}</p>}
            <button className="w-full bg-slate-900 text-white rounded-xl py-3 font-semibold hover:bg-slate-800 transition">Entrar</button>
          </form>

          <div className="mt-5 rounded-xl bg-amber-50 border border-amber-200 p-3 text-sm text-amber-900">
            Usuario inicial: <b>admin</b> · Contraseña: <b>admin123</b>. Cámbialo en producción.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Registro de salidas al baño</h1>
            <p className="text-sm text-slate-500">
              Sesión iniciada como {currentUser.name} · {currentUser.role === "admin" ? "Administrador" : "Profesor"}
            </p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => downloadCSV(filteredRecords)} className="inline-flex items-center gap-2 rounded-xl bg-white border border-slate-300 px-4 py-2 hover:bg-slate-50">
              <Icon name="download" /> Exportar
            </button>
            <button onClick={() => setCurrentUser(null)} className="inline-flex items-center gap-2 rounded-xl bg-slate-900 text-white px-4 py-2 hover:bg-slate-800">
              <Icon name="logout" /> Salir
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4 space-y-6">
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <StatCard icon={<Icon name="door" />} title="Alumnos fuera ahora" value={activeRecords.length} />
          <StatCard icon={<Icon name="check" />} title="Registros totales" value={data.records.length} />
          <StatCard icon={<Icon name="clock" />} title="Alumnos activos" value={activeStudents.length} />
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
            <h2 className="text-lg font-bold mb-4">Nueva salida</h2>
            <form onSubmit={startBathroomRecord} className="space-y-3">
              <select
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-slate-900"
                value={recordForm.studentId}
                onChange={(e) => setRecordForm({ ...recordForm, studentId: e.target.value })}
              >
                <option value="">Selecciona un alumno</option>
                {activeStudents.map((s) => (
                  <option key={s.id} value={s.id}>{s.name} · {s.classGroup}</option>
                ))}
              </select>
              <input
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-slate-900"
                placeholder="Observaciones opcionales"
                value={recordForm.notes}
                onChange={(e) => setRecordForm({ ...recordForm, notes: e.target.value })}
              />
              <button className="w-full inline-flex items-center justify-center gap-2 bg-slate-900 text-white rounded-xl py-3 font-semibold hover:bg-slate-800">
                <Icon name="plus" /> Registrar salida
              </button>
            </form>
          </div>

          <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4">
              <h2 className="text-lg font-bold">Alumnos fuera del aula</h2>
              <div className="relative">
                <Icon name="search" className="absolute left-3 top-2.5 text-slate-400" />
                <input
                  className="pl-10 pr-4 py-2 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-slate-900"
                  placeholder="Buscar registros"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-slate-500">
                    <th className="py-3">Alumno</th>
                    <th>Clase</th>
                    <th>Salida</th>
                    <th>Profesor</th>
                    <th>Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {activeRecords.length === 0 && (
                    <tr><td colSpan="5" className="py-8 text-center text-slate-500">No hay alumnos fuera ahora mismo.</td></tr>
                  )}
                  {activeRecords.map((r) => (
                    <tr key={r.id} className="border-b last:border-0">
                      <td className="py-3 font-medium">{r.studentName}</td>
                      <td>{r.classGroup}</td>
                      <td>{formatDateTime(r.outAt)}</td>
                      <td>{r.createdByName}</td>
                      <td>
                        <button onClick={() => finishBathroomRecord(r.id)} className="rounded-lg bg-emerald-600 text-white px-3 py-2 hover:bg-emerald-700">Marcar entrada</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
            <h2 className="text-lg font-bold mb-4">Alumnos</h2>
            <form onSubmit={addStudent} className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
              <input className="rounded-xl border border-slate-300 px-4 py-3" placeholder="Nombre" value={studentForm.name} onChange={(e) => setStudentForm({ ...studentForm, name: e.target.value })} />
              <input className="rounded-xl border border-slate-300 px-4 py-3" placeholder="Clase" value={studentForm.classGroup} onChange={(e) => setStudentForm({ ...studentForm, classGroup: e.target.value })} />
              <button className="rounded-xl bg-slate-900 text-white font-semibold hover:bg-slate-800">Añadir</button>
            </form>
            <div className="space-y-2 max-h-80 overflow-auto">
              {activeStudents.map((s) => (
                <div key={s.id} className="flex items-center justify-between rounded-xl border border-slate-200 p-3">
                  <div><b>{s.name}</b><p className="text-sm text-slate-500">{s.classGroup}</p></div>
                  {currentUser.role === "admin" && <button onClick={() => deleteStudent(s.id)} className="text-red-600 hover:bg-red-50 rounded-lg p-2"><Icon name="trash" /></button>}
                </div>
              ))}
            </div>
          </div>

          {currentUser.role === "admin" && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
              <h2 className="text-lg font-bold mb-4">Panel de admin: usuarios</h2>
              <form onSubmit={addUser} className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                <input className="rounded-xl border border-slate-300 px-4 py-3" placeholder="Nombre" value={userForm.name} onChange={(e) => setUserForm({ ...userForm, name: e.target.value })} />
                <input className="rounded-xl border border-slate-300 px-4 py-3" placeholder="Usuario" value={userForm.username} onChange={(e) => setUserForm({ ...userForm, username: e.target.value })} />
                <input className="rounded-xl border border-slate-300 px-4 py-3" placeholder="Contraseña" value={userForm.password} onChange={(e) => setUserForm({ ...userForm, password: e.target.value })} />
                <select className="rounded-xl border border-slate-300 px-4 py-3" value={userForm.role} onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}>
                  <option value="teacher">Profesor</option>
                  <option value="admin">Admin</option>
                </select>
                <button className="md:col-span-2 inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 text-white py-3 font-semibold hover:bg-slate-800">
                  <Icon name="userPlus" /> Crear usuario
                </button>
              </form>

              <div className="space-y-2 max-h-80 overflow-auto">
                {data.users.filter((u) => u.active).map((u) => (
                  <div key={u.id} className="flex items-center justify-between rounded-xl border border-slate-200 p-3">
                    <div><b>{u.name}</b><p className="text-sm text-slate-500">{u.username} · {u.role === "admin" ? "Admin" : "Profesor"}</p></div>
                    <button onClick={() => deleteUser(u.id)} className="text-red-600 hover:bg-red-50 rounded-lg p-2"><Icon name="trash" /></button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
          <h2 className="text-lg font-bold mb-4">Historial</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-slate-500">
                  <th className="py-3">Alumno</th>
                  <th>Clase</th>
                  <th>Salida</th>
                  <th>Entrada</th>
                  <th>Duración</th>
                  <th>Estado</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.length === 0 && <tr><td colSpan="7" className="py-8 text-center text-slate-500">No hay registros.</td></tr>}
                {filteredRecords.map((r) => (
                  <tr key={r.id} className="border-b last:border-0">
                    <td className="py-3 font-medium">{r.studentName}</td>
                    <td>{r.classGroup}</td>
                    <td>{formatDateTime(r.outAt)}</td>
                    <td>{formatDateTime(r.inAt)}</td>
                    <td>{minutesBetween(r.outAt, r.inAt)}</td>
                    <td>{r.inAt ? "Finalizado" : "Fuera"}</td>
                    <td>{currentUser.role === "admin" && <button onClick={() => deleteRecord(r.id)} className="text-red-600 hover:bg-red-50 rounded-lg p-2"><Icon name="trash" /></button>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}

function StatCard({ icon, title, value }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 flex items-center gap-4">
      <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center">{icon}</div>
      <div>
        <p className="text-sm text-slate-500">{title}</p>
        <p className="text-3xl font-bold">{value}</p>
      </div>
    </div>
  );
}
