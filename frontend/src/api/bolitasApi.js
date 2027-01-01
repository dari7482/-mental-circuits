const API_URL = 'http://localhost:3001/api/bolitas';

export const obtenerBolitas = async () => {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error('Error al obtener las bolitas');
    return res.json();


};

export const crearBolita = async (datosBolitas) => {
    const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(datosBolita),
    });
    if (!res.ok) throw new Error('Error al guardar la bolita');
    return res.json();

};

export const eliminarBolita = async (id) => {
    const res = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
    });
    if (!res.ok) throw new Error('Error al eliminar la bolita');
    return res.json();


}

export const actualizarBolita = async (id, datosActualizados) => {
    const res = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(datosActualizados),
    });
    if (!res.ok) throw new Error('Error al actualizar la bolita');
    return res.json();
};