import type { SearchEngine, Song, FetchResponse } from './types'

const BASE_URL = 'https://musicapi.x007.workers.dev'

export async function searchSongs(query: string, engine: SearchEngine = 'gaama'): Promise<Song[]> {
  const res = await fetch(
    `${BASE_URL}/search?q=${encodeURIComponent(query)}&searchEngine=${engine}`,
    { cache: 'no-store' }
  )
  if (!res.ok) throw new Error('Search failed')
  const data = await res.json()
  return data.response ?? []
}

export async function fetchStreamUrl(id: string): Promise<string> {
  const res = await fetch(`${BASE_URL}/fetch?id=${encodeURIComponent(id)}`, {
    cache: 'no-store',
  })
  if (!res.ok) throw new Error('Fetch stream failed')
  const data: FetchResponse = await res.json()
  return data.response
}

export async function fetchLyrics(id: string): Promise<string | null> {
  try {
    const res = await fetch(`${BASE_URL}/lyrics?id=${encodeURIComponent(id)}`, {
      cache: 'no-store',
    })
    if (!res.ok) return null
    const data = await res.json()
    return data.response ?? null
  } catch {
    return null
  }
}

export function isHLS(url: string): boolean {
  return url.includes('.m3u8')
}
