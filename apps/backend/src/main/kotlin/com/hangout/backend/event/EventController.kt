package com.hangout.backend.event

import jakarta.validation.Valid
import org.springframework.http.CacheControl
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.ResponseStatus
import org.springframework.web.bind.annotation.RestController
import java.time.Duration

@RestController
@RequestMapping("/api/events")
class EventController(private val service: EventService) {

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    fun create(@Valid @RequestBody request: CreateEventRequest): EventResponse = service.create(request)

    // Every open event page polls this endpoint, so let clients cache it briefly to cut down on load.
    @GetMapping("/{id}")
    fun get(@PathVariable id: String): ResponseEntity<EventResponse> =
        ResponseEntity.ok()
            .cacheControl(CacheControl.maxAge(Duration.ofSeconds(30)))
            .body(service.get(id))

    @PostMapping("/{id}/votes")
    fun vote(@PathVariable id: String, @Valid @RequestBody request: VoteRequest): EventResponse =
        service.vote(id, request)
}
