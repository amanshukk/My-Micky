export type SearchEngine = 'gaama' | 'seevn' | 'hunjama' | 'mtmusic' | 'wunk'

export interface Song {
  id: string
  title: string
  img: string
}

export interface SearchResponse {
  response: Song[]
}

export interface FetchResponse {
  response: string // stream URL (.m3u8 or .mp3)
}

export interface PlayerState {
  song: Song | null
  streamUrl: string | null
  isPlaying: boolean
  isLoading: boolean
  duration: number
  currentTime: number
  volume: number
  isMuted: boolean
}
