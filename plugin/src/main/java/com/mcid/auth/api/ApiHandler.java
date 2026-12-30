package com.mcid.auth.api;

import com.google.gson.Gson;
import com.mcid.auth.api.exceptions.PlayerCodeNotFoundException;
import com.mcid.auth.api.exceptions.PluginApiUnauthorizedException;
import com.mcid.auth.api.responses.PlayerCodeResponse;
import com.mcid.auth.config.ConfigLoader;
import org.slf4j.Logger;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;

public class ApiHandler {
    private static final HttpClient httpClient = HttpClient.newHttpClient();
    private static final Gson gson = new Gson();
    private static final Duration REQUEST_TIMEOUT = Duration.ofSeconds(3);
    private final URI apiEndpoint;
    private final HttpRequest.Builder requestTemplate;

    public ApiHandler(ConfigLoader configLoader, Logger logger) {
        String baseUrl = configLoader.getHttpUrl("api-endpoint").toString();
        if (!baseUrl.endsWith("/")) {
            baseUrl += "/";
        }
        this.apiEndpoint = URI.create(baseUrl + "api/v1/plugin/");

        String apiKey = configLoader.getConfig().getString("api-key", "").trim();
        if (apiKey.isEmpty() || "ABC123".equals(apiKey)) {
            throw new IllegalArgumentException("config.yml must contain a valid api-key");
        }
        // Set here so that a key with illegal header characters fails at startup, not during a login.
        this.requestTemplate = HttpRequest.newBuilder()
                .header("X-API-Key", apiKey)
                .timeout(REQUEST_TIMEOUT);

        logger.info("Initialized API at: {}", apiEndpoint);
    }

    public CompletableFuture<PlayerCodeResponse> getPlayerCode(UUID playerUuid) {
        URI route = apiEndpoint.resolve("code/" + playerUuid.toString().replace("-", ""));

        return httpClient.sendAsync(requestTemplate.copy().uri(route).build(), HttpResponse.BodyHandlers.ofString())
                .thenApply(response -> parseResponse(playerUuid, response.statusCode(), response.body()));
    }

    static PlayerCodeResponse parseResponse(UUID playerUuid, int statusCode, String responseBody) {
        if (statusCode == 200) {
            PlayerCodeResponse data = gson.fromJson(responseBody, PlayerCodeResponse.class);
            if (data == null || data.codes() == null || data.codes().isEmpty()) {
                throw new IllegalStateException("API returned no verification codes.");
            }
            for (PlayerCodeResponse.AppCode appCode : data.codes()) {
                String code = appCode == null ? null : appCode.code();
                String app = appCode == null ? null : appCode.app();
                if (code == null || !code.matches("\\d{6}")) {
                    throw new IllegalStateException("API returned an invalid verification code.");
                }
                // The player decides where a code belongs from this name: refuse anything that isn't a plain short label.
                if (app == null || !app.matches("[A-Za-z0-9 ._'()-]{1,40}")) {
                    throw new IllegalStateException("API returned an invalid app name.");
                }
            }
            return data;
        }

        if (statusCode == 404) {
            throw new PlayerCodeNotFoundException("No player code found for player " + playerUuid);
        }

        if (statusCode == 401 || statusCode == 403) {
            throw new PluginApiUnauthorizedException("API credentials were rejected with status " + statusCode + '.');
        }

        throw new IllegalStateException("API error: Status " + statusCode);
    }
}
