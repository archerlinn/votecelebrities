'use client'

interface VoteButtonProps {
  onClick: () => void
  disabled?: boolean
  side: 'left' | 'right'
}

export function VoteButton({ onClick, disabled, side }: VoteButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        w-auto px-3 sm:px-4 md:px-5 lg:px-6 py-2 sm:py-2.5 md:py-3 lg:py-3.5 rounded-xl font-bold text-xs sm:text-sm md:text-base lg:text-lg
        transition-all duration-300 transform touch-manipulation
        ${disabled 
          ? 'bg-gray-800 text-gray-500 cursor-not-allowed' 
          : 'bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white hover:scale-110 active:scale-95 shadow-lg hover:shadow-2xl hover:shadow-indigo-500/30'
        }
      `}
    >
      {disabled ? 'Voting...' : 'Vote'}
    </button>
  )
}

