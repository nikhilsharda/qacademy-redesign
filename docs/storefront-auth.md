# Storefront authentication

The React storefront uses the `Q Academy Storefront Authentication` WordPress plugin in
`wordpress-plugin/qacademy-storefront-auth/`. The plugin is separate from the storefront
build and must be installed and activated on `https://learn.qacademy.tech` before login
and account lookup will work.

## Install

1. Copy `qacademy-storefront-auth.php` into
   `wp-content/plugins/qacademy-storefront-auth/` on the LMS server.
2. Activate **Q Academy Storefront Authentication** in WordPress admin.
3. Keep the LMS on HTTPS. The plugin refuses account writes over HTTP.
4. Ensure WordPress allows registration if the Sign up tab should be enabled.
5. Add any additional storefront origins with the
   `qacademy_storefront_auth_allowed_origins` filter. Defaults are
   `https://qacademy.ca`, `https://www.qacademy.ca`, `https://staging.qacademy.ca`,
   `https://qacademy-redesign.vercel.app` and two localhost dev ports (version 1.0.1).

The plugin restricts its credentialed CORS responses to those exact origins. Do not
replace the allowlist with `*`.

## Routes

All routes are under `/wp-json/qacademy-auth/v1`:

| Method | Route | Purpose |
| --- | --- | --- |
| `POST` | `/login` | Accepts JSON `{ "username": "...", "password": "..." }`; returns the signed-in user's `id`, `displayName`, and `username`. |
| `POST` | `/register` | Accepts JSON `{ "displayName": "...", "username": "...", "email": "...", "password": "..." }`; requires WordPress registration to be enabled. |
| `GET` | `/me` | Returns the current plugin session's user, or `401` when signed out. |
| `POST` | `/logout` | Revokes the plugin session and clears the WordPress login cookies. |

Login and registration credentials are accepted only in JSON POST bodies. The plugin
does not accept credentials from query parameters. Login attempts are rate limited;
registration requires a 12-character password and creates subscriber accounts only.

## Storefront behavior and limitations

After installation, the storefront checks `/me` on load and submits the modal to `/login`
or `/register`. A successful sign-in sends the learner to the LMS dashboard; an
authenticated storefront session displays the returned name. The session cookie is
HttpOnly, Secure, and SameSite=None; the API requests use `credentials: include`.

`learn.qacademy.tech` and `qacademy.ca` are different sites. Some browsers block
third-party cookies even when configured with SameSite=None. If the browser blocks third-party cookies, the sign-in may not persist when the learner
reaches the LMS dashboard. Use a same-site proxy or a redirect-based SSO flow rather
than weakening cookie security.

The existing LMS frontend's localStorage login is not a WordPress session and cannot
be read by the storefront. After this plugin is installed, a learner must sign in once
through the new storefront modal to establish this session. This plugin does not change
the LMS's existing login/signup behavior.
