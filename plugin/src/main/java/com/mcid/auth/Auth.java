package com.mcid.auth;

import com.google.inject.Inject;
import com.mcid.auth.api.ApiHandler;
import com.mcid.auth.api.exceptions.PlayerCodeNotFoundException;
import com.mcid.auth.api.exceptions.PluginApiUnauthorizedException;
import com.mcid.auth.api.responses.PlayerCodeResponse;
import com.mcid.auth.config.ConfigLoader;
import com.mcid.auth.heartbeat.HeartbeatHandler;
import com.velocitypowered.api.event.EventTask;
import com.velocitypowered.api.event.Subscribe;
import com.velocitypowered.api.event.connection.LoginEvent;
import com.velocitypowered.api.event.proxy.ProxyInitializeEvent;
import com.velocitypowered.api.plugin.Plugin;
import com.velocitypowered.api.plugin.annotation.DataDirectory;
import com.velocitypowered.api.proxy.Player;
import com.velocitypowered.api.proxy.ProxyServer;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import org.slf4j.Logger;

import java.net.ConnectException;
import java.net.http.HttpTimeoutException;
import java.nio.file.Path;
import java.util.List;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.CompletionException;

@Plugin(id = "mc-id-auth", name = "MC-ID Auth", version = BuildConstants.VERSION, authors = {"Tonantzintla"})
public class Auth {

    private static final String MISCONFIGURED = "This verification server is misconfigured. Please contact the server owner.";

    private final ProxyServer proxy;
    private final Logger logger;
    private final Path dataDir;
    private ApiHandler apiHandler;

    @Inject
    public Auth(ProxyServer proxy, Logger logger, @DataDirectory Path dataDir) {
        this.proxy = proxy;
        this.logger = logger;
        this.dataDir = dataDir;
    }

    @Subscribe
    public void onProxyInitialization(ProxyInitializeEvent event) {
        ConfigLoader config;
        try {
            config = new ConfigLoader(dataDir.toFile());
            this.apiHandler = new ApiHandler(config, this.logger);
        } catch (RuntimeException e) {
            this.logger.error("MC-ID Auth failed to initialize.", e);
            return;
        }

        if (config.getConfig().getBoolean("heartbeat.enabled", false)) {
            new HeartbeatHandler(this, this.proxy, config, this.logger);
        }
    }

    @Subscribe
    public EventTask onLogin(LoginEvent event) {
        Player player = event.getPlayer();

        if (this.apiHandler == null) {
            deny(event, MISCONFIGURED);
            return null;
        }

        CompletableFuture<Void> loginTask = this.apiHandler.getPlayerCode(player.getUniqueId())
                .thenAccept(response -> denyWithCodes(event, response.codes()))
                .exceptionally(err -> {
                    handleLoginFailure(event, player, unwrap(err));
                    return null;
                });

        return EventTask.resumeWhenComplete(loginTask);
    }

    private void handleLoginFailure(LoginEvent event, Player player, Throwable error) {
        if (error instanceof PlayerCodeNotFoundException) {
            this.logger.info("No pending verification code for player {}", player.getUniqueId());
            deny(event, "No code is waiting for this account. Go back to the website or app, ask for a code, then join again within 5 minutes.");
            return;
        }

        if (error instanceof PluginApiUnauthorizedException) {
            this.logger.error("MC-ID API rejected plugin credentials while verifying player {}", player.getUniqueId(), error);
            deny(event, MISCONFIGURED);
            return;
        }

        if (error instanceof HttpTimeoutException || error instanceof ConnectException) {
            this.logger.warn("MC-ID API was unreachable while verifying player {}", player.getUniqueId(), error);
            deny(event, "MC-ID is temporarily unavailable. Please try again in a moment.");
            return;
        }

        this.logger.error("Unexpected error while verifying player {}", player.getUniqueId(), error);
        deny(event, "Verification failed due to a temporary server error. Please try again.");
    }

    private void denyWithCodes(LoginEvent event, List<PlayerCodeResponse.AppCode> codes) {
        // Name the app next to each code, so a player notices when a site asks for another app's code.
        Component message = Component.text(codes.size() == 1 ? "Your verification code:\n" : "Your verification codes:\n", NamedTextColor.GOLD);
        for (PlayerCodeResponse.AppCode appCode : codes) {
            String code = appCode.code();
            message = message
                    .append(Component.text("\n" + appCode.app() + ": ", NamedTextColor.WHITE))
                    .append(Component.text(code.substring(0, 3) + " " + code.substring(3), NamedTextColor.YELLOW));
        }
        message = message.append(Component.text(
                "\n\nOnly enter a code in the app it is listed for. Never give it to a different app or person.",
                NamedTextColor.GRAY));
        event.setResult(LoginEvent.ComponentResult.denied(message));
    }

    private void deny(LoginEvent event, String message) {
        event.setResult(LoginEvent.ComponentResult.denied(
                Component.text(message, NamedTextColor.RED)
        ));
    }

    private Throwable unwrap(Throwable error) {
        Throwable current = error;
        while (current instanceof CompletionException && current.getCause() != null) {
            current = current.getCause();
        }
        return current;
    }
}
