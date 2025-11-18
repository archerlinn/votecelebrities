import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { winnerId, loserId, voterId, category } = body

    if (!winnerId || !loserId || !voterId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Generate voter ID if not provided (session-based)
    const sessionId = voterId || `anon_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

    // Insert vote into Supabase
    const { data, error } = await supabase
      .from('votes')
      .insert({
        winner_id: winnerId,
        loser_id: loserId,
        voter_id: sessionId,
        category: category || null,
      })
      .select()
      .single()

    if (error) {
      console.error('Supabase error:', error)
      return NextResponse.json(
        { error: 'Failed to record vote', details: error.message },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true, data })
  } catch (error: any) {
    console.error('Vote API error:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    )
  }
}

