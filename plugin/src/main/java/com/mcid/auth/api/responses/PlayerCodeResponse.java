package com.mcid.auth.api.responses;

import java.util.List;

public record PlayerCodeResponse(List<AppCode> codes) {
    public record AppCode(String app, String code) {
    }
}
