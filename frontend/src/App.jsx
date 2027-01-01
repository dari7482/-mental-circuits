import { useState, useEffect } from 'react';
import { PLANILLAS } from './data/planillasConfig';
import { PlanillaCircuito } from './components/PlanillaCircuito'
import { obtenerBolitas, crearBolita, eliminarBolita } from './api/bolitasApi';

const ESTADO_INICIAL_BOLITA = {
  general: {},
  subsistemaPercepcion: {},
  subsistemaMemoria: {},
  subsistemaPensamientos: {},
  subsistemaDisparadores: {},
  subsistemaDominante: '',
  activoFreno: false,
};

export default function App() {
  const [pestanaActiva, setPestanaActiva] = useState('general');
  const [bolitaActual, setBolitaActual] = useState(ESTADO_INICIAL_BOLITA);
  const [historial, setHistorial] = useState([]);
  const [mensaje, setMensaje] = useState('');
  const [guardando, setGuardando] = useState(false);

  // Cargar historial desde MongoDB Atlas al abrir la app
  useEffect(() => {
    cargarHistorial();
  }, []);

  const cargarHistorial = async () => {
    try {
      const data = await obtenerBolitas();
      setHistorial(data);
    } catch (error) {
      setMensaje('No se pudo conectar con el servidor backend (puerto 3001).');
    }
  };

  const manejarCambioCampo = (seccion, campo, valor) => {
    setBolitaActual((prev) => ({
      ...prev,
      [seccion]: {
        ...prev[seccion],
        [campo]: valor,
      },
    }));
  };

  const manejarGuardar = async (e) => {
    e.preventDefault();
    if (!bolitaActual.general.entrada || !bolitaActual.general.salida) {
      setMensaje('Completá al menos la Entrada y la Salida del Mapa General antes de guardar.');
      return;
    }

    try {
      setGuardando(true);
      await crearBolita(bolitaActual);
      setMensaje('¡Bolita guardada en MongoDB Atlas con éxito!');
      setBolitaActual(ESTADO_INICIAL_BOLITA);
      await cargarHistorial();
    } catch (error) {
      setMensaje('Error al guardar la bolita en el servidor.');
    } finally {
      setGuardando(false);
    }
  };

  const manejarEliminar = async (id) => {
    if (!window.confirm('¿Eliminar este registro de MongoDB?')) return;
    try {
      await eliminarBolita(id);
      setMensaje('Registro eliminado.');
      await cargarHistorial();
    } catch (error) {
      setMensaje('Error al eliminar el registro.');
    }
  };

  const planillaSeleccionada = PLANILLAS.find((p) => p.id === pestanaActiva);

  return (
    <div className="app-container">
      <header className="app-header">
        <div>
          <h1>Mapa Mental &amp; Circuitos</h1>
          <p>React + Express + MongoDB Atlas</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            type="button"
            className="btn"
            onClick={() => setBolitaActual(ESTADO_INICIAL_BOLITA)}
          >
            Nueva Bolita
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={manejarGuardar}
            disabled={guardando}
          >
            {guardando ? 'Guardando...' : 'Guardar en MongoDB'}
          </button>
        </div>
      </header>

      {mensaje && (
        <div className="status-banner">
          {mensaje}{' '}
          <button
            type="button"
            onClick={() => setMensaje('')}
            style={{ marginLeft: '10px', cursor: 'pointer' }}
          >
            [X]
          </button>
        </div>
      )}

      {/* Barra de Pestañas */}
      <nav className="tabs-bar">
        {PLANILLAS.map((p) => (
          <button
            key={p.id}
            type="button"
            className={`btn tab-btn ${pestanaActiva === p.id ? 'active' : ''}`}
            onClick={() => setPestanaActiva(p.id)}
          >
            {p.tab}
          </button>
        ))}
        <button
          type="button"
          className={`btn tab-btn ${pestanaActiva === 'historial' ? 'active' : ''}`}
          onClick={() => setPestanaActiva('historial')}
        >
          6. Bitácora ({historial.length})
        </button>
      </nav>

      {/* Vista de Planillas (1 a 5) */}
      {planillaSeleccionada && (
        <>
          <PlanillaCircuito
            planilla={planillaSeleccionada}
            datosSeccion={bolitaActual[planillaSeleccionada.id] || {}}
            onChangeCampo={manejarCambioCampo}
          />

          <div className="meta-bar">
            <div style={{ flex: '1 1 240px' }}>
              <label htmlFor="subsistemaDominante">Subsistema dominante:</label>
              <select
                id="subsistemaDominante"
                value={bolitaActual.subsistemaDominante}
                onChange={(e) =>
                  setBolitaActual({ ...bolitaActual, subsistemaDominante: e.target.value })
                }
              >
                <option value="">-- Seleccionar --</option>
                <option value="Percepción">Percepción</option>
                <option value="Memoria">Memoria / Hábito</option>
                <option value="Pensamiento">Pensamiento / Interpretación</option>
                <option value="Impulso">Disparadores / Impulso</option>
              </select>
            </div>

            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={bolitaActual.activoFreno}
                onChange={(e) =>
                  setBolitaActual({ ...bolitaActual, activoFreno: e.target.checked })
                }
              />
              ¿Activé freno o desvío antes de la recompensa?
            </label>
          </div>
        </>
      )}

      {/* Vista de Bitácora / Historial en MongoDB (Pestaña 6) */}
      {pestanaActiva === 'historial' && (
        <div>
          <h2 style={{ textAlign: 'center', marginTop: 0 }}>
            BITÁCORA DE CIRCUITOS GUARDADOS
          </h2>
          {historial.length === 0 ? (
            <p style={{ textAlign: 'center', color: '#555' }}>
              Todavía no hay bolitas guardadas en la base de datos.
            </p>
          ) : (
            <div style={{ overflowX: 'auto', border: '2px solid #111' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '700px' }}>
                <thead>
                  <tr style={{ background: '#111', color: '#fff', fontSize: '0.8rem' }}>
                    <th style={{ padding: '10px', textAlign: 'left' }}>Fecha</th>
                    <th style={{ padding: '10px', textAlign: 'left' }}>Entrada / Estímulo</th>
                    <th style={{ padding: '10px', textAlign: 'left' }}>Subsistema</th>
                    <th style={{ padding: '10px', textAlign: 'left' }}>¿Freno?</th>
                    <th style={{ padding: '10px', textAlign: 'left' }}>Salida / Resultado</th>
                    <th style={{ padding: '10px', textAlign: 'center' }}>Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {historial.map((item) => (
                    <tr key={item._id} style={{ borderBottom: '1.5px solid #111' }}>
                      <td style={{ padding: '10px', fontSize: '0.8rem' }}>
                        {new Date(item.createdAt).toLocaleDateString('es-AR')}
                      </td>
                      <td style={{ padding: '10px' }}>{item.general?.entrada}</td>
                      <td style={{ padding: '10px' }}>{item.subsistemaDominante || '-'}</td>
                      <td style={{ padding: '10px' }}>{item.activoFreno ? 'Sí' : 'No'}</td>
                      <td style={{ padding: '10px' }}>{item.general?.salida}</td>
                      <td style={{ padding: '10px', textAlign: 'center' }}>
                        <button
                          type="button"
                          className="btn"
                          onClick={() => manejarEliminar(item._id)}
                        >
                          Borrar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
