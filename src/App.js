import { useState, useRef } from "react";

const initialVehicles = [
  {
    id: 1,
    modelo: "Ford Transit 2.0 TDCi",
    matricula: "1234 ABC",
    itv: { fecha: "2025-03-15", estado: "caducada" },
    ultimoMantenimiento: "2024-11-20",
    proximoMantenimiento: "2025-05-20",
    km: 142000,
    incidencias: [
      { id: 1, texto: "Frenos traseros desgastados", resuelta: true, notas: "Pastillas y discos traseros sustituidos. Marca Brembo.", imagenes: [] },
      { id: 2, texto: "Fuga de aceite motor", resuelta: false, notas: "Cliente indica mancha bajo el vehículo. Revisar junta de carter.", imagenes: [] },
    ],
  },
  {
    id: 2,
    modelo: "Mercedes Sprinter 314 CDI",
    matricula: "5678 DEF",
    itv: { fecha: "2026-08-10", estado: "vigente" },
    ultimoMantenimiento: "2025-01-10",
    proximoMantenimiento: "2025-07-10",
    km: 89000,
    incidencias: [
      { id: 1, texto: "Luz testigo ABS encendida", resuelta: false, notas: "", imagenes: [] },
    ],
  },
  {
    id: 3,
    modelo: "Volkswagen Crafter 35 TDI",
    matricula: "9012 GHI",
    itv: { fecha: "2026-02-28", estado: "vigente" },
    ultimoMantenimiento: "2024-09-05",
    proximoMantenimiento: "2025-03-05",
    km: 210500,
    incidencias: [],
  },
  {
    id: 4,
    modelo: "Renault Master 2.3 dCi",
    matricula: "3456 JKL",
    itv: { fecha: "2025-11-20", estado: "vigente" },
    ultimoMantenimiento: "2025-02-14",
    proximoMantenimiento: "2025-08-14",
    km: 67300,
    incidencias: [
      { id: 1, texto: "Amortiguador delantero izquierdo ruidoso", resuelta: false, notas: "Ruido al pasar badenes. Pendiente presupuesto.", imagenes: [] },
      { id: 2, texto: "Filtro de habitáculo sucio", resuelta: true, notas: "", imagenes: [] },
      { id: 3, texto: "Batería con baja carga", resuelta: false, notas: "", imagenes: [] },
    ],
  },
];

const today = new Date();
function diasParaITV(fecha) { const d = new Date(fecha); return Math.ceil((d - today) / (1000*60*60*24)); }
function diasParaMantenimiento(fecha) { const d = new Date(fecha); return Math.ceil((d - today) / (1000*60*60*24)); }
function formatDate(fecha) { if (!fecha) return "—"; const [y,m,d] = fecha.split("-"); return `${d}/${m}/${y}`; }
function itvColor(dias) { if (dias<0) return "#ef4444"; if (dias<30) return "#f97316"; if (dias<90) return "#eab308"; return "#22c55e"; }
function mantColor(dias) { if (dias<0) return "#ef4444"; if (dias<14) return "#f97316"; if (dias<30) return "#eab308"; return "#64748b"; }

function Lightbox({ src, onClose }) {
  if (!src) return null;
  return (
    <div onClick={onClose} style={{ position:"fixed",inset:0,background:"#000000cc",zIndex:1000,display:"flex",alignItems:"center",justifyContent:"center",padding:20 }}>
      <img src={src} alt="Avería" style={{ maxWidth:"100%",maxHeight:"90vh",borderRadius:10,boxShadow:"0 0 40px #000" }} onClick={e=>e.stopPropagation()} />
      <button onClick={onClose} style={{ position:"absolute",top:20,right:24,background:"#1e293b",border:"none",color:"#e2e8f0",borderRadius:8,padding:"6px 14px",cursor:"pointer",fontSize:16,fontWeight:700 }}>✕</button>
    </div>
  );
}

