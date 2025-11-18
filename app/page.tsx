'use client'

import { useState, useEffect } from 'react'
import { ComparisonView } from '@/components/Rating/ComparisonView'
import { Celebrity } from '@/types'
import Link from 'next/link'
import { getTotalCelebrityCount } from '@/lib/celebrities'

export default function Home() {
  const [voteCount, setVoteCount] = useState(0)
  const [totalCelebrities, setTotalCelebrities] = useState<number | null>(null)

  const handleVote = async (winner: Celebrity, loser: Celebrity) => {
    try {
      const voterId = typeof window !== 'undefined' 
        ? localStorage.getItem('voterId') || `anon_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
        : `anon_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

      if (typeof window !== 'undefined') {
        localStorage.setItem('voterId', voterId)
      }

      const response = await fetch('/api/vote', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          winnerId: winner.id,
          loserId: loser.id,
          voterId,
        }),
      })

      if (response.ok) {
        setVoteCount(prev => prev + 1)
      }
    } catch (error) {
      console.error('Error voting:', error)
    }
  }

  useEffect(() => {
    const loadCount = async () => {
      const count = await getTotalCelebrityCount()
      setTotalCelebrities(count)
    }
    loadCount()
  }, [])

  return (
    <main className="min-h-screen py-4 sm:py-6 md:py-8 lg:py-16">
      {/* Header */}
      <header className="container mx-auto px-4 sm:px-6 mb-6 sm:mb-8">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 mb-4 sm:mb-6">
          <div className="flex-1">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-2 bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent leading-tight">
              Rate Our Celebrities
            </h1>
            <p className="text-gray-400 text-sm sm:text-base">Compare your favorites and see who's most popular</p>
          </div>
          <nav className="flex items-center gap-3 shrink-0">
            <Link 
              href="/leaderboard"
              className="px-4 py-2.5 sm:px-5 sm:py-3 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-100 transition-all duration-200 text-sm sm:text-base font-medium shadow-sm hover:shadow-md active:scale-95"
            >
              Leaderboard
            </Link>
          </nav>
        </div>
      </header>

      {/* Vote Counter - Small indicator */}
      {voteCount > 0 && (
        <div className="container mx-auto px-4 sm:px-6 mb-2 sm:mb-3 text-center">
          <div className="inline-flex items-center justify-center px-2.5 sm:px-3 py-1 sm:py-1.5 bg-indigo-500/10 border border-indigo-500/30 rounded-lg backdrop-blur-sm leading-none">
            <span className="text-[10px] sm:text-xs font-medium text-indigo-300 leading-none">
              <span className="font-bold text-indigo-400">{voteCount}</span> {voteCount === 1 ? 'vote' : 'votes'}
            </span>
          </div>
        </div>
      )}

      {/* Main Comparison */}
      <ComparisonView onVote={handleVote} />

      {/* Footer */}
      <footer className="container mx-auto px-4 sm:px-6 mt-12 sm:mt-16 pb-8 text-center text-gray-400 text-xs sm:text-sm">
        <p>
          Rate your favorites from {totalCelebrities !== null ? totalCelebrities.toLocaleString() : '3,882'} {totalCelebrities === 1 ? 'celebrity' : 'celebrities'}
        </p>
      </footer>
    </main>
  )
}
