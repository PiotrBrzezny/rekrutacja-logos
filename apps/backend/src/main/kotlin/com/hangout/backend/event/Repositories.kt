package com.hangout.backend.event

import org.springframework.data.mongodb.repository.MongoRepository

interface EventRepository : MongoRepository<Event, String>

interface VoteRepository : MongoRepository<Vote, String> {
    fun findByEventIdOrderByVotedAtAsc(eventId: String): List<Vote>
}
