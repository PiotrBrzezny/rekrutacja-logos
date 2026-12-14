package com.hangout.backend.web

import org.springframework.web.bind.annotation.RestControllerAdvice
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler

// Renders all Spring MVC and ResponseStatusException errors as RFC 9457 problem details.
@RestControllerAdvice
class ApiExceptionHandler : ResponseEntityExceptionHandler()
