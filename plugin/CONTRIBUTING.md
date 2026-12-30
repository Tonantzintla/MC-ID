# Contributing

You need Java 25. The included Gradle wrapper downloads Gradle and the dependencies.

1. `cd` into the `plugin` directory.
2. Run `./gradlew build`. It runs the tests and writes the `.jar` files to `build/libs`.
3. Test the plugin on a Velocity server. `./gradlew runVelocity` starts one in `run/` with the plugin installed.

On your own server, use the `*-all.jar` file from `build/libs`.

## Notes

Run the [MC-ID Website](../website) locally when you test the plugin, because the plugin gets the codes from its API.
