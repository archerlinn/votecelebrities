'use client'

import Image from 'next/image'
import { Celebrity } from '@/types'
import { useState } from 'react'

interface CelebrityCardProps {
  celebrity: Celebrity
  onVote?: () => void
  size?: 'sm' | 'md' | 'lg'
  showCategory?: boolean
}

export function CelebrityCard({ 
  celebrity, 
  onVote, 
  size = 'md',
  showCategory = true 
}: CelebrityCardProps) {
  const [imageError, setImageError] = useState(false)
  
  const sizeClasses = {
    sm: 'w-20 h-20 sm:w-24 sm:h-24',
    md: 'w-28 h-28 sm:w-32 sm:h-32 md:w-40 md:h-40',
    lg: 'w-32 h-32 sm:w-40 sm:h-40 md:w-48 md:h-48 lg:w-56 lg:h-56 xl:w-64 xl:h-64'
  }

  return (
    <div 
      className={`flex flex-col items-center gap-3 sm:gap-4 ${onVote ? 'cursor-pointer hover:scale-105 active:scale-95 transition-all duration-300 touch-manipulation' : ''}`}
      onClick={onVote}
    >
      <div className={`${sizeClasses[size]} relative rounded-full overflow-hidden border-4 border-gray-800 hover:border-indigo-500 transition-all duration-300 shadow-2xl hover:shadow-indigo-500/30 group touch-manipulation`}>
        {!imageError ? (
          <Image
            src={celebrity.image}
            alt={celebrity.name}
            fill
            className="object-cover group-hover:scale-110 transition-transform duration-300"
            onError={() => setImageError(true)}
            sizes="(max-width: 768px) 128px, 256px"
            priority
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-gray-200 to-gray-300 dark:from-gray-800 dark:to-gray-900 flex items-center justify-center text-gray-500 dark:text-gray-400 text-sm">
            No Image
          </div>
        )}
        {onVote && (
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-full"></div>
        )}
      </div>
      <div className="text-center px-1 sm:px-2">
        <h3 className="font-bold text-xs sm:text-sm md:text-base lg:text-lg xl:text-xl text-gray-100 leading-tight break-words">{celebrity.name}</h3>
        {showCategory && (
          <p className="text-[10px] sm:text-xs md:text-sm text-gray-400 mt-0.5 sm:mt-1 font-medium">{celebrity.category}</p>
        )}
      </div>
    </div>
  )
}

