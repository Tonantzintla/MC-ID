package com.mcid.auth.heartbeat;

import com.mcid.auth.config.ConfigLoader;
import com.velocitypowered.api.proxy.ProxyServer;
import org.slf4j.Logger;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.concurrent.TimeUnit;

public class HeartbeatHandler {
    private final HttpClient httpClient = HttpClient.newHttpClient();
    private final HttpRequest request;
    private final Logger logger;

    public HeartbeatHandler(Object plugin, ProxyServer proxy, ConfigLoader configLoader, Logger logger) {
        this.logger = logger;
        URI heartbeatUrl = configLoader.getHttpUrl("heartbeat.url");
        int interval = configLoader.getConfig().getInt("heartbeat.interval", 60);
        if (interval <= 0) {
            throw new IllegalArgumentException("heartbeat.interval must be greater than zero");
        }
        // Velocity starts a run even if the previous one is still busy, so a ping may not outlast the interval.
        this.request = HttpRequest.newBuilder(heartbeatUrl)
                .timeout(Duration.ofSeconds(Math.min(10, interval)))
                .build();

        proxy.getScheduler().buildTask(plugin, this::sendHeartbeat).repeat(interval, TimeUnit.SECONDS).schedule();
        logger.info("Heartbeat enabled, pinging {} every {}s", heartbeatUrl, interval);
    }

    private void sendHeartbeat() {
        try {
            HttpResponse<Void> response = httpClient.send(request, HttpResponse.BodyHandlers.discarding());
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                logger.warn("Heartbeat ping returned status {}", response.statusCode());
            }
        } catch (InterruptedException error) {
            Thread.currentThread().interrupt();
            logger.debug("Heartbeat ping interrupted during shutdown");
        } catch (Exception error) {
            logger.warn("Heartbeat ping failed: {}", error.getMessage());
        }
    }
}
