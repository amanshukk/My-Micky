'use client'

import { useRef, useState, useCallback, useEffect } from 'react'
import { fetchStreamUrl, isHLS } from '@/lib/api'
import type { Song } from '@/lib/types'

export function usePlayer() {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const hlsRef = useRef<any>(null)
  const progressRef = useRef<HTMLDivElement>(null)

  const [song, setSong] = useState<Song | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [duration, setDuration] = useState(0)
  const [currentTime, setCurrentTime] = useState(0)
  const [volume, setVolumeState] = useState(0.8)
  const [isMuted, setIsMuted] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [queue, setQueue] = useState<Song[]>([])
  const [queueIndex, setQueueIndex] = useState(0)

  // Init audio element once
  useEffect(() => {
    const audio = new Audio()
    audio.preload = 'metadata'
    audio.volume = 0.8

    audio.addEventListener('timeupdate', () => setCurrentTime(audio.currentTime))
    audio.addEventListener('durationchange', () => setDuration(audio.duration || 0))
    audio.addEventListener('ended', () => {
      setIsPlaying(false)
      setCurrentTime(0)
    })
    audio.addEventListener('play', () => setIsPlaying(true))
    audio.addEventListener('pause', () => setIsPlaying(false))
    audio.addEventListener('waiting', () => setIsLoading(true))
    audio.addEventListener('canplay', () => setIsLoading(false))
    audio.addEventListener('error', () => {
      setError('Playback error — try another song')
      setIsLoading(false)
      setIsPlaying(false)
    })

    audioRef.current = audio
    return () => { audio.src = ''; audio.remove() }
  }, [])

  const loadAndPlay = useCallback(async (s: Song, songQueue?: Song[], idx?: number) => {
    if (!audioRef.current) return
    setError(null)
    setIsLoading(true)
    setSong(s)
    if (songQueue) { setQueue(songQueue); setQueueIndex(idx ?? 0) }

    // Destroy previous HLS
    if (hlsRef.current) {
      hlsRef.current.destroy()
      hlsRef.current = null
    }

    try {
      const url = await fetchStreamUrl(s.id)

      if (isHLS(url)) {
        // Dynamically import HLS.js
        const Hls = (await import('hls.js')).default
        if (Hls.isSupported()) {
          const hls = new Hls({ enableWorker: false })
          hls.loadSource(url)
          hls.attachMedia(audioRef.current)
          hls.on(Hls.Events.MANIFEST_PARSED, () => {
            audioRef.current?.play()
          })
          hls.on(Hls.Events.ERROR, (_: any, data: any) => {
            if (data.fatal) {
              setError('Stream error — try another song')
              setIsLoading(false)
            }
          })
          hlsRef.current = hls
        } else if (audioRef.current.canPlayType('application/vnd.apple.mpegurl')) {
          // Native HLS (Safari)
          audioRef.current.src = url
          await audioRef.current.play()
        }
      } else {
        // Direct mp3 / other
        audioRef.current.src = url
        await audioRef.current.play()
      }
    } catch (e) {
      setError('Could not load track — try another song')
      setIsLoading(false)
    }
  }, [])

  const togglePlay = useCallback(() => {
    if (!audioRef.current || !song) return
    if (isPlaying) {
      audioRef.current.pause()
    } else {
      audioRef.current.play()
    }
  }, [isPlaying, song])

  const seek = useCallback((time: number) => {
    if (!audioRef.current) return
    audioRef.current.currentTime = time
    setCurrentTime(time)
  }, [])

  const seekByPercent = useCallback((pct: number) => {
    seek(pct * duration)
  }, [seek, duration])

  const setVolume = useCallback((v: number) => {
    if (!audioRef.current) return
    const clamped = Math.max(0, Math.min(1, v))
    audioRef.current.volume = clamped
    setVolumeState(clamped)
    if (clamped > 0) setIsMuted(false)
  }, [])

  const toggleMute = useCallback(() => {
    if (!audioRef.current) return
    const next = !isMuted
    audioRef.current.muted = next
    setIsMuted(next)
  }, [isMuted])

  const playNext = useCallback(() => {
    if (queue.length === 0) return
    const next = (queueIndex + 1) % queue.length
    setQueueIndex(next)
    loadAndPlay(queue[next], queue, next)
  }, [queue, queueIndex, loadAndPlay])

  const playPrev = useCallback(() => {
    if (queue.length === 0) return
    if (currentTime > 3) { seek(0); return }
    const prev = (queueIndex - 1 + queue.length) % queue.length
    setQueueIndex(prev)
    loadAndPlay(queue[prev], queue, prev)
  }, [queue, queueIndex, currentTime, seek, loadAndPlay])

  return {
    song, isPlaying, isLoading, duration, currentTime,
    volume, isMuted, error, queue, queueIndex,
    loadAndPlay, togglePlay, seek, seekByPercent,
    setVolume, toggleMute, playNext, playPrev,
  }
}
