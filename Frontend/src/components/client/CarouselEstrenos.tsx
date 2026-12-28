import { useState, useEffect, useCallback, useRef } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import axios from 'axios';
import { baseURL, imageBaseURL } from '../../assets/rutas';

interface Pelicula {
  Id: number;
  Titulo: string;
  Generos?: string;
  Poster?: string;
  FechaEstreno?: string;
}

export default function CarouselEstrenos() {
  const [peliculas, setPeliculas] = useState<Pelicula[]>([]);
  const [canGoPrev, setCanGoPrev] = useState(false);
  const [canGoNext, setCanGoNext] = useState(false);

  const autoplay = useRef(
    Autoplay({
      delay: 10000,             // 10 segundos entre cada avance
      stopOnInteraction: true, //  se apaga al usar flechas o arrastrar
    })
  );

  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      loop: true,          // scroll infinito
      align: 'start',
      slidesToScroll: 1,   // avanza de a 1 película por vez
      duration: 35,        // qué tan suave se desliza (más alto = más lento)
    },
    [autoplay.current]
  );

  // Trae solo las películas con fecha de estreno futura
  useEffect(() => {
    const fetchEstrenos = async () => {
      try {
        const response = await axios.get(`${baseURL}/peliculas`);
        const hoy = new Date();
        const estrenos = response.data.data.filter((peli: Pelicula) => {
          if (!peli.FechaEstreno) return false;
          return new Date(peli.FechaEstreno) > hoy;
        });
        setPeliculas(estrenos);
      } catch (error) {
        console.error('Error al obtener próximos estrenos:', error);
      }
    };
    fetchEstrenos();
  }, []);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setCanGoPrev(emblaApi.canScrollPrev());
    setCanGoNext(emblaApi.canScrollNext());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on('select', onSelect);
    emblaApi.on('reInit', onSelect);
    return () => {
      emblaApi.off('select', onSelect);
      emblaApi.off('reInit', onSelect);
    };
  }, [emblaApi, onSelect]);

  // Recalcula el carrusel cuando llegan las películas del backend
  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.reInit();
  }, [emblaApi, peliculas]);

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  return (
    <section className="w-full max-w-1xl mx-auto px-20 py-10">
      <h2 className="text-2xl font-semibold text-text-main mb-4">
        Próximos Estrenos
      </h2>

      <div className="relative group">
        {/* Flecha izquierda */}
        {canGoPrev && (
          <button
            onClick={scrollPrev}
            className="absolute -left-5 top-1/2 -translate-y-1/2 z-10
                       w-10 h-10 rounded-full
                       bg-secondary/80 hover:bg-primary
                       text-white flex items-center justify-center
                       transition-all duration-200
                       opacity-0 group-hover:opacity-100
                       shadow-lg shadow-black/40 cursor-pointer"
            aria-label="Anterior"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          </button>
        )}

        {/* Zona visible del carrusel (oculta las que quedan afuera) */}        <div className="overflow-hidden" ref={emblaRef}>
          <div className="flex -ml-4">
            {peliculas.map((peli) => (
              <div
                key={peli.Id}
                className="shrink-0 grow-0 min-w-0 basis-1/2 sm:basis-1/3 md:basis-1/4 lg:basis-1/6 pl-4 flex flex-col items-center"
              >
                {peli.Poster && !peli.Poster.includes('null') ? (
                  <img
                    src={`${imageBaseURL}${peli.Poster}`}
                    alt={peli.Titulo}
                    draggable={false}
                    className="rounded-lg shadow-md w-full aspect-2/3 object-cover
                               hover:opacity-80 transition-opacity duration-200
                               border border-transparent select-none"
                  />
                ) : (
                  <div className="w-full aspect-2/3 bg-[#161324] border border-secondary
                                  rounded-lg flex flex-col items-center justify-center text-center p-3">
                    <span className="text-xs text-zinc-400 font-medium">Sin imagen</span>
                  </div>
                )}
                <h3 className="text-center mt-2 text-sm font-medium text-text-main line-clamp-1">
                  {peli.Titulo}
                </h3>
                <p className="text-blue-400 text-xs">
                  {peli.Generos || 'Sin géneros'}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Flecha derecha */}
        {canGoNext && (
          <button
            onClick={scrollNext}
            className="absolute -right-5 top-1/2 -translate-y-1/2 z-10
                       w-10 h-10 rounded-full
                       bg-secondary/80 hover:bg-primary
                       text-white flex items-center justify-center
                       transition-all duration-200
                       opacity-0 group-hover:opacity-100
                       shadow-lg shadow-black/40 cursor-pointer"
            aria-label="Siguiente"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
            </svg>
          </button>
        )}
      </div>
    </section>
  );
}