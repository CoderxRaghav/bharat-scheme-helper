# ApplyWise

**A practical, India-first guide to government schemes, services, and exams.**

[Open ApplyWise](https://sarkari-yojna.lovable.app)

ApplyWise helps people explore public information about Indian government schemes and citizen services. Browse scheme guides, check likely eligibility, prepare document checklists, and find state-wise exam information and news.

## What you can do

- Discover schemes and services, with details about benefits, eligibility, application steps, and official sources.
- Check likely scheme eligibility using category, age, income, and optional gender information.
- Review document checklists and download scheme checklists as PDFs.
- Browse national and state-wise government exam information.
- Read news and updates about schemes, documents, and related services.
- Use public, read-only MCP tools to search schemes, check eligibility, look up exams, and fetch live news.

## Important information

ApplyWise is an independent information project. It is **not affiliated with, endorsed by, or operated by the Government of India** or any government ministry, department, or agency.

Information can change. Before applying, verify current eligibility requirements, documents, fees, deadlines, and application instructions with the relevant official portal or notification. ApplyWise guidance is not an official decision about eligibility.

## Technology

- React 19 and TypeScript
- TanStack Start and TanStack Router
- Vite
- Tailwind CSS 4
- Radix UI components
- Bun for dependency installation and scripts
- Nitro for the server build; the Vite configuration uses Cloudflare as its default Nitro target

## Project structure

| Path | Purpose |
| --- | --- |
| [`src/routes/`](src/routes/) | File-based application pages and server routes |
| [`src/data/schemes.ts`](src/data/schemes.ts) | Scheme and service information |
| [`src/data/exams.ts`](src/data/exams.ts) | Exam information |
| [`src/lib/mcp/`](src/lib/mcp/) | MCP server definition and tool implementations |
| [`src/config/newsSources.ts`](src/config/newsSources.ts) | News feed queries and external source registry |
| [`src/lib/pdf.ts`](src/lib/pdf.ts) | Scheme document-checklist PDF generation |
| [`src/components/`](src/components/) | Shared page and interface components |
| [`public/`](public/) | Static assets |
| [`package.json`](package.json) | Dependencies and available scripts |
| [`vite.config.ts`](vite.config.ts) | Vite, TanStack Start, and MCP configuration |

## Run locally

You need [Bun](https://bun.sh/) installed. From the project root:

```sh
bun install
bun run dev
```

Vite prints the local development URL when the server starts.

Available package scripts:

| Command | Description |
| --- | --- |
| `bun run dev` | Start the development server |
| `bun run build` | Create a production build |
| `bun run build:dev` | Create a development-mode build |
| `bun run preview` | Preview the production build |
| `bun run lint` | Run ESLint |
| `bun run format` | Format files with Prettier |

There is no test script defined in `package.json`.

## Optional server environment

The app can run without email or alert credentials. Configure these only on the server (for local development, use a root-level `.env.local`; for deployment, use the hosting platform's server-side environment settings):

| Variable | Required for | Notes |
| --- | --- | --- |
| `EMAIL_SERVICE_API_KEY` | Contact-form email delivery | Used by the server-side contact handler |
| `GOOGLE_MAIL_API_KEY` | Contact-form email delivery | Used by the server-side contact handler |
| `MONITOR_ALERT_WEBHOOK_URL` | Optional monitoring alerts | If unset, alerts are written to server logs without a webhook notification |

Both email variables are needed for the contact form to send messages. Do not commit credentials, expose them through `VITE_` variables, or put them in browser-side code.

## MCP tools

The MCP server is available at [`https://sarkari-yojna.lovable.app/mcp`](https://sarkari-yojna.lovable.app/mcp). Its tools are public and read-only; they do not submit applications or change government records.

Available tools:

- `search_schemes` and `get_scheme`
- `check_eligibility`
- `list_exams` and `get_exam`
- `get_live_news`

The scheme and exam tools read the project's data files. The live-news tool fetches current feed items and may depend on external sources being available.

## Contributing

Contributions should keep scheme, service, and exam information tied to verifiable sources. For changes, run `bun run lint` and `bun run build` where applicable, and describe the relevant behavior or data updates in your pull request.

## License

No license file is present in this repository. Until a license is added, the project has no explicit open-source license; do not assume that reuse, modification, or redistribution is permitted.
