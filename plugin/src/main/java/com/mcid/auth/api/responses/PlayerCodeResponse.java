package com.mcid.auth.api.responses;

import java.util.List;

public class PlayerCodeResponse {
    private List<AppCode> codes;

    public PlayerCodeResponse() {
    }

    public List<AppCode> getCodes() {
        return codes;
    }

    public void setCodes(List<AppCode> codes) {
        this.codes = codes;
    }

    @Override
    public String toString() {
        return "PlayerCodeResponse{codes=" + codes + '}';
    }

    /** One app's code. Each app has its own code, so the player must enter it in that app only. */
    public static class AppCode {
        private String app;
        private String code;

        public AppCode() {
        }

        public String getApp() {
            return app;
        }

        public void setApp(String app) {
            this.app = app;
        }

        public String getCode() {
            return code;
        }

        public void setCode(String code) {
            this.code = code;
        }

        @Override
        public String toString() {
            return "AppCode{app='" + app + "', code='" + code + "'}";
        }
    }
}
