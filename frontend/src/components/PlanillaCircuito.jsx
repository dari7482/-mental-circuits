export function PlanillaCircuito({ planilla, datosSeccion, onChangeCampo }) {
    return (
        <div className="circuit-layout">
            <div style={{ textAlign: 'center', marginBottom: '12px' }}>
                <h2 style={{ margin: 0, fontSize: '1.25rem' }}>{planilla.titulo}</h2>
                <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: '#555' }}>
                    {planilla.subtitulo}
                </p>
            </div>

            {/* Tubería de Entrada */}
            <div className="node-box">
                <label htmlFor={`${planilla.id}-${planilla.entrada.campo}`}>
                    ▼ {planilla.entrada.label}
                </label>
                <span className="hint">{planilla.entrada.hint}</span>
                <textarea
                    id={`${planilla.id}-${planilla.entrada.campo}`}
                    rows="2"
                    value={datosSeccion[planilla.entrada.campo] || ''}
                    onChange={(e) => onChangeCampo(planilla.id, planilla.entrada.campo, e.target.value)}
                />
            </div>

            <div className="pipe">║<br />▼</div>

            {/* Cámaras Internas Conectadas */}
            <div className="chambers-frame">
                <span className="frame-tag">{planilla.marco}</span>
                <div className="chambers-grid">
                    {planilla.camaras.map((camara) => (
                        <div key={camara.campo} className="chamber-card">
                            <span className="chamber-badge">{camara.codigo}</span>
                            <label htmlFor={`${planilla.id}-${camara.campo}`}>
                                {camara.label}
                            </label>
                            <span className="hint">{camara.hint}</span>
                            <textarea
                                id={`${planilla.id}-${camara.campo}`}
                                rows="3"
                                value={datosSeccion[camara.campo] || ''}
                                onChange={(e) => onChangeCampo(planilla.id, camara.campo, e.target.value)}
                            />
                        </div>
                    ))}
                </div>
            </div>

            <div className="pipe">║<br />▼</div>

            {/* Tubería de Salida */}
            <div className="node-box">
                <label htmlFor={`${planilla.id}-${planilla.salida.campo}`}>
                    ▼ {planilla.salida.label}
                </label>
                <span className="hint">{planilla.salida.hint}</span>
                <textarea
                    id={`${planilla.id}-${planilla.salida.campo}`}
                    rows="2"
                    value={datosSeccion[planilla.salida.campo] || ''}
                    onChange={(e) => onChangeCampo(planilla.id, planilla.salida.campo, e.target.value)}
                />
            </div>
        </div>
    );
}
