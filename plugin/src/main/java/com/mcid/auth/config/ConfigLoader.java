package com.mcid.auth.config;

import dev.dejvokep.boostedyaml.YamlDocument;
import dev.dejvokep.boostedyaml.dvs.versioning.BasicVersioning;
import dev.dejvokep.boostedyaml.settings.dumper.DumperSettings;
import dev.dejvokep.boostedyaml.settings.general.GeneralSettings;
import dev.dejvokep.boostedyaml.settings.loader.LoaderSettings;
import dev.dejvokep.boostedyaml.settings.updater.UpdaterSettings;

import java.io.File;
import java.io.IOException;
import java.net.URI;
import java.util.Objects;

public class ConfigLoader {
    private final YamlDocument config;

    public ConfigLoader(File dataFolder) {
        try {
            this.config = YamlDocument.create(new File(dataFolder, "config.yml"),
                    Objects.requireNonNull(getClass().getResourceAsStream("/config.yml")),
                    GeneralSettings.DEFAULT,
                    LoaderSettings.builder().setAutoUpdate(true).build(),
                    DumperSettings.DEFAULT,
                    UpdaterSettings.builder().setVersioning(new BasicVersioning("file-version")).build()
            );
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to load config.yml", ex);
        }
    }

    public YamlDocument getConfig() {
        return config;
    }

    public URI getHttpUrl(String key) {
        URI url = URI.create(config.getString(key, "").trim());
        String scheme = url.getScheme();
        if (!("http".equalsIgnoreCase(scheme) || "https".equalsIgnoreCase(scheme)) || url.getHost() == null) {
            throw new IllegalArgumentException(key + " must be an absolute HTTP(S) URL");
        }
        return url;
    }
}
