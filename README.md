# Next Leap

Next Leap is a student opportunity discovery and curation frontend for STACK 2026. This release is a fictional demonstration of the Student and Operation portals.

## Local setup

Use Node.js 24.15+ within the 24.x major and npm 11. The release checks ran on Node.js 24.21.0 and npm 11.19.0.

```bash
npm ci
npm run dev
```

Open [Jelajahi](http://localhost:3000). Run the release checks in this order. Start the built application with `npm run start` for a production-mode walkthrough.

```bash
npm run build
npm run typecheck
npm run lint
npm run test
git diff --check
```

## Demo entry points

- **Student** — Open `/` and choose **Coba demo**, or start at `/login#demo-mahasiswa`. Complete academic details and interests, open a Top Picks item, check its qualification criteria, and use `/saved` to see bookmarks. Browse the fictional public catalog at `/competition`, `/scholarship`, and `/upskilling`.
- **Operation** — Open `/operation/login` and choose **Coba demo Operation**. Use `/operation/demo/input` to preview, save a draft, or publish a sample record. `/operation/demo/opportunities` manages records and `/operation/demo/audit-trail` shows browser-local change history.
- **Curation to discovery** — In the same browser and site origin, enter Student demo mode and open `/demo-catalog`. It shows published Operation demo records. Drafts, hidden records, and internal notes are excluded from this catalog. Closed records appear only when the closed filter is enabled.

The demos use separate browser storage. Student demo exit clears that profile and its bookmarks. Operation demo access lasts within the current tab and survives reloads there. Exiting Operation demo ends access to the demo interface in that tab and preserves the sample records and history. Use fictional inputs. Both protected Operation routes, `/operation/audit-trail` and `/operation/opportunities`, return `404`.

## Vercel deployment

After release approval, import the repository root as a **Next.js** project. Select Node.js **24.x**, use `npm ci` if setting an install command override, and run `npm run build`. Keep development and optional dependencies available during build and leave the output directory at the framework default so dynamic routes and image optimization work. [Vercel build settings](https://vercel.com/docs/builds/configure-a-build) · [Vercel Node.js versions](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions)

Builds need access to the npm registry and Google Fonts on a cold cache. Next.js downloads Plus Jakarta Sans and Space Grotesk during the build, then serves them from the app. The logo, login icons, and sample posters live under `public/` and are served from `/brand/` and `/opportunities/`. [Next.js font behavior](https://nextjs.org/docs/app/api-reference/components/font)

No application environment variables or `.env` file are required for this release. When integration contracts are approved, configure credentials in the deployment environment for server use. The `NEXT_PUBLIC_` prefix exposes values to browser code. [Next.js environment variables](https://nextjs.org/docs/app/guides/environment-variables)

After the Vercel preview builds, repeat both demo journeys on the preview URL. Reload a Student detail and an Operation edit route, confirm assets load, and check that the protected Operation routes still return `404` before approving production deployment.

## Integration gaps and limitations

Approved contracts are still needed for public listings and detail, Student OAuth and profile persistence, recommendations and qualification, and Operation login, authorization, poster uploads, and draft/publication mutations. Credential submission is disabled. Catalog curation, bookmarks, and audit history live in the browser and are scoped to the site origin. Demo qualification uses available fictional criteria, and the app checks registration URL format locally. Organizer verification, URL reachability checks, and production audit integrity require backend support.
