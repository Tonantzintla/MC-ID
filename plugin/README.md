<p align="center">
  <img alt="MC-ID" height="128px" src="public/assets/MC-ID.png">
</p>
<h1 align="center">MC-ID Plugin</h1>

The Velocity plugin for [MC-ID](../). When a player joins, it asks the [MC-ID website](../website) for the player's codes and disconnects the player with a message that shows one 6-digit code per app.

You only need it if you host MC-ID yourself.

## Installation

1. Set up a [Velocity](https://papermc.io/software/velocity) 4 server that runs on Java 25.
2. Download the `.jar` file from the [releases page](https://github.com/Tonantzintla/MC-ID/releases) and place it in the `plugins` folder of your Velocity server.
3. Start the server once. The plugin creates `plugins/mc-id-auth/config.yml`.
4. [Create an API key](#api-key) for the plugin. If your MC-ID website has no linked accounts yet, [set up the first account](#first-account-on-a-new-installation) before you do.
5. Edit `config.yml`:
   - `api-endpoint`: the URL of your MC-ID website, starting with `http://` or `https://`.
   - `api-key`: the key from step 4.
   - Leave `file-version` as it is. The plugin uses it to update the file.
6. Restart the server.

### First account on a new installation

The dashboard opens only after you link a Minecraft account, and linking needs this plugin with a working key. On a new installation, sign up on your website, then link your own account and make yourself an admin in the website's database:

```sql
INSERT INTO minecraft_account (id, uuid, username, "primary", user_id)
SELECT gen_random_uuid(), '<your Minecraft UUID, lowercase and without dashes>', '<your Minecraft username>', true, id
FROM "user" WHERE email = '<your email address>';

UPDATE "user" SET role = 'admin', email_verified = true WHERE email = '<your email address>';
```

Log out and log in again. You can now create the key for `MCID_API_KEY` and the key for the plugin.

### API key

The plugin needs a key with the `plugin:read` permission. The website only creates keys with the `codes` permissions, so you change the permission in the database:

1. On your MC-ID website, open **Dashboard → Developer → API Keys** and create a key. Do not reuse the key in `MCID_API_KEY`: the next steps remove its `codes` permissions, which the website needs to link accounts.
2. Find the ID of the key. An admin sees it in the address of the key's page: `/dashboard/admin/api-keys/<key ID>`.
3. Run this on the website's database:

   ```sql
   UPDATE apikey SET permissions = '{"plugin":["read"]}', remaining = NULL WHERE id = '<key ID>';
   ```

   Every join uses one request. `remaining = NULL` removes the limit of 300 requests per 5 minutes that new keys have.

This key can read the codes of every player, so keep it on the Velocity server only. It stops working if the account that created it is banned or deleted.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) to build the plugin from source.

## Credits

[Tonantzintla](https://github.com/Tonantzintla) maintains this plugin.

## License

This project is licensed under the [GNU General Public License v3.0](https://www.gnu.org/licenses/gpl-3.0.en.html). See the [LICENSE](LICENSE) file for more details.
