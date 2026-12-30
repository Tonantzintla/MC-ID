package com.mcid.auth.api.exceptions;

public class PluginApiUnauthorizedException extends RuntimeException {
    public PluginApiUnauthorizedException(String message) {
        super(message);
    }
}
