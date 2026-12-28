import { useState, useEffect } from 'react';
import axios from 'axios';
import { baseURL, imageBaseURL } from '../../assets/rutas';

interface Pelicula {
  Id: number;
  TmdbId: number;
  Titulo: string;
  Generos: string;
  Sinopsis: string | null;
  FechaEstreno: string | null;
  Poster: string | null;
  FechaAlta: string;
}

// Si el poster ya tiene la url completa la usa directo, si no le agrega la base
function obtenerUrlPoster(poster: string | null) {
  if (!poster || poster.includes('null')) return null;
  return poster.startsWith('http') ? poster : `${imageBaseURL}${poster}`;
}

export default function Listado() {
  const [peliculas, setPeliculas] = useState<Pelicula[]>([]);
  const [cargando, setCargando] = useState(true);

  // Película que se está editando (null cuando la ventana está cerrada)
  const [editando, setEditando] = useState<Pelicula | null>(null);
  const [form, setForm] = useState({
    TmdbId: '',
    Titulo: '',
    Generos: '',
    FechaEstreno: '',
    Poster: '',
    Sinopsis: '',
  });

  // Trae todas las películas cargadas en la base
  useEffect(() => {
    const cargarPeliculas = async () => {
      try {
        const response = await axios.get(`${baseURL}/peliculas`);
        setPeliculas(response.data.data);
      } catch (error) {
        console.error('Error al cargar películas:', error);
      } finally {
        setCargando(false);
      }
    };
    cargarPeliculas();
  }, []);

  // Abre la ventana de edición con los datos actuales de la película
  const abrirEdicion = (peli: Pelicula) => {
    setEditando(peli);
    setForm({
      TmdbId: String(peli.TmdbId),
      Titulo: peli.Titulo,
      Generos: peli.Generos || '',
      FechaEstreno: peli.FechaEstreno || '',
      Poster: peli.Poster || '',
      Sinopsis: peli.Sinopsis || '',
    });
  };

  const cerrarEdicion = () => {
    setEditando(null);
  };

  // Guarda los cambios y actualiza la película en pantalla
  const handleGuardar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editando) return;

    try {
      const response = await axios.put(`${baseURL}/peliculas/${editando.Id}`, {
        ...form,
        TmdbId: Number(form.TmdbId),
      });
      const actualizada: Pelicula = response.data.data;

      setPeliculas((prev) =>
        prev.map((p) => (p.Id === actualizada.Id ? actualizada : p))
      );
      cerrarEdicion();
    } catch (error) {
      alert('Error al guardar los cambios');
      console.error('Error al actualizar película:', error);
    }
  };

  // Elimina la película y la saca de la lista
  const handleEliminar = async (peli: Pelicula) => {
    if (!window.confirm('¿Seguro que querés eliminar esta película?')) return    
    try {
      await axios.delete(`${baseURL}/peliculas/${peli.Id}`);
      setPeliculas((prev) => prev.filter((p) => p.Id !== peli.Id));
    } catch (error) {
      alert('Error al eliminar la película (puede tener funciones cargadas)');
      console.error('Error al eliminar película:', error);
    }
  };

  return (
    <div className="flex flex-col gap-4 w-full max-w-1xl mx-auto px-20 pb-10">
      <h1 className="text-3xl font-bold pt-6">Películas cargadas</h1>

      {cargando && <p className="text-zinc-400 text-sm">Cargando películas...</p>}

      {!cargando && peliculas.length === 0 && (
        <p className="text-zinc-400 text-sm">No hay películas cargadas.</p>
      )}

      {/* Grilla igual a la de Cartelera */}
      {peliculas.length > 0 && (
        <div className="grid grid-cols-6 gap-4 mt-4">
          {peliculas.map((peli) => {
            const urlPoster = obtenerUrlPoster(peli.Poster);
            return (
              <div key={peli.Id} className="flex flex-col items-center">
                {urlPoster ? (
                  <img
                    src={urlPoster}
                    alt={peli.Titulo}
                    className="rounded-lg shadow-md w-full aspect-2/3 object-cover hover:opacity-80 transition-opacity"
                  />
                ) : (
                  <div className="w-full aspect-2/3 bg-[#161324] border border-secondary rounded-lg flex flex-col items-center justify-center text-center p-3 hover:border-purple-500/50 transition-colors">
                    <span className="text-xs text-zinc-400 font-medium">No contiene imagen</span>
                  </div>
                )}

                <h2 className="text-center mt-2 text-sm font-medium">{peli.Titulo}</h2>

                {peli.Generos ? (
                  <p className="text-blue-400 text-xs text-center">{peli.Generos}</p>
                ) : (
                  <p className="text-blue-400 text-xs">Sin generos</p>
                )}

                {peli.FechaEstreno && (
                  <p className="text-gray-400 text-xs">Estreno: {peli.FechaEstreno}</p>
                )}

                {peli.Sinopsis ? (
                  <p className="text-gray-300 text-xs line-clamp-4">{peli.Sinopsis}</p>
                ) : (
                  <p className="text-gray-300 text-xs line-clamp-4">Sin sinopsis</p>
                )}

                {/* Botones abajo de la sinopsis */}
                <div className="flex gap-2 w-full mt-auto pt-3">
                  <button
                    onClick={() => abrirEdicion(peli)}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium py-1.5 rounded-md transition-colors cursor-pointer"
                  >
                    Editar
                  </button>
                  <button
                    onClick={() => handleEliminar(peli)}
                    className="flex-1 bg-red-600 hover:bg-red-700 text-white text-xs font-medium py-1.5 rounded-md transition-colors cursor-pointer"
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Ventana emergente para editar todos los atributos */}
      {editando && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={cerrarEdicion}
        >
          <form
            onSubmit={handleGuardar}
            onClick={(e) => e.stopPropagation()} // evita cerrar al tocar adentro
            className="w-full max-w-2xl bg-[#130f24] border border-secondary rounded-xl p-10 flex flex-col gap-5 shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-text-main">Editar película</h2>
              <span className="text-xs text-zinc-400">
                ID: {editando.Id} · Alta: {new Date(editando.FechaAlta).toLocaleDateString()}
              </span>
            </div>

            <label className="flex flex-col gap-1 text-xs text-zinc-300">
              Título
              <input
                type="text"
                required
                value={form.Titulo}
                onChange={(e) => setForm({ ...form, Titulo: e.target.value })}
                className="p-2 bg-[#161324] border border-secondary rounded-lg text-sm text-text-main focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </label>

            <label className="flex flex-col gap-1 text-xs text-zinc-300">
              Géneros
              <input
                type="text"
                value={form.Generos}
                onChange={(e) => setForm({ ...form, Generos: e.target.value })}
                className="p-2 bg-[#161324] border border-secondary rounded-lg text-sm text-text-main focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </label>

            <label className="flex flex-col gap-1 text-xs text-zinc-300">
              Fecha de estreno
              <input
                type="date"
                value={form.FechaEstreno}
                onChange={(e) => setForm({ ...form, FechaEstreno: e.target.value })}
                className="p-2 bg-[#161324] border border-secondary rounded-lg text-sm text-text-main focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </label>

            <label className="flex flex-col gap-1 text-xs text-zinc-300">
              Poster (ruta o URL)
              <input
                type="text"
                value={form.Poster}
                onChange={(e) => setForm({ ...form, Poster: e.target.value })}
                className="p-2 bg-[#161324] border border-secondary rounded-lg text-sm text-text-main focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </label>

            <label className="flex flex-col gap-1 text-xs text-zinc-300">
              Sinopsis
              <textarea
                rows={4}
                value={form.Sinopsis}
                onChange={(e) => setForm({ ...form, Sinopsis: e.target.value })}
                className="p-2 bg-[#161324] border border-secondary rounded-lg text-sm text-text-main resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={cerrarEdicion}
                className="px-4 py-2 rounded-lg text-sm border border-secondary hover:bg-secondary/40 text-text-main transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg text-sm bg-blue-600 hover:bg-blue-700 text-white font-medium transition-colors cursor-pointer"
              >
                Guardar cambios
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}