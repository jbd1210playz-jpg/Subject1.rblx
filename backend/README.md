# Rodix backend

Accounts, sessions, profiles, avatar, marketplace and daily coins for Rodix.

- `schema.sql`: run once on a fresh Supabase project.
- `../rodix-api.js`: put the project URL and **publishable** key at the top to switch the site from demo mode to real accounts.

| Function | Does |
|---|---|
| `rodix_signup`, `rodix_login`, `rodix_logout` | accounts and 30-day sessions |
| `rodix_me`, `rodix_user` | your own account / anyone's public profile |
| `rodix_set_description`, `rodix_change_password` | account settings |
| `rodix_catalog`, `rodix_buy`, `rodix_wear` | marketplace and avatar |
| `rodix_favorite`, `rodix_daily` | favorites, daily coins and streak |

The feature list was inspired by [RobloxApiSites](https://github.com/floatzeI/RobloxApiSites). This is a new implementation and shares no code with it.
Rodix is not affiliated with Roblox.
