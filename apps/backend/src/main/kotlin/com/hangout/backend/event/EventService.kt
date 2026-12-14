package com.hangout.backend.event

import org.springframework.data.mongodb.core.MongoTemplate
import org.springframework.data.mongodb.core.query.Criteria
import org.springframework.data.mongodb.core.query.Query
import org.springframework.data.mongodb.core.query.Update
import org.springframework.http.HttpStatus
import org.springframework.stereotype.Service
import org.springframework.web.server.ResponseStatusException
import java.security.SecureRandom
import java.time.Clock
import java.time.Instant
import java.time.temporal.ChronoUnit
import java.util.Locale

@Service
class EventService(
    private val events: EventRepository,
    private val votes: VoteRepository,
    private val mongo: MongoTemplate,
    private val clock: Clock,
) {
    private val random = SecureRandom()

    fun create(request: CreateEventRequest): EventResponse {
        val now = clock.instant()
        val startTimes = request.options.map { it.truncatedTo(ChronoUnit.MINUTES) }.distinct().sorted()
        if (startTimes.size < MIN_OPTIONS) {
            throw badRequest("At least $MIN_OPTIONS different date/time options are required")
        }
        if (startTimes.any { !it.isAfter(now) }) {
            throw badRequest("All date/time options must be in the future")
        }

        val event = Event(
            id = newEventId(),
            title = request.title?.trim().takeUnless { it.isNullOrEmpty() } ?: DEFAULT_TITLE,
            organizerName = request.organizerName.trim(),
            options = startTimes.mapIndexed { index, startsAt -> TimeOption(id = index.toString(), startsAt = startsAt) },
            createdAt = now,
        )
        return toResponse(events.save(event), emptyList())
    }

    fun get(id: String): EventResponse {
        val event = findEvent(id)
        return toResponse(event, votes.findByEventIdOrderByVotedAtAsc(id))
    }

    fun vote(id: String, request: VoteRequest): EventResponse {
        val event = findEvent(id)
        val validIds = event.options.map { it.id }.toSet()
        if (!validIds.containsAll(request.optionIds)) {
            throw badRequest("Unknown option selected")
        }

        val voterName = request.voterName.trim()
        val query = Query(
            Criteria.where("eventId").`is`(id).and("voterKey").`is`(voterName.lowercase(Locale.ROOT)),
        )
        val update = Update()
            .set("voterName", voterName)
            .set("optionIds", request.optionIds)
            .set("votedAt", clock.instant())
        mongo.upsert(query, update, Vote::class.java)

        return toResponse(event, votes.findByEventIdOrderByVotedAtAsc(id))
    }

    private fun findEvent(id: String): Event =
        events.findById(id).orElseThrow { ResponseStatusException(HttpStatus.NOT_FOUND, "Event not found") }

    private fun toResponse(event: Event, eventVotes: List<Vote>) = EventResponse(
        id = event.id,
        title = event.title,
        organizerName = event.organizerName,
        createdAt = event.createdAt,
        options = event.options.map { option ->
            TimeOptionResponse(
                id = option.id,
                startsAt = option.startsAt,
                voters = eventVotes.filter { option.id in it.optionIds }.map { it.voterName },
            )
        },
        voters = eventVotes.map { it.voterName },
    )

    private fun newEventId(): String =
        buildString(EVENT_ID_LENGTH) { repeat(EVENT_ID_LENGTH) { append(ID_ALPHABET[random.nextInt(ID_ALPHABET.length)]) } }

    private fun badRequest(message: String) = ResponseStatusException(HttpStatus.BAD_REQUEST, message)

    private companion object {
        const val MIN_OPTIONS = 2
        const val DEFAULT_TITLE = "Hangout"
        const val EVENT_ID_LENGTH = 10
        const val ID_ALPHABET = "abcdefghijkmnpqrstuvwxyz23456789"
    }
}
