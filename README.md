# Kindly Hub Admin

The admin dashboard for the [Kindly Hub demo site](https://github.com/T-tech26/kindly-hub), used to manage its news items and sample feedback stories. This is a demo project: it is login-only and there are no public demo credentials.

**Admin URL (login required):** <https://kindly-hub-admin.vercel.app>

![Kindly Hub Admin Dashboard](docs/screenshot.png)

## What works

- **News items:** create a news item with an image from the content management page, with client-side validation using Zod.
- **Sample feedback stories:** create a sample feedback story from the content management page, with client-side validation using Zod.
- **Admin-only login:** only a user with the `admin` label in Appwrite can log in.
- **Admin-only data access:** every server action that reads or writes content calls a `requireAdmin` helper first.
- **Logout:** deletes the session cookie in the browser and the session in Appwrite.
- **Month-over-month change:** a `calculateGrowth` utility compares the number of items created this month with last month, and shows the change on the dashboard cards.

## Tech stack

Next.js 16, React 19, TypeScript, Tailwind CSS 4, Appwrite (`node-appwrite`, Auth, TablesDB, Storage), Zod, date-fns, Sonner.

## Run it locally

Requires Node.js 20.9 or newer.

```bash
git clone https://github.com/T-tech26/kindly-hub-admin.git
cd kindly-hub-admin
npm install
cp .env.example .env.local
npm run dev
```

Fill in `.env.local` with your own values. The variable names are in `.env.example`:

| Variable | Used for |
| --- | --- |
| `NEXT_PUBLIC_APPWRITE_PUBLIC_URL`, `NEXT_PUBLIC_APPWRITE_PROJECT_ID`, `NEXT_PUBLIC_APPWRITE_IMAGE_BUCKET_ID` | Appwrite connection details that are safe to expose to the browser |
| `APPWRITE_API_SECRET_KEY` | Server-side Appwrite access, never exposed to the browser |
| `APPWRITE_DATABASE_ID`, `APPWRITE_NEWS_COLLECTION_ID`, `APPWRITE_SUCCESS_STORY_COLLECTION_ID` | Which database and tables to use (the variable names say COLLECTION, a leftover from before the move to TablesDB) |
| `APPWRITE_IMAGE_BUCKET_ID` | The storage bucket used for news images |

In Appwrite you need a project with a database containing the two tables, a storage bucket for images, an API key, and a user with the label `admin`.

## Project structure

```
src/
  app/          Routes and layouts
  components/   Page sections and UI components
  config/       Environment configuration (server-only)
  constants/    Navigation links
  context/      Layout and data providers
  lib/          Server actions, Appwrite client setup, auth helper, utils
  types/        Shared type declarations
  proxy.ts      Redirects visitors without a session cookie to the login page
```

## Security notes

- **Admin label:** login only succeeds for a user who has the `admin` label in Appwrite. This stops other accounts early, but it is not the main protection.
- **`requireAdmin`:** this helper is called at the start of every content server action. It checks that the session is valid and that the user has the `admin` label. This is the main protection, because server actions can be called directly over HTTP.
- **The proxy:** it only checks that a session cookie exists, so it is a convenience that sends logged-out visitors to the login page, not a security control.
- **Cookie and key handling:** the session cookie is `httpOnly`, `secure` and `sameSite: strict`. The Appwrite API key is only read in server-only code.

## Design decisions

- **Appwrite calls go through server actions.** The API key and database IDs stay on the server, and all data access lives in one place, separate from browser code.
- **The auth check lives in every server action.** This protects data and writes to the database and storage from unauthorized access.
- **Why a label.** I could have stored my user ID from the Appwrite console in the env file, but that needs more code, so I went with the label, which comes back with the user data and is easy to check.

## Known limitations

- **Incomplete CRUD:** the dashboard cannot edit or delete news items or feedback stories.
- **No automated tests.**
- **No server-side validation:** payloads are not validated with Zod on the server before they are written.
- **No image validation:** there is no server-side check of image type or size.
- **No rate limiting of its own** on the login form.
- **The proxy** only checks that a cookie exists.
- **The Appwrite table schemas are not documented yet.**

## Possible next steps

- Validate payloads on the server with Zod.
- Check image type and size on the server.
- Add edit and delete for content.
- Add tests for the validation schemas and server actions.
- Document the table schemas.
- Add login rate limiting.

## Contact

[Portfolio](https://my-portfolio-rosy-theta-54.vercel.app/) · [GitHub](https://github.com/T-tech26)