import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET() {
  try {
    // Get all votes and calculate stats
    const { data: votes, error } = await supabase
      .from('votes')
      .select('winner_id, loser_id')

    if (error) {
      console.error('Supabase error:', error)
      // Return empty array if no votes yet
      return NextResponse.json([])
    }

    if (!votes || votes.length === 0) {
      return NextResponse.json([])
    }

    // Calculate stats from votes
    const statsMap = new Map<string, {
      id: string
      totalVotes: number
      wins: number
      losses: number
      winRate: number
      category?: string
    }>()

    votes.forEach((vote: any) => {
      // Winner stats
      if (!statsMap.has(vote.winner_id)) {
        statsMap.set(vote.winner_id, {
          id: vote.winner_id,
          totalVotes: 0,
          wins: 0,
          losses: 0,
          winRate: 0,
        })
      }
      const winnerStats = statsMap.get(vote.winner_id)!
      winnerStats.wins++
      winnerStats.totalVotes++

      // Loser stats
      if (!statsMap.has(vote.loser_id)) {
        statsMap.set(vote.loser_id, {
          id: vote.loser_id,
          totalVotes: 0,
          wins: 0,
          losses: 0,
          winRate: 0,
        })
      }
      const loserStats = statsMap.get(vote.loser_id)!
      loserStats.losses++
      loserStats.totalVotes++
    })

    // Calculate win rates
    const stats = Array.from(statsMap.values()).map(stat => ({
      ...stat,
      winRate: stat.totalVotes > 0 ? (stat.wins / stat.totalVotes) * 100 : 0,
    }))

    // Sort by wins (votes where they were favorite) descending
    stats.sort((a, b) => b.wins - a.wins)

    return NextResponse.json(stats)
  } catch (error: any) {
    console.error('Leaderboard API error:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    )
  }
}

