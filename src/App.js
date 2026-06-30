import { useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://ltsuafnnjxuaiecuqyox.supabase.co";
const SUPABASE_KEY = "sb_publishable_v1OVgC7_TuZplMx9e-kQFA_ZN303bVw";

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const emptyVehicle = {
  modelo: "",
  matricula: "",
  itvFecha: "",
  ultimoMantenimiento: "",
  proximoMantenimiento: "",
  km: "",
  fichaTecnicaImagen: "",
};

function daysUntil(dateValue) {
  if (!dateValue) return null;
  const target = new Date(`${dateValue}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.ceil((target - today) / (1000 * 60 * 60 * 24));
}

function formatDate(dateValue) {
  if (!dateValue) return "--";
  const [year, month, day] = dateValue.split("-");
  if (!year || !month || !day) return "--";
  return `${day}/${month}/${year}`;
}

function statusColor(days, type = "itv") {
  if (days === null) return "#64748b";
  if (days < 0) return "#ef4444";
  if (days < (type === "itv" ? 30 : 14)) return "#f97316";
  if (days < (type === "itv" ? 90 : 30)) return "#eab308";
  return type === "itv" ? "#22c55e" : "#64748b";
}

function normalizeVehicle(row, incidencias) {
  return {
    id: row.id,
    modelo: row.modelo || "",
    matricula: row.matricula || "",
    itvFecha: row.itv_fecha || "",
    ultimoMantenimiento: row.ultimo_mantenimiento || "",
    proximoMantenimiento: row.proximo_mantenimiento || "",
    km: row.km || 0,
    fichaTecnicaImagen: row.ficha_tecnica_imagen || "",
    createdAt: row.created_at,
    incidencias: incidencias
      .filter((item) => item.vehiculo_id === row.id)
      .map((item) => ({
        id: item.id,
        texto: item.texto || "",
        resuelta: Boolean(item.resuelta),
        notas: item.notas || "",
        imagenes: Array.isArray(item.imagenes) ? item.imagenes : [],
        createdAt: item.created_at,
      })),
  };
}

function imageFileToDataUrl(file, maxSize = 1600, quality = 0.75) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith("image/")) {
      reject(new Error("El archivo no es una imagen."));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error("No se pudo leer la imagen."));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error("No se pudo cargar la imagen."));
      image.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));

        const context = canvas.getContext("2d");
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function Lightbox({ src, onClose }) {
  if (!src) return null;

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "#000000cc",
        zIndex: 1000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
      }}
    >
      <img
        src={src}
        alt="Imagen ampliada"
        style={{ maxWidth: "100%", maxHeight: "90vh", borderRadius: 10, boxShadow: "0 0 40px #000" }}
        onClick={(event) => event.stopPropagation()}
      />
      <button
        onClick={onClose}
        style={{
          position: "absolute",
          top: 20,
          right: 24,
          background: "#1e293b",
          border: "none",
          color: "#e2e8f0",
          borderRadius: 8,
          padding: "6px 14px",
          cursor: "pointer",
          fontSize: 16,
          fontWeight: 700,
        }}
      >
        X
      </button>
    </div>
  );
}

function Login({ onLoggedIn }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");

    const { error: loginError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    setLoading(false);

    if (loginError) {
      setError("Email o contrasena incorrectos.");
      return;
    }

    onLoggedIn();
  }

  return (
    <div style={{ minHeight: "100vh", background: "#0f172a", color: "#e2e8f0", fontFamily: "Inter, Segoe UI, sans-serif", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
      <form onSubmit={handleSubmit} style={{ width: "100%", maxWidth: 380, background: "#1e293b", border: "1px solid #334155", borderRadius: 18, padding: 24 }}>
        <div style={{ width: 48, height: 48, borderRadius: 12, background: "#f97316", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, marginBottom: 16 }}>
          🚚
        </div>
        <h1 style={{ margin: 0, fontSize: 24, color: "#f8fafc" }}>Control de Flota</h1>
        <p style={{ marginTop: 6, marginBottom: 22, color: "#94a3b8", fontSize: 14 }}>Inicia sesion para ver y editar los vehiculos.</p>

        <label style={labelStyle}>Email</label>
        <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="usuario@email.com" required style={inputStyle} />

        <label style={{ ...labelStyle, marginTop: 12 }}>Contrasena</label>
        <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Contrasena" required style={inputStyle} />

        {error && <div style={{ color: "#fecaca", background: "#7f1d1d", border: "1px solid #ef4444", borderRadius: 8, padding: 10, fontSize: 13, marginTop: 14 }}>{error}</div>}

        <button type="submit" disabled={loading} style={{ width: "100%", marginTop: 18, background: loading ? "#9a3412" : "#f97316", color: "white", border: "none", borderRadius: 10, padding: "12px 16px", fontWeight: 800, cursor: loading ? "not-allowed" : "pointer" }}>
          {loading ? "Entrando..." : "Entrar"}
        </button>
      </form>
    </div>
  );
}

function IncidenciaCard({ inc, vehicleId, onToggle, onDelete, onUpdateNota, onAddImagenes, onDeleteImagen }) {
  const [open, setOpen] = useState(false);
  const [lightbox, setLightbox] = useState(null);
  const [localNotas, setLocalNotas] = useState(inc.notas || "");
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    setLocalNotas(inc.notas || "");
  }, [inc.notas]);

  async function handleImage(event) {
    const files = Array.from(event.target.files || []);
    if (files.length === 0) return;

    setUploading(true);
    try {
      const images = [];
      for (const file of files) {
        images.push(await imageFileToDataUrl(file));
      }
      await onAddImagenes(vehicleId, inc.id, images);
    } catch (_error) {
      window.alert("No se ha podido cargar alguna imagen.");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  return (
    <>
      <Lightbox src={lightbox} onClose={() => setLightbox(null)} />
      <div style={{ background: "#0f172a", borderRadius: 10, marginBottom: 8, overflow: "hidden", border: `1px solid ${inc.resuelta ? "#1e3a2e" : "#2d1f0e"}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px" }}>
          <button
            type="button"
            aria-label="Marcar incidencia"
            onClick={() => onToggle(vehicleId, inc)}
            style={{
              width: 24,
              height: 24,
              borderRadius: 6,
              border: `2px solid ${inc.resuelta ? "#22c55e" : "#f97316"}`,
              background: inc.resuelta ? "#22c55e" : "transparent",
              color: "#0f172a",
              cursor: "pointer",
              flexShrink: 0,
              fontWeight: 900,
            }}
          >
            {inc.resuelta ? "✓" : ""}
          </button>
          <span style={{ flex: 1, fontSize: 14, color: inc.resuelta ? "#64748b" : "#e2e8f0", textDecoration: inc.resuelta ? "line-through" : "none" }}>{inc.texto}</span>
          {inc.notas && <span title="Tiene notas" style={{ fontSize: 14 }}>📝</span>}
          {inc.imagenes.length > 0 && <span title="Tiene imagenes" style={{ fontSize: 14 }}>🖼 {inc.imagenes.length}</span>}
          <button type="button" onClick={() => fileRef.current?.click()} style={{ ...smallButtonStyle, background: "#334155", color: "#e2e8f0" }} title="Adjuntar fotos de la averia">📷 Fotos</button>
          <button type="button" onClick={() => setOpen((value) => !value)} style={ghostButtonStyle}>{open ? "▲" : "▼"}</button>
          <button type="button" onClick={() => onDelete(vehicleId, inc.id)} style={ghostButtonStyle}>🗑</button>
          <input ref={fileRef} type="file" accept="image/*" multiple onChange={handleImage} style={{ display: "none" }} />
        </div>

        {open && (
          <div style={{ borderTop: "1px solid #1e293b", padding: "12px 12px 14px" }}>
            <label style={labelStyle}>Notas del mecanico</label>
            <textarea
              value={localNotas}
              onChange={(event) => setLocalNotas(event.target.value)}
              onBlur={() => onUpdateNota(vehicleId, inc.id, localNotas)}
              placeholder="Observaciones, piezas, diagnostico..."
              rows={3}
              style={{ ...inputStyle, minHeight: 80, resize: "vertical", fontFamily: "inherit" }}
            />

            <label style={{ ...labelStyle, marginTop: 12 }}>Fotos de la averia</label>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {inc.imagenes.map((src, index) => (
                <div key={`${src.slice(0, 16)}-${index}`} style={{ position: "relative" }}>
                  <img src={src} alt={`averia-${index}`} onClick={() => setLightbox(src)} style={{ width: 80, height: 80, objectFit: "cover", borderRadius: 8, cursor: "zoom-in", border: "2px solid #334155" }} />
                  <button type="button" onClick={() => onDeleteImagen(vehicleId, inc.id, index)} style={{ position: "absolute", top: -6, right: -6, background: "#ef4444", border: "none", borderRadius: "50%", width: 22, height: 22, color: "#fff", fontSize: 12, cursor: "pointer", fontWeight: 700 }}>X</button>
                </div>
              ))}
              <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading} style={{ width: 80, height: 80, border: "2px dashed #334155", borderRadius: 8, background: "transparent", color: "#94a3b8", cursor: uploading ? "not-allowed" : "pointer", fontSize: 12 }}>
                {uploading ? "Subiendo..." : "+ Foto"}
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

function VehicleDocumentBox({ vehicle, onUploadFicha, onDeleteFicha }) {
  const [lightbox, setLightbox] = useState(null);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);

  async function handleFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const image = await imageFileToDataUrl(file, 1800, 0.78);
      await onUploadFicha(vehicle.id, image);
    } catch (_error) {
      window.alert("No se ha podido cargar la foto de la ficha tecnica.");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  return (
    <>
      <Lightbox src={lightbox} onClose={() => setLightbox(null)} />
      <div style={{ background: "#0f172a", borderRadius: 10, padding: 14, border: "1px solid #334155", marginBottom: 18 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <div style={{ flex: 1, minWidth: 220 }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: "#94a3b8", textTransform: "uppercase", letterSpacing: 1 }}>Ficha tecnica del vehiculo</div>
            <div style={{ color: "#64748b", fontSize: 13, marginTop: 4 }}>
              Sube una foto de la ficha tecnica para consultarla desde cualquier dispositivo.
            </div>
          </div>

          {vehicle.fichaTecnicaImagen ? (
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <img
                src={vehicle.fichaTecnicaImagen}
                alt="Ficha tecnica"
                onClick={() => setLightbox(vehicle.fichaTecnicaImagen)}
                style={{ width: 86, height: 86, objectFit: "cover", borderRadius: 8, border: "2px solid #334155", cursor: "zoom-in" }}
              />
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading} style={smallButtonStyle}>{uploading ? "Subiendo..." : "Cambiar foto"}</button>
                <button type="button" onClick={() => onDeleteFicha(vehicle.id)} style={{ ...smallButtonStyle, background: "#7f1d1d", color: "#fecaca" }}>Eliminar</button>
              </div>
            </div>
          ) : (
            <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading} style={primaryButtonStyle}>{uploading ? "Subiendo..." : "+ Subir ficha"}</button>
          )}

          <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} style={{ display: "none" }} />
        </div>
      </div>
    </>
  );
}

export default function FleetManager() {
  const [session, setSession] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [expanded, setExpanded] = useState(null);
  const [newIncidencia, setNewIncidencia] = useState({});
  const [addingVehicle, setAddingVehicle] = useState(false);
  const [newVehicle, setNewVehicle] = useState(emptyVehicle);

  useEffect(() => {
    let alive = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!alive) return;
      setSession(data.session);
      setCheckingSession(false);
      if (data.session) loadData();
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      if (newSession) loadData();
      else setVehicles([]);
    });

    return () => {
      alive = false;
      listener.subscription.unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function loadData() {
    setLoading(true);
    setError("");

    const [vehiclesResult, incidenciasResult] = await Promise.all([
      supabase.from("vehiculos").select("*").order("created_at", { ascending: true }),
      supabase.from("incidencias").select("*").order("created_at", { ascending: true }),
    ]);

    setLoading(false);

    if (vehiclesResult.error || incidenciasResult.error) {
      setError("No se han podido cargar los datos. Revisa Supabase y las politicas RLS.");
      return;
    }

    setVehicles(vehiclesResult.data.map((row) => normalizeVehicle(row, incidenciasResult.data)));
  }

  async function saveVehicle() {
    if (!newVehicle.modelo.trim() || !newVehicle.matricula.trim()) {
      setError("Modelo y matricula son obligatorios.");
      return;
    }

    setError("");
    const { error: insertError } = await supabase.from("vehiculos").insert({
      modelo: newVehicle.modelo.trim(),
      matricula: newVehicle.matricula.trim().toUpperCase(),
      itv_fecha: newVehicle.itvFecha || null,
      ultimo_mantenimiento: newVehicle.ultimoMantenimiento || null,
      proximo_mantenimiento: newVehicle.proximoMantenimiento || null,
      km: Number.parseInt(newVehicle.km, 10) || 0,
      ficha_tecnica_imagen: newVehicle.fichaTecnicaImagen || "",
    });

    if (insertError) {
      setError("No se ha podido guardar el vehiculo.");
      return;
    }

    setAddingVehicle(false);
    setNewVehicle(emptyVehicle);
    await loadData();
  }

  async function updateVehicle(vehicleId, patch) {
    setError("");
    const { error: updateError } = await supabase.from("vehiculos").update(patch).eq("id", vehicleId);
    if (updateError) {
      setError("No se ha podido actualizar el vehiculo.");
      return;
    }
    await loadData();
  }

  async function addIncidencia(vehicleId) {
    const text = newIncidencia[vehicleId]?.trim();
    if (!text) return;

    const { error: insertError } = await supabase.from("incidencias").insert({
      vehiculo_id: vehicleId,
      texto: text,
      resuelta: false,
      notas: "",
      imagenes: [],
    });

    if (insertError) {
      setError("No se ha podido crear la incidencia.");
      return;
    }

    setNewIncidencia((previous) => ({ ...previous, [vehicleId]: "" }));
    await loadData();
  }

  async function toggleIncidencia(_vehicleId, incidencia) {
    const { error: updateError } = await supabase.from("incidencias").update({ resuelta: !incidencia.resuelta }).eq("id", incidencia.id);
    if (updateError) {
      setError("No se ha podido actualizar la incidencia.");
      return;
    }
    await loadData();
  }

  async function deleteIncidencia(_vehicleId, incidenciaId) {
    const { error: deleteError } = await supabase.from("incidencias").delete().eq("id", incidenciaId);
    if (deleteError) {
      setError("No se ha podido eliminar la incidencia.");
      return;
    }
    await loadData();
  }

  async function updateNota(_vehicleId, incidenciaId, notas) {
    const { error: updateError } = await supabase.from("incidencias").update({ notas }).eq("id", incidenciaId);
    if (updateError) setError("No se han podido guardar las notas.");
    else await loadData();
  }

  async function addImagenes(vehicleId, incidenciaId, nuevasImagenes) {
    const vehicle = vehicles.find((item) => item.id === vehicleId);
    const incidencia = vehicle?.incidencias.find((item) => item.id === incidenciaId);
    const imagenes = [...(incidencia?.imagenes || []), ...nuevasImagenes];

    const { error: updateError } = await supabase.from("incidencias").update({ imagenes }).eq("id", incidenciaId);
    if (updateError) {
      setError("No se han podido guardar las fotos.");
      return;
    }
    await loadData();
  }

  async function deleteImagen(vehicleId, incidenciaId, index) {
    const vehicle = vehicles.find((item) => item.id === vehicleId);
    const incidencia = vehicle?.incidencias.find((item) => item.id === incidenciaId);
    const imagenes = (incidencia?.imagenes || []).filter((_item, itemIndex) => itemIndex !== index);

    const { error: updateError } = await supabase.from("incidencias").update({ imagenes }).eq("id", incidenciaId);
    if (updateError) {
      setError("No se ha podido eliminar la foto.");
      return;
    }
    await loadData();
  }

  async function uploadFichaTecnica(vehicleId, image) {
    await updateVehicle(vehicleId, { ficha_tecnica_imagen: image });
  }

  async function deleteFichaTecnica(vehicleId) {
    const confirmed = window.confirm("Seguro que quieres eliminar la foto de la ficha tecnica?");
    if (!confirmed) return;
    await updateVehicle(vehicleId, { ficha_tecnica_imagen: "" });
  }

  async function deleteVehicle(vehicleId) {
    const confirmed = window.confirm("Seguro que quieres eliminar este vehiculo y todas sus incidencias?");
    if (!confirmed) return;

    const { error: deleteError } = await supabase.from("vehiculos").delete().eq("id", vehicleId);
    if (deleteError) {
      setError("No se ha podido eliminar el vehiculo.");
      return;
    }
    await loadData();
  }

  async function logout() {
    await supabase.auth.signOut();
  }

  const totalPendientes = useMemo(
    () => vehicles.reduce((total, vehicle) => total + vehicle.incidencias.filter((incidencia) => !incidencia.resuelta).length, 0),
    [vehicles]
  );

  const itvAlerta = useMemo(() => vehicles.filter((vehicle) => {
    const days = daysUntil(vehicle.itvFecha);
    return days !== null && days < 30;
  }).length, [vehicles]);

  if (checkingSession) {
    return <FullScreenMessage text="Comprobando sesion..." />;
  }

  if (!session) {
    return <Login onLoggedIn={loadData} />;
  }

  return (
    <div style={{ minHeight: "100vh", background: "#0f172a", fontFamily: "Inter, Segoe UI, sans-serif", color: "#e2e8f0", padding: "24px 16px" }}>
      <div style={{ maxWidth: 920, margin: "0 auto 28px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
          <div style={{ width: 42, height: 42, background: "#f97316", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>🚚</div>
          <div style={{ flex: 1 }}>
            <h1 style={{ margin: 0, fontSize: 24, fontWeight: 800, color: "#f1f5f9" }}>Control de Flota</h1>
            <p style={{ margin: 0, fontSize: 12, color: "#94a3b8" }}>Datos guardados en Supabase y compartidos entre dispositivos</p>
          </div>
          <button type="button" onClick={logout} style={{ ...ghostButtonStyle, border: "1px solid #334155", padding: "8px 12px", borderRadius: 8 }}>Salir</button>
        </div>

        {error && <div style={{ background: "#7f1d1d", border: "1px solid #ef4444", color: "#fee2e2", padding: 12, borderRadius: 10, marginBottom: 14 }}>{error}</div>}
        {loading && <div style={{ background: "#1e293b", border: "1px solid #334155", color: "#94a3b8", padding: 12, borderRadius: 10, marginBottom: 14 }}>Cargando datos...</div>}

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12 }}>
          <SummaryCard label="Vehiculos" value={vehicles.length} icon="🚐" color="#3b82f6" />
          <SummaryCard label="Averias pendientes" value={totalPendientes} icon="⚠️" color="#f97316" />
          <SummaryCard label="ITV proxima/vencida" value={itvAlerta} icon="📅" color="#ef4444" />
        </div>
      </div>

      <div style={{ maxWidth: 920, margin: "0 auto" }}>
        {vehicles.length === 0 && !loading && (
          <div style={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 14, padding: 18, color: "#94a3b8", marginBottom: 14 }}>
            Todavia no hay vehiculos en la base de datos. Pulsa en "Anadir vehiculo" para crear el primero.
          </div>
        )}

        {vehicles.map((vehicle) => {
          const itvDays = daysUntil(vehicle.itvFecha);
          const maintenanceDays = daysUntil(vehicle.proximoMantenimiento);
          const pendientes = vehicle.incidencias.filter((incidencia) => !incidencia.resuelta).length;
          const resueltas = vehicle.incidencias.filter((incidencia) => incidencia.resuelta).length;
          const isOpen = expanded === vehicle.id;

          return (
            <div key={vehicle.id} style={{ background: "#1e293b", borderRadius: 14, border: `1px solid ${isOpen ? "#f97316" : "#334155"}`, marginBottom: 14, overflow: "hidden" }}>
              <div onClick={() => setExpanded(isOpen ? null : vehicle.id)} style={{ display: "flex", alignItems: "center", padding: "16px 18px", cursor: "pointer", gap: 14 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                    <span style={{ fontWeight: 800, fontSize: 15, color: "#f1f5f9" }}>{vehicle.modelo}</span>
                    <span style={{ background: "#0f172a", border: "1px solid #475569", borderRadius: 6, padding: "2px 9px", fontSize: 12, fontWeight: 700, color: "#94a3b8", letterSpacing: 1 }}>{vehicle.matricula}</span>
                    {vehicle.fichaTecnicaImagen && <span title="Tiene ficha tecnica" style={{ fontSize: 13 }}>📄 Ficha</span>}
                  </div>
                  <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
                    <Badge color={statusColor(itvDays, "itv")} text={`ITV ${itvDays === null ? "sin fecha" : itvDays < 0 ? `vencida hace ${Math.abs(itvDays)}d` : `en ${itvDays}d`} · ${formatDate(vehicle.itvFecha)}`} />
                    <Badge color={statusColor(maintenanceDays, "mant")} text={`Mant. ${maintenanceDays === null ? "sin fecha" : maintenanceDays < 0 ? `vencido hace ${Math.abs(maintenanceDays)}d` : `en ${maintenanceDays}d`}`} />
                    <Badge color="#64748b" text={`${Number(vehicle.km || 0).toLocaleString("es-ES")} km`} />
                    {pendientes > 0 && <Badge color="#ef4444" text={`⚠️ ${pendientes} pendiente${pendientes > 1 ? "s" : ""}`} />}
                    {pendientes === 0 && vehicle.incidencias.length > 0 && <Badge color="#22c55e" text="✓ Sin pendientes" />}
                  </div>
                </div>
                <div style={{ fontSize: 18, color: "#64748b" }}>{isOpen ? "▼" : "▶"}</div>
              </div>

              {isOpen && (
                <div style={{ borderTop: "1px solid #334155", padding: "18px 18px 20px" }}>
                  <div style={{ color: "#cbd5e1", fontSize: 13, marginBottom: 10 }}>Haz clic en cualquier campo naranja para editar ITV, kilometros o mantenimientos. Se guardan automaticamente al salir del campo.</div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 10, marginBottom: 18 }}>
                    <EditableInfoBox
                      label="KM actuales"
                      type="number"
                      value={vehicle.km}
                      suffix=" km"
                      onSave={(value) => updateVehicle(vehicle.id, { km: Number.parseInt(value, 10) || 0 })}
                    />
                    <EditableInfoBox
                      label="ITV"
                      type="date"
                      value={vehicle.itvFecha}
                      onSave={(value) => updateVehicle(vehicle.id, { itv_fecha: value || null })}
                    />
                    <EditableInfoBox
                      label="Ultimo mantenimiento"
                      type="date"
                      value={vehicle.ultimoMantenimiento}
                      onSave={(value) => updateVehicle(vehicle.id, { ultimo_mantenimiento: value || null })}
                    />
                    <EditableInfoBox
                      label="Proximo mantenimiento"
                      type="date"
                      value={vehicle.proximoMantenimiento}
                      onSave={(value) => updateVehicle(vehicle.id, { proximo_mantenimiento: value || null })}
                    />
                  </div>

                  <VehicleDocumentBox vehicle={vehicle} onUploadFicha={uploadFichaTecnica} onDeleteFicha={deleteFichaTecnica} />

                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                    <div style={{ flex: 1, fontSize: 12, fontWeight: 800, color: "#94a3b8", textTransform: "uppercase", letterSpacing: 1 }}>
                      Incidencias / Averias ({resueltas}/{vehicle.incidencias.length} resueltas)
                    </div>
                    <button type="button" onClick={() => deleteVehicle(vehicle.id)} style={{ ...ghostButtonStyle, color: "#ef4444" }}>Eliminar vehiculo</button>
                  </div>

                  {vehicle.incidencias.length === 0 && <div style={{ color: "#64748b", fontSize: 13, marginBottom: 12, fontStyle: "italic" }}>Sin incidencias registradas.</div>}

                  {vehicle.incidencias.map((incidencia) => (
                    <IncidenciaCard
                      key={incidencia.id}
                      inc={incidencia}
                      vehicleId={vehicle.id}
                      onToggle={toggleIncidencia}
                      onDelete={deleteIncidencia}
                      onUpdateNota={updateNota}
                      onAddImagenes={addImagenes}
                      onDeleteImagen={deleteImagen}
                    />
                  ))}

                  <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                    <input
                      type="text"
                      placeholder="Anadir averia o incidencia..."
                      value={newIncidencia[vehicle.id] || ""}
                      onChange={(event) => setNewIncidencia((previous) => ({ ...previous, [vehicle.id]: event.target.value }))}
                      onKeyDown={(event) => event.key === "Enter" && addIncidencia(vehicle.id)}
                      style={{ ...inputStyle, flex: 1 }}
                    />
                    <button type="button" onClick={() => addIncidencia(vehicle.id)} style={primaryButtonStyle}>+ Anadir</button>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {!addingVehicle ? (
          <button type="button" onClick={() => setAddingVehicle(true)} style={{ width: "100%", background: "none", border: "2px dashed #334155", borderRadius: 14, padding: 16, color: "#94a3b8", fontWeight: 700, cursor: "pointer", fontSize: 14, marginTop: 4 }}>
            + Anadir vehiculo
          </button>
        ) : (
          <div style={{ background: "#1e293b", borderRadius: 14, border: "1px solid #f97316", padding: 20, marginTop: 4 }}>
            <div style={{ fontSize: 13, fontWeight: 800, color: "#f97316", marginBottom: 14 }}>Nuevo vehiculo</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 10 }}>
              <Field label="Modelo" value={newVehicle.modelo} onChange={(value) => setNewVehicle((previous) => ({ ...previous, modelo: value }))} placeholder="Ford Transit 2.0 TDCi" />
              <Field label="Matricula" value={newVehicle.matricula} onChange={(value) => setNewVehicle((previous) => ({ ...previous, matricula: value }))} placeholder="1234 ABC" />
              <Field label="Fecha ITV" type="date" value={newVehicle.itvFecha} onChange={(value) => setNewVehicle((previous) => ({ ...previous, itvFecha: value }))} />
              <Field label="Ultimo mantenimiento" type="date" value={newVehicle.ultimoMantenimiento} onChange={(value) => setNewVehicle((previous) => ({ ...previous, ultimoMantenimiento: value }))} />
              <Field label="Proximo mantenimiento" type="date" value={newVehicle.proximoMantenimiento} onChange={(value) => setNewVehicle((previous) => ({ ...previous, proximoMantenimiento: value }))} />
              <Field label="KM actuales" type="number" value={newVehicle.km} onChange={(value) => setNewVehicle((previous) => ({ ...previous, km: value }))} placeholder="100000" />
            </div>
            <NewVehicleFichaUploader newVehicle={newVehicle} setNewVehicle={setNewVehicle} />
            <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
              <button type="button" onClick={saveVehicle} style={primaryButtonStyle}>Guardar</button>
              <button type="button" onClick={() => setAddingVehicle(false)} style={{ ...ghostButtonStyle, background: "#334155", padding: "10px 20px", borderRadius: 8 }}>Cancelar</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function NewVehicleFichaUploader({ newVehicle, setNewVehicle }) {
  const [uploading, setUploading] = useState(false);
  const [lightbox, setLightbox] = useState(null);
  const fileRef = useRef(null);

  async function handleFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const image = await imageFileToDataUrl(file, 1800, 0.78);
      setNewVehicle((previous) => ({ ...previous, fichaTecnicaImagen: image }));
    } catch (_error) {
      window.alert("No se ha podido cargar la foto de la ficha tecnica.");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  return (
    <>
      <Lightbox src={lightbox} onClose={() => setLightbox(null)} />
      <div style={{ background: "#0f172a", borderRadius: 10, padding: 14, border: "1px solid #334155", marginTop: 12 }}>
        <label style={labelStyle}>Ficha tecnica del vehiculo</label>
        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          {newVehicle.fichaTecnicaImagen && (
            <img
              src={newVehicle.fichaTecnicaImagen}
              alt="Ficha tecnica"
              onClick={() => setLightbox(newVehicle.fichaTecnicaImagen)}
              style={{ width: 86, height: 86, objectFit: "cover", borderRadius: 8, border: "2px solid #334155", cursor: "zoom-in" }}
            />
          )}
          <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading} style={smallButtonStyle}>
            {uploading ? "Subiendo..." : newVehicle.fichaTecnicaImagen ? "Cambiar foto" : "+ Subir ficha"}
          </button>
          {newVehicle.fichaTecnicaImagen && (
            <button type="button" onClick={() => setNewVehicle((previous) => ({ ...previous, fichaTecnicaImagen: "" }))} style={{ ...smallButtonStyle, background: "#7f1d1d", color: "#fecaca" }}>Eliminar</button>
          )}
          <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} style={{ display: "none" }} />
        </div>
      </div>
    </>
  );
}

function FullScreenMessage({ text }) {
  return <div style={{ minHeight: "100vh", background: "#0f172a", color: "#e2e8f0", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Inter, Segoe UI, sans-serif" }}>{text}</div>;
}

function SummaryCard({ label, value, icon, color }) {
  return (
    <div style={{ background: "#1e293b", borderRadius: 12, padding: "14px 16px", border: "1px solid #334155" }}>
      <div style={{ fontSize: 20, marginBottom: 4 }}>{icon}</div>
      <div style={{ fontSize: 28, fontWeight: 800, color }}>{value}</div>
      <div style={{ fontSize: 11, color: "#94a3b8", textTransform: "uppercase", letterSpacing: 1 }}>{label}</div>
    </div>
  );
}

function Badge({ color, text }) {
  return <span style={{ background: `${color}22`, color, border: `1px solid ${color}44`, borderRadius: 6, padding: "2px 9px", fontSize: 11, fontWeight: 700 }}>{text}</span>;
}

function EditableInfoBox({ label, type = "text", value, suffix = "", onSave }) {
  const normalizedValue = value === null || value === undefined ? "" : String(value);
  const [localValue, setLocalValue] = useState(normalizedValue);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setLocalValue(normalizedValue);
  }, [normalizedValue]);

  async function save() {
    if (localValue === normalizedValue) return;
    setSaving(true);
    await onSave(localValue);
    setSaving(false);
  }

  const changed = localValue !== normalizedValue;

  return (
    <div style={{ background: "#0f172a", borderRadius: 10, padding: "12px 14px", border: "1px solid #334155" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 7 }}>
        <label style={{ fontSize: 10, color: "#94a3b8", textTransform: "uppercase", letterSpacing: 1, display: "block", fontWeight: 800 }}>{label}</label>
        <span style={{ fontSize: 10, color: "#f97316", fontWeight: 800 }}>EDITABLE</span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <input
          type={type}
          value={localValue}
          onChange={(event) => setLocalValue(event.target.value)}
          onBlur={save}
          onKeyDown={(event) => {
            if (event.key === "Enter") event.currentTarget.blur();
          }}
          title="Haz clic aqui para editar"
          style={{ ...inputStyle, padding: "9px 10px", fontWeight: 800, border: "1px solid #f97316" }}
        />
        {suffix && <span style={{ color: "#94a3b8", fontSize: 13 }}>{suffix.trim()}</span>}
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginTop: 8 }}>
        <span style={{ color: changed ? "#fbbf24" : "#64748b", fontSize: 11 }}>{saving ? "Guardando..." : changed ? "Cambio pendiente" : "Se guarda al salir del campo"}</span>
        <button type="button" onClick={save} disabled={!changed || saving} style={{ ...smallButtonStyle, opacity: !changed || saving ? 0.55 : 1 }}>Guardar</button>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, placeholder = "", type = "text" }) {
  return (
    <div>
      <label style={labelStyle}>{label}</label>
      <input type={type} placeholder={placeholder} value={value} onChange={(event) => onChange(event.target.value)} style={inputStyle} />
    </div>
  );
}

const labelStyle = {
  fontSize: 11,
  color: "#94a3b8",
  textTransform: "uppercase",
  letterSpacing: 1,
  display: "block",
  marginBottom: 5,
  fontWeight: 700,
};

const inputStyle = {
  width: "100%",
  background: "#0f172a",
  border: "1px solid #334155",
  borderRadius: 8,
  padding: "9px 12px",
  color: "#e2e8f0",
  fontSize: 13,
  outline: "none",
  boxSizing: "border-box",
};

const primaryButtonStyle = {
  background: "#f97316",
  border: "none",
  borderRadius: 8,
  padding: "10px 16px",
  color: "#fff",
  fontWeight: 800,
  cursor: "pointer",
  fontSize: 13,
};

const smallButtonStyle = {
  background: "#334155",
  border: "none",
  borderRadius: 8,
  padding: "9px 12px",
  color: "#e2e8f0",
  fontWeight: 800,
  cursor: "pointer",
  fontSize: 12,
};

const ghostButtonStyle = {
  background: "none",
  border: "none",
  color: "#94a3b8",
  cursor: "pointer",
  fontSize: 13,
};
