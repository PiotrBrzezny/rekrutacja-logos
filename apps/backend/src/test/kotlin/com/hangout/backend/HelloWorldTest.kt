package com.hangout.backend

import org.junit.jupiter.api.Test
import kotlin.test.assertEquals

class HelloWorldTest {
    @Test
    fun `hello world`() {
        assertEquals("Hello, World!", "Hello, " + "World!")
    }
}
