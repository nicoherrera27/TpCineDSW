import {Router} from 'express';
import {sanitizePeliculaInput, getPeliculas,createPelicula, getPelicula, updatePelicula, deletePelicula} from './pelicula.controller';
import {buscarTMDBPeliculas} from "../../lib/tmdb";

export const peliculaRouter = Router();

peliculaRouter.get('/', getPeliculas);
peliculaRouter.get('/:query', getPelicula);
peliculaRouter.post('/:tmdbId', createPelicula);
peliculaRouter.put('/:id', sanitizePeliculaInput, updatePelicula);
peliculaRouter.delete('/:id', deletePelicula);