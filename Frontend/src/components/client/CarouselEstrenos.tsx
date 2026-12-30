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
      stopOnInteraction: true, // se apaga al usar flechas o arrastrar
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

  // trae solo las películas con fecha de estreno futura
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

  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.reInit();
  }, [emblaApi, peliculas]);

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  return (
    <section className="w-full max-w-7xl mx-auto px-8 py-6">
      <div className="rounded-2xl border border-secondary/60 bg-transparent p-6">
        {/* encabezado: titulo a la izquierda y flechas a la derecha */}
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 className="text-2xl font-bold tracking-wide text-text-main">
            Próximos Estrenos
          </h2>

          <div className="flex items-center gap-2">
            <button type="button" onClick={scrollPrev} disabled={!canGoPrev} className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-secondary/60 bg-white/5 text-text-main transition-colors hover:bg-secondary/40 disabled:cursor-not-allowed disabled:opacity-40" aria-label="Anterior">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            </button>

            <button type="button" onClick={scrollNext} disabled={!canGoNext} className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-secondary/60 bg-white/5 text-text-main transition-colors hover:bg-secondary/40 disabled:cursor-not-allowed disabled:opacity-40" aria-label="Siguiente">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        </div>

        {/* zona visible del carrusel (oculta las que quedan afuera) */}
        <div className="overflow-hidden" ref={emblaRef}>
          <div className="flex -ml-4">
            {peliculas.map((peli) => (
              <div
                key={peli.Id}
                className="shrink-0 grow-0 min-w-0 basis-1/3 sm:basis-1/4 md:basis-1/5 lg:basis-1/5 pl-4 flex flex-col items-center"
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
                  {peli.FechaEstreno || 'TBA'}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
