package com.hangout.backend.event

import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.NotEmpty
import jakarta.validation.constraints.Size
import java.time.Instant

data class CreateEventRequest(
    @field:Size(max = 120) val title: String? = null,
    @field:NotBlank @field:Size(max = 60) val organizerName: String,
    @field:NotEmpty @field:Size(max = 30) val options: List<Instant>,
)

data class VoteRequest(
    @field:NotBlank @field:Size(max = 60) val voterName: String,
    @field:NotEmpty @field:Size(max = 30) val optionIds: Set<String>,
)

data class TimeOptionResponse(
    val id: String,
    val startsAt: Instant,
    val voters: List<String>,
)

data class EventResponse(
    val id: String,
    val title: String,
    val organizerName: String,
    val createdAt: Instant,
    val options: List<TimeOptionResponse>,
    val voters: List<String>,
)
