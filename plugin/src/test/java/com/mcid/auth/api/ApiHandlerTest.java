package com.mcid.auth.api;

import com.mcid.auth.api.exceptions.PlayerCodeNotFoundException;
import com.mcid.auth.api.exceptions.PluginApiUnauthorizedException;
import com.mcid.auth.api.responses.PlayerCodeResponse;
import com.mcid.auth.api.responses.PlayerCodeResponse.AppCode;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class ApiHandlerTest {
    private static PlayerCodeResponse parse(int status, String body) {
        return ApiHandler.parseResponse(new UUID(0, 0), status, body);
    }

    @Test
    void readsOneCodePerApp() {
        PlayerCodeResponse response = parse(200, """
                {"codes": [{"app": "MC-ID (link account)", "code": "012345", "extra": 1}, {"app": "Shop", "code": "999999"}], "extra": true}
                """);

        assertEquals(List.of(new AppCode("MC-ID (link account)", "012345"), new AppCode("Shop", "999999")), response.codes());
    }

    @ParameterizedTest
    @ValueSource(strings = {
            "",
            "null",
            "{}",
            "{\"codes\": []}",
            "{\"codes\": [null]}",
            "{\"codes\": [{\"app\": \"Shop\"}]}",
            "{\"codes\": [{\"app\": \"Shop\", \"code\": \"12345\"}]}",
            "{\"codes\": [{\"app\": \"Shop\", \"code\": \"12345a\"}]}",
            "{\"codes\": [{\"code\": \"123456\"}]}",
            "{\"codes\": [{\"app\": \"\", \"code\": \"123456\"}]}",
            "{\"codes\": [{\"app\": \"Shop\\nMC-ID\", \"code\": \"123456\"}]}",
            "{\"codes\": [{\"app\": \"Shop\", \"code\": \"123456\"}, {\"app\": \"\\u00a7cShop\", \"code\": \"123456\"}]}"
    })
    void rejectsRepliesThatAreNotSafeToShow(String body) {
        assertThrows(IllegalStateException.class, () -> parse(200, body));
    }

    @ParameterizedTest
    @ValueSource(strings = {"<html>Bad gateway</html>", "{\"codes\": \"123456\"}", "{\"codes\": []} trailing"})
    void rejectsRepliesThatAreNotTheExpectedJson(String body) {
        assertThrows(RuntimeException.class, () -> parse(200, body));
    }

    @Test
    void mapsErrorStatuses() {
        assertThrows(PlayerCodeNotFoundException.class, () -> parse(404, "{}"));
        assertThrows(PluginApiUnauthorizedException.class, () -> parse(401, "{}"));
        assertThrows(PluginApiUnauthorizedException.class, () -> parse(403, "{}"));
        assertThrows(IllegalStateException.class, () -> parse(500, "{\"codes\": [{\"app\": \"Shop\", \"code\": \"123456\"}]}"));
    }
}
