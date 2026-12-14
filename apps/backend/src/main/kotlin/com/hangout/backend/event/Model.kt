package com.hangout.backend.event

import org.springframework.data.annotation.Id
import org.springframework.data.mongodb.core.index.CompoundIndex
import org.springframework.data.mongodb.core.mapping.Document
import java.time.Instant

data class TimeOption(
    val id: String,
    val startsAt: Instant,
)

@Document("events")
data class Event(
    @Id val id: String,
    val title: String,
    val organizerName: String,
    val options: List<TimeOption>,
    val createdAt: Instant,
)

@Document("votes")
@CompoundIndex(name = "event_voter_unique", def = "{'eventId': 1, 'voterKey': 1}", unique = true)
data class Vote(
    @Id val id: String? = null,
    val eventId: String,
    // case-insensitive identity of a voter, so voting again under the same name replaces the earlier vote
    val voterKey: String,
    val voterName: String,
    val optionIds: Set<String>,
    val votedAt: Instant,
)
