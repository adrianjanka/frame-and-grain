import { loadPublishedFilmstocks } from '~/server/utils/filmstocks'
import type { Filmstock } from '~/types/filmstock'
import type { FilmstockSource } from '~/server/utils/filmstocks'

interface FilmstocksResponse {
  data: Filmstock[]
  source: FilmstockSource
}

export default defineEventHandler(async (): Promise<FilmstocksResponse> => {
  return loadPublishedFilmstocks()
})
