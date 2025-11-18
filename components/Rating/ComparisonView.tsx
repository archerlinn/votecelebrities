'use client'

import { useState, useEffect } from 'react'
import { CelebrityCard } from '@/components/ui/CelebrityCard'
import { Celebrity } from '@/types'
import { getRandomCelebrities, getCelebrities } from '@/lib/celebrities'
import { VoteButton } from './VoteButton'

interface ComparisonViewProps {
  onVote: (winner: Celebrity, loser: Celebrity) => void
  category?: string
}

export function ComparisonView({ onVote, category }: ComparisonViewProps) {
  const [celeb1, setCeleb1] = useState<Celebrity | null>(null)
  const [celeb2, setCeleb2] = useState<Celebrity | null>(null)
  const [loading, setLoading] = useState(true)
  const [voting, setVoting] = useState(false)

  const loadNextComparison = async () => {
    setLoading(true)
    const excludeIds = celeb1 && celeb2 ? [celeb1.id, celeb2.id] : []
    // Filter by category if provided
    let celebs = await getRandomCelebrities(2, excludeIds)
    
    // If category is set, filter celebrities by that category
    if (category) {
      const allCelebs = await getCelebrities()
      const filtered = allCelebs.filter(c => {
        if (category === 'better_looking_female' || category === 'better_looking_male') {
          // For gender-based filtering, you'll need to add gender detection
          // For now, return all for now - can be enhanced later
          return true
        }
        return c.category === category
      })
      const available = filtered.filter(c => !excludeIds.includes(c.id))
      const shuffled = [...available].sort(() => Math.random() - 0.5)
      celebs = shuffled.slice(0, 2)
    }
    
    setCeleb1(celebs[0] || null)
    setCeleb2(celebs[1] || null)
    setLoading(false)
  }

  useEffect(() => {
    loadNextComparison()
  }, [])

  const handleVote = async (winner: Celebrity, loser: Celebrity) => {
    if (voting || !celeb1 || !celeb2) return
    
    setVoting(true)
    await onVote(winner, loser)
    
    // Small delay for visual feedback
    await new Promise(resolve => setTimeout(resolve, 300))
    
    // Load next comparison
    await loadNextComparison()
    setVoting(false)
  }

  if (!celeb1 || !celeb2) {
    return null
  }

  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6">
      <div className="text-center mb-6 sm:mb-8 md:mb-10">
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2 sm:mb-3 bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent leading-tight">
          Who Do You Like More?
        </h2>
        <p className="text-gray-400 text-sm sm:text-base md:text-lg">Tap your favorite or use the vote button</p>
      </div>

      <div className="relative grid grid-cols-2 gap-3 sm:gap-4 md:gap-8 lg:gap-12 items-center">
        {/* Left Celebrity */}
        <div className="flex flex-col items-center gap-3 sm:gap-4 md:gap-6">
          <CelebrityCard 
            celebrity={celeb1} 
            size="lg"
            onVote={() => handleVote(celeb1, celeb2)}
          />
          <VoteButton 
            onClick={() => handleVote(celeb1, celeb2)}
            disabled={voting}
            side="left"
          />
        </div>

        {/* VS Divider */}
        <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 md:w-20 md:h-20 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 rounded-full border-2 sm:border-4 border-gray-900 shadow-xl md:shadow-2xl z-10 backdrop-blur-sm">
          <span className="text-sm sm:text-base md:text-2xl font-bold text-white">VS</span>
        </div>

        {/* Right Celebrity */}
        <div className="flex flex-col items-center gap-3 sm:gap-4 md:gap-6">
          <CelebrityCard 
            celebrity={celeb2} 
            size="lg"
            onVote={() => handleVote(celeb2, celeb1)}
          />
          <VoteButton 
            onClick={() => handleVote(celeb2, celeb1)}
            disabled={voting}
            side="right"
          />
        </div>

        {/* Skip Button */}
        <div className="col-span-2 flex justify-center mt-4 sm:mt-6">
          <button
            onClick={() => loadNextComparison()}
            disabled={voting || loading}
            className={`
              px-6 py-3 sm:px-7 sm:py-3.5 rounded-xl font-medium text-sm sm:text-base
              transition-all duration-200 shadow-sm hover:shadow-md active:scale-95
              ${voting || loading
                ? 'bg-gray-800 text-gray-500 cursor-not-allowed' 
                : 'bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white'
              }
            `}
          >
            I don't know them
          </button>
        </div>
      </div>
    </div>
  )
}