function IncidenciaCard({ inc, vehicleId, onToggle, onDelete, onUpdateNota, onAddImagen, onDeleteImagen }) {
  const [open, setOpen] = useState(false);
  const [lightbox, setLightbox] = useState(null);
  const fileRef = useRef();

  const handleImage = (e) => {
    Array.from(e.target.files).forEach(file => {
      const reader = new FileReader();
      reader.onload = (ev) => onAddImagen(vehicleId, inc.id, ev.target.result);
      reader.readAsDataURL(file);
    });
    e.target.value = "";
  };

  return (
    <>
      <Lightbox src={lightbox} onClose={() => setLightbox(null)} />
      <div style={{ background:"#0f172a",borderRadius:10,marginBottom:8,overflow:"hidden",border:`1px solid ${inc.resuelta?"#1e3a2e":"#2d1f0e"}` }}>
        <div style={{ display:"flex",alignItems:"center",gap:10,padding:"10px 12px" }}>
          <div onClick={() => onToggle(vehicleId, inc.id)} style={{ width:22,height:22,borderRadius:6,border:`2px solid ${inc.resuelta?"#22c55e":"#f97316"}`,background:inc.resuelta?"#22c55e":"transparent",cursor:"pointer",flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,fontWeight:700 }}>{inc.resuelta&&"✓"}</div>
          <span style={{ flex:1,fontSize:14,color:inc.resuelta?"#475569":"#e2e8f0",textDecoration:inc.resuelta?"line-through":"none" }}>{inc.texto}</span>
          <div style={{ display:"flex",gap:6,flexShrink:0 }}>
            {inc.notas && <span title="Tiene notas" style={{ fontSize:14 }}>📝</span>}
            {inc.imagenes.length > 0 && <span style={{ fontSize:14 }}>🖼 <span style={{ fontSize:11,color:"#94a3b8" }}>{inc.imagenes.length}</span></span>}
            <button onClick={() => setOpen(o=>!o)} style={{ background:"none",border:"none",color:"#64748b",cursor:"pointer",fontSize:13,padding:"0 2px" }}>{open?"▲":"▼"}</button>
            <button onClick={() => onDelete(vehicleId, inc.id)} style={{ background:"none",border:"none",color:"#475569",cursor:"pointer",fontSize:15,padding:"0 2px" }}>🗑</button>
          </div>
        </div>
        {open && (
          <div style={{ borderTop:"1px solid #1e293b",padding:"12px 12px 14px" }}>
            <div style={{ marginBottom:12 }}>
              <label style={{ fontSize:10,color:"#64748b",textTransform:"uppercase",letterSpacing:1,display:"block",marginBottom:5 }}>📝 Notas del mecánico</label>
              <textarea value={inc.notas} onChange={e=>onUpdateNota(vehicleId,inc.id,e.target.value)} placeholder="Observaciones, piezas, diagnóstico..." rows={3}
                style={{ width:"100%",background:"#1e293b",border:"1px solid #334155",borderRadius:8,padding:"8px 10px",color:"#e2e8f0",fontSize:13,outline:"none",resize:"vertical",fontFamily:"inherit",boxSizing:"border-box" }} />
            </div>
            <div>
              <label style={{ fontSize:10,color:"#64748b",textTransform:"uppercase",letterSpacing:1,display:"block",marginBottom:8 }}>🖼 Imágenes adjuntas</label>
              <div style={{ display:"flex",gap:8,flexWrap:"wrap" }}>
                {inc.imagenes.map((src,idx) => (
                  <div key={idx} style={{ position:"relative" }}>
                    <img src={src} alt={`img-${idx}`} onClick={() => setLightbox(src)} style={{ width:80,height:80,objectFit:"cover",borderRadius:8,cursor:"zoom-in",border:"2px solid #334155" }} />
                    <button onClick={() => onDeleteImagen(vehicleId,inc.id,idx)} style={{ position:"absolute",top:-6,right:-6,background:"#ef4444",border:"none",borderRadius:"50%",width:20,height:20,color:"#fff",fontSize:11,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:700 }}>✕</button>
                  </div>
                ))}
                <div onClick={() => fileRef.current.click()} style={{ width:80,height:80,border:"2px dashed #334155",borderRadius:8,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",cursor:"pointer",color:"#475569",fontSize:12,gap:4 }}>
                  <span style={{ fontSize:22 }}>📎</span><span>Adjuntar</span>
                </div>
                <input ref={fileRef} type="file" accept="image/*" multiple onChange={handleImage} style={{ display:"none" }} />
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

export default function FleetManager() {
  const [vehicles, setVehicles] = useState(initialVehicles);
  const [expanded, setExpanded] = useState(null);
  const [newIncidencia, setNewIncidencia] = useState({});
  const [addingVehicle, setAddingVehicle] = useState(false);
  const [newVehicle, setNewVehicle] = useState({ modelo:"",matricula:"",itv:{fecha:"",estado:"vigente"},ultimoMantenimiento:"",proximoMantenimiento:"",km:"",incidencias:[] });

  const toggleExpand = (id) => setExpanded(expanded===id?null:id);
  const toggleIncidencia = (vId,iId) => setVehicles(p=>p.map(v=>v.id===vId?{...v,incidencias:v.incidencias.map(i=>i.id===iId?{...i,resuelta:!i.resuelta}:i)}:v));
  const addIncidencia = (vId) => { const t=newIncidencia[vId]?.trim(); if(!t) return; setVehicles(p=>p.map(v=>v.id===vId?{...v,incidencias:[...v.incidencias,{id:Date.now(),texto:t,resuelta:false,notas:"",imagenes:[]}]}:v)); setNewIncidencia(p=>({...p,[vId]:""})); };
  const deleteIncidencia = (vId,iId) => setVehicles(p=>p.map(v=>v.id===vId?{...v,incidencias:v.incidencias.filter(i=>i.id!==iId)}:v));
  const updateNota = (vId,iId,notas) => setVehicles(p=>p.map(v=>v.id===vId?{...v,incidencias:v.incidencias.map(i=>i.id===iId?{...i,notas}:i)}:v));
  const addImagen = (vId,iId,src) => setVehicles(p=>p.map(v=>v.id===vId?{...v,incidencias:v.incidencias.map(i=>i.id===iId?{...i,imagenes:[...i.imagenes,src]}:i)}:v));
  const deleteImagen = (vId,iId,idx) => setVehicles(p=>p.map(v=>v.id===vId?{...v,incidencias:v.incidencias.map(i=>i.id===iId?{...i,imagenes:i.imagenes.filter((_,j)=>j!==idx)}:i)}:v));
  const saveVehicle = () => { setVehicles(p=>[...p,{...newVehicle,id:Date.now(),km:parseInt(newVehicle.km)||0}]); setAddingVehicle(false); setNewVehicle({modelo:"",matricula:"",itv:{fecha:"",estado:"vigente"},ultimoMantenimiento:"",proximoMantenimiento:"",km:"",incidencias:[]}); };

  const totalPendientes = vehicles.reduce((a,v)=>a+v.incidencias.filter(i=>!i.resuelta).length,0);
  const itvAlerta = vehicles.filter(v=>diasParaITV(v.itv.fecha)<30).length;

  return (
    <div style={{ minHeight:"100vh",background:"#0f172a",fontFamily:"'Inter','Segoe UI',sans-serif",color:"#e2e8f0",padding:"24px 16px" }}>
      <div style={{ maxWidth:860,margin:"0 auto 28px" }}>
        <div style={{ display:"flex",alignItems:"center",gap:12,marginBottom:20 }}>
          <div style={{ width:40,height:40,background:"#f97316",borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20 }}>🔧</div>
          <div>
            <h1 style={{ margin:0,fontSize:22,fontWeight:700,letterSpacing:"-0.5px",color:"#f1f5f9" }}>Control de Flota</h1>
            <p style={{ margin:0,fontSize:12,color:"#64748b" }}>Gestión de mantenimiento y averías</p>
          </div>
        </div>
        <div style={{ display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:12 }}>
          {[{label:"Vehículos",value:vehicles.length,icon:"🚛",color:"#3b82f6"},{label:"Averías pendientes",value:totalPendientes,icon:"⚠️",color:"#f97316"},{label:"ITV próxima/vencida",value:itvAlerta,icon:"📋",color:"#ef4444"}].map(s=>(
            <div key={s.label} style={{ background:"#1e293b",borderRadius:12,padding:"14px 16px",border:"1px solid #334155" }}>
              <div style={{ fontSize:20,marginBottom:4 }}>{s.icon}</div>
              <div style={{ fontSize:26,fontWeight:700,color:s.color }}>{s.value}</div>
              <div style={{ fontSize:11,color:"#64748b",textTransform:"uppercase",letterSpacing:1 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ maxWidth:860,margin:"0 auto" }}>
        {vehicles.map(v=>{
          const diasITV=diasParaITV(v.itv.fecha), diasMant=diasParaMantenimiento(v.proximoMantenimiento);
          const pendientes=v.incidencias.filter(i=>!i.resuelta).length, resueltas=v.incidencias.filter(i=>i.resuelta).length;
          const isOpen=expanded===v.id;
          return (
            <div key={v.id} style={{ background:"#1e293b",borderRadius:14,border:`1px solid ${isOpen?"#f97316":"#334155"}`,marginBottom:14,overflow:"hidden" }}>
              <div onClick={()=>toggleExpand(v.id)} style={{ display:"flex",alignItems:"center",padding:"16px 18px",cursor:"pointer",gap:14 }}>
                <div style={{ flex:1 }}>
                  <div style={{ display:"flex",alignItems:"center",gap:10,flexWrap:"wrap" }}>
                    <span style={{ fontWeight:700,fontSize:15,color:"#f1f5f9" }}>{v.modelo}</span>
                    <span style={{ background:"#0f172a",border:"1px solid #475569",borderRadius:6,padding:"2px 9px",fontSize:12,fontWeight:600,color:"#94a3b8",letterSpacing:1 }}>{v.matricula}</span>
                  </div>
                  <div style={{ display:"flex",gap:8,marginTop:8,flexWrap:"wrap" }}>
                    <span style={{ background:itvColor(diasITV)+"22",color:itvColor(diasITV),border:`1px solid ${itvColor(diasITV)}44`,borderRadius:6,padding:"2px 9px",fontSize:11,fontWeight:600 }}>ITV {diasITV<0?`Vencida hace ${Math.abs(diasITV)}d`:`en ${diasITV}d`} · {formatDate(v.itv.fecha)}</span>
                    <span style={{ background:mantColor(diasMant)+"22",color:mantColor(diasMant),border:`1px solid ${mantColor(diasMant)}44`,borderRadius:6,padding:"2px 9px",fontSize:11,fontWeight:600 }}>🔩 Mant. {diasMant<0?`vencido hace ${Math.abs(diasMant)}d`:`en ${diasMant}d`}</span>
                    {pendientes>0&&<span style={{ background:"#ef444422",color:"#ef4444",border:"1px solid #ef444444",borderRadius:6,padding:"2px 9px",fontSize:11,fontWeight:600 }}>⚠️ {pendientes} pendiente{pendientes>1?"s":""}</span>}
                    {pendientes===0&&v.incidencias.length>0&&<span style={{ background:"#22c55e22",color:"#22c55e",border:"1px solid #22c55e44",borderRadius:6,padding:"2px 9px",fontSize:11,fontWeight:600 }}>✓ Sin pendientes</span>}
                  </div>
                </div>
                <div style={{ fontSize:18,color:"#475569",transition:"transform 0.2s",transform:isOpen?"rotate(90deg)":"none" }}>▶</div>
              </div>
              {isOpen&&(
                <div style={{ borderTop:"1px solid #334155",padding:"18px 18px 20px" }}>
                  <div style={{ display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:10,marginBottom:20 }}>
                    {[{label:"KM actuales",value:v.km.toLocaleString("es-ES")+" km"},{label:"ITV",value:formatDate(v.itv.fecha)},{label:"Último mantenimiento",value:formatDate(v.ultimoMantenimiento)},{label:"Próximo mantenimiento",value:formatDate(v.proximoMantenimiento)}].map(item=>(
                      <div key={item.label} style={{ background:"#0f172a",borderRadius:8,padding:"10px 14px" }}>
                        <div style={{ fontSize:10,color:"#64748b",textTransform:"uppercase",letterSpacing:1,marginBottom:4 }}>{item.label}</div>
                        <div style={{ fontWeight:600,fontSize:14,color:"#e2e8f0" }}>{item.value}</div>
                      </div>
                    ))}
                  </div>
                  <div>
                    <div style={{ fontSize:12,fontWeight:700,color:"#64748b",textTransform:"uppercase",letterSpacing:1,marginBottom:10 }}>Incidencias / Averías ({resueltas}/{v.incidencias.length} resueltas)</div>
                    {v.incidencias.length===0&&<div style={{ color:"#475569",fontSize:13,marginBottom:12,fontStyle:"italic" }}>Sin incidencias registradas.</div>}
                    {v.incidencias.map(inc=>(
                      <IncidenciaCard key={inc.id} inc={inc} vehicleId={v.id} onToggle={toggleIncidencia} onDelete={deleteIncidencia} onUpdateNota={updateNota} onAddImagen={addImagen} onDeleteImagen={deleteImagen} />
                    ))}
                    <div style={{ display:"flex",gap:8,marginTop:12 }}>
                      <input type="text" placeholder="Añadir avería o incidencia..." value={newIncidencia[v.id]||""} onChange={e=>setNewIncidencia(p=>({...p,[v.id]:e.target.value}))} onKeyDown={e=>e.key==="Enter"&&addIncidencia(v.id)}
                        style={{ flex:1,background:"#0f172a",border:"1px solid #334155",borderRadius:8,padding:"8px 12px",color:"#e2e8f0",fontSize:13,outline:"none" }} />
                      <button onClick={()=>addIncidencia(v.id)} style={{ background:"#f97316",border:"none",borderRadius:8,padding:"8px 16px",color:"#fff",fontWeight:700,cursor:"pointer",fontSize:13 }}>+ Añadir</button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {!addingVehicle?(
          <button onClick={()=>setAddingVehicle(true)} style={{ width:"100%",background:"none",border:"2px dashed #334155",borderRadius:14,padding:"16px",color:"#475569",fontWeight:600,cursor:"pointer",fontSize:14,marginTop:4 }}>+ Añadir vehículo</button>
        ):(
          <div style={{ background:"#1e293b",borderRadius:14,border:"1px solid #f97316",padding:20,marginTop:4 }}>
            <div style={{ fontSize:13,fontWeight:700,color:"#f97316",marginBottom:14 }}>Nuevo vehículo</div>
            <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:10 }}>
              {[{key:"modelo",label:"Modelo",placeholder:"Ford Transit 2.0 TDCi"},{key:"matricula",label:"Matrícula",placeholder:"1234 ABC"},{key:"ultimoMantenimiento",label:"Último mantenimiento",type:"date"},{key:"proximoMantenimiento",label:"Próximo mantenimiento",type:"date"},{key:"km",label:"KM actuales",placeholder:"100000"}].map(f=>(
                <div key={f.key}>
                  <label style={{ fontSize:11,color:"#64748b",textTransform:"uppercase",letterSpacing:1,display:"block",marginBottom:4 }}>{f.label}</label>
                  <input type={f.type||"text"} placeholder={f.placeholder} value={newVehicle[f.key]||""} onChange={e=>setNewVehicle(p=>({...p,[f.key]:e.target.value}))}
                    style={{ width:"100%",background:"#0f172a",border:"1px solid #334155",borderRadius:8,padding:"8px 12px",color:"#e2e8f0",fontSize:13,outline:"none",boxSizing:"border-box" }} />
                </div>
              ))}
              <div>
                <label style={{ fontSize:11,color:"#64748b",textTransform:"uppercase",letterSpacing:1,display:"block",marginBottom:4 }}>Fecha ITV</label>
                <input type="date" value={newVehicle.itv.fecha||""} onChange={e=>setNewVehicle(p=>({...p,itv:{...p.itv,fecha:e.target.value}}))}
                  style={{ width:"100%",background:"#0f172a",border:"1px solid #334155",borderRadius:8,padding:"8px 12px",color:"#e2e8f0",fontSize:13,outline:"none",boxSizing:"border-box" }} />
              </div>
            </div>
            <div style={{ display:"flex",gap:10,marginTop:16 }}>
              <button onClick={saveVehicle} style={{ background:"#f97316",border:"none",borderRadius:8,padding:"10px 20px",color:"#fff",fontWeight:700,cursor:"pointer",fontSize:13 }}>Guardar</button>
              <button onClick={()=>setAddingVehicle(false)} style={{ background:"#334155",border:"none",borderRadius:8,padding:"10px 20px",color:"#94a3b8",fontWeight:600,cursor:"pointer",fontSize:13 }}>Cancelar</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
