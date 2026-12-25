import { useEffect, useLayoutEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { goTo } from './goTo'

/** Title, description and scroll place of an inner page. */
export function usePage(title: string, description: string) {
  const { hash } = useLocation()
  useLayoutEffect(() => {
    document.title = `${title}, Jems Optical`
    document.querySelector('meta[name="description"]')?.setAttribute('content', description)
    if (!location.hash) scrollTo(0, 0)
  }, [title, description])
  useEffect(() => {
    if (!hash) return
    const wait = setTimeout(() => goTo(hash.slice(1), true), 60)
    return () => clearTimeout(wait)
  }, [hash])
}
