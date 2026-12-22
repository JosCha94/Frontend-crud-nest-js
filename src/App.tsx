import { useEffect, useState, type CSSProperties, type SyntheticEvent } from 'react';

const API_URL = 'http://localhost:3000/servicios';

interface Servicio {
  id: number;
  nombre: string;
  descripcion: string;
}

export default function App() {
  const [servicios, setServicios] = useState<Servicio[]>([]);
  const [cargando, setCargando] = useState<boolean>(true);
  const [nombre, setNombre] = useState<string>('');
  const [descripcion, setDescripcion] = useState<string>('');
  // null = modo crear; con número = estamos editando ese servicio en el formulario
  const [editandoId, setEditandoId] = useState<number | null>(null);

  /** Pide la lista actual al backend (GET /servicios) y actualiza la UI */
  async function cargarServicios() {
    try {
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setServicios(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error conectando con NestJS:', error);
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargarServicios();
  }, []);

  /** Vacía el formulario y sale del modo edición */
  function limpiarFormulario() {
    setNombre('');
    setDescripcion('');
    setEditandoId(null);
  }

  /** Crea (POST) o actualiza (PATCH) según haya un id en edición */
  async function guardarServicio(e: SyntheticEvent) {
    e.preventDefault();
    if (!nombre.trim() || !descripcion.trim()) return;

    const cuerpo = { nombre: nombre.trim(), descripcion: descripcion.trim() };

    try {
      const esEdicion = editandoId !== null;
      const res = await fetch(esEdicion ? `${API_URL}/${editandoId}` : API_URL, {
        method: esEdicion ? 'PATCH' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer token_porcambiar',
        },
        body: JSON.stringify(cuerpo),
      });

      if (res.ok) {
        limpiarFormulario();
        cargarServicios();
      } else {
        console.error('Error al guardar:', await res.text());
      }
    } catch (error) {
      console.error('Error al guardar servicio:', error);
    }
  }

  /** Rellena el formulario con los datos del servicio para editarlo */
  function comenzarEdicion(servicio: Servicio) {
    setEditandoId(servicio.id);
    setNombre(servicio.nombre);
    setDescripcion(servicio.descripcion);
    document.getElementById('formulario-servicio')?.scrollIntoView({ behavior: 'smooth' });
  }

  /** Elimina un servicio en el backend (DELETE /servicios/:id) tras confirmar */
  async function borrarServicio(id: number) {
    if (!window.confirm('¿Eliminar este servicio? Esta acción no se puede deshacer.')) return;

    try {
      const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      if (res.ok) {
        if (editandoId === id) limpiarFormulario();
        cargarServicios();
      } else {
        console.error('Error al borrar:', await res.text());
      }
    } catch (error) {
      console.error('Error al borrar servicio:', error);
    }
  }

  if (cargando) return <p style={{ padding: '2rem' }}>Cargando servicios desde NestJS...</p>;

  const estiloBotonSecundario: CSSProperties = {
    padding: '0.45rem 0.85rem',
    border: '1px solid #cbd5e1',
    borderRadius: '6px',
    background: '#fff',
    cursor: 'pointer',
    fontSize: '0.9rem',
  };

  const estiloBotonPeligro: CSSProperties = {
    ...estiloBotonSecundario,
    borderColor: '#fecaca',
    color: '#b91c1c',
    background: '#fef2f2',
  };

  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', maxWidth: '900px', margin: '0 auto', padding: '2rem' }}>
      <header style={{ textAlign: 'center', padding: '3.5rem 1rem', background: '#1e1e2f', color: '#fff', borderRadius: '12px' }}>
        <h1 style={{ fontSize: '2.4rem', marginBottom: '0.8rem' }}>Soluciones Digitales con NestJS + React</h1>
        <p style={{ fontSize: '1.1rem', color: '#cbd5e1', marginBottom: '1.8rem' }}>
          Arquitectura modular en el backend y tipado estricto en el frontend.
        </p>
        <a href="#servicios" style={{ padding: '0.8rem 1.5rem', background: '#e0234e', color: '#fff', textDecoration: 'none', borderRadius: '6px', fontWeight: 'bold' }}>
          Ver Servicios
        </a>
      </header>

      {/* Formulario: alta nueva o actualización si editandoId tiene valor */}
      <section
        id="formulario-servicio"
        style={{ marginTop: '2.5rem', padding: '1.5rem', border: '1px solid #ddd', borderRadius: '8px', background: '#f9fafb' }}
      >
        <h3 style={{ marginTop: 0 }}>
          {editandoId !== null ? `Editar servicio #${editandoId}` : 'Agregar servicio'}
        </h3>
        <form onSubmit={guardarServicio} style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
          <input
            type="text"
            placeholder="Título del servicio"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            required
            style={{ padding: '0.7rem', borderRadius: '6px', border: '1px solid #ccc' }}
          />
          <input
            type="text"
            placeholder="Descripción breve"
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            required
            style={{ padding: '0.7rem', borderRadius: '6px', border: '1px solid #ccc' }}
          />
          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <button
              type="submit"
              style={{ padding: '0.7rem 1.2rem', background: '#e0234e', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}
            >
              {editandoId !== null ? 'Guardar cambios' : 'Guardar en Backend'}
            </button>
            {/* Solo visible al editar: descarta cambios sin llamar al API */}
            {editandoId !== null && (
              <button type="button" onClick={limpiarFormulario} style={estiloBotonSecundario}>
                Cancelar edición
              </button>
            )}
          </div>
        </form>
      </section>

      {/* Lista de servicios con acciones Editar / Borrar por tarjeta */}
      <section id="servicios" style={{ marginTop: '2.5rem' }}>
        <h2>Nuestros Servicios ({servicios.length})</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginTop: '1rem' }}>
          {servicios.map((servicio) => (
            <article key={servicio.id} style={{ border: '1px solid #e2e8f0', padding: '1.5rem', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.04)' }}>
              <h3 style={{ marginTop: 0, color: '#e0234e' }}>{servicio.nombre}</h3>
              <p style={{ color: '#475569', marginBottom: '1rem' }}>{servicio.descripcion}</p>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <button type="button" onClick={() => comenzarEdicion(servicio)} style={estiloBotonSecundario}>
                  Editar
                </button>
                <button type="button" onClick={() => borrarServicio(servicio.id)} style={estiloBotonPeligro}>
                  Borrar
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}