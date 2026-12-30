package com.mcid.auth.api.exceptions;

public class PlayerCodeNotFoundException extends RuntimeException {
    public PlayerCodeNotFoundException(String message) {
        super(message);
    }
}
