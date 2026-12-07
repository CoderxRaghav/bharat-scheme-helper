# ApplyWise

### Your guide to government services in India.

ApplyWise is an independent, India-first civic-tech platform that helps people find government schemes and services, understand eligibility, prepare documents, and follow application guidance in one place.

**[Open ApplyWise](https://sarkari-yojna.lovable.app)** · **No account required** · **Free guidance**

> ApplyWise is not a government website and is not affiliated with any government department. Information is for guidance only; always confirm current requirements on the relevant official portal before applying.

---

## What you can do

- **Find services and schemes** across central and state government programs, including state-specific services such as domicile certificates.
- **Check likely eligibility** with a guided questionnaire, then review matching schemes and return to edit your answers.
- **Prepare application documents** with interactive checklists and print-ready PDF downloads.
- **Explore government exams** by national or state coverage, with available application windows, fees, eligibility, required documents, and official links.
- **Follow document and scheme updates** on the news page, with live updates where available and a visible last-updated time.
- **Search across ApplyWise** for services, schemes, and state information.
- **Read application guidance** with steps, official source links, FAQs, and common rejection reasons.
- **Contact the team** through the website contact form.
- **Connect compatible AI agents** to the public, read-only MCP tools for scheme, eligibility, exam, and news information.

## Built for clarity and trust

ApplyWise is designed to make complex public-service information easier to navigate. It provides independent guidance and links to official sources; it does not replace government portals or official eligibility decisions.

The site does not require visitors to create an account to browse its guidance. Live updates depend on the availability and freshness of external sources, and exam or scheme details can change. Please verify deadlines, fees, eligibility, and required documents with the responsible department before taking action.

## Technology

- [React 19](https://react.dev/) and [TypeScript](https://www.typescriptlang.org/)
- [TanStack Start](https://tanstack.com/start) and TanStack Router
- [TanStack Query](https://tanstack.com/query) for client-side data synchronization
- [Tailwind CSS 4](https://tailwindcss.com/) for styling
- [Motion](https://motion.dev/) for interface transitions and animation
- [Vite](https://vite.dev/) for the development and production toolchain
- [Bun](https://bun.sh/) for package management and project scripts
- Server runtime configured for Cloudflare Workers

## Run locally

### Requirements

- [Bun](https://bun.sh/) installed
- Git

### Start the development server

```bash
git clone <your-repository-url>
cd <your-project-folder>
bun install
bun run dev
```

Open the local address printed by Vite in your terminal.

### Available scripts

| Command | Purpose |
| --- | --- |
| `bun run dev` | Start the local development server |
| `bun run build` | Create a production build |
| `bun run preview` | Preview a production build locally |
| `bun run lint` | Run ESLint |
| `bun run format` | Format project files with Prettier |

### Optional contact-form email setup

The contact form's email delivery requires server-side `EMAIL_SERVICE_API_KEY` and `GOOGLE_MAIL_API_KEY` credentials. Configure them in your deployment's secure environment settings. **Never commit credentials or expose them in browser code.**

## Project map

```text
src/
├── components/     Shared interface elements
├── config/         Central configuration, including external news sources
├── data/           Scheme, service, and exam information
├── hooks/          Reusable interface and live-update hooks
├── lib/            Server functions, utilities, and MCP tools
└── routes/         Pages and API endpoints
```

## AI agent tools

ApplyWise exposes a public, read-only MCP endpoint at `/mcp` on the deployed site. The available tools support:

- Searching schemes and retrieving scheme details
- Checking likely scheme eligibility from a supplied profile
- Listing exams and retrieving exam details
- Fetching live government-related news

These tools provide public information only. They do not submit applications or make official eligibility decisions.

## Contributing

Contributions that improve accuracy, accessibility, performance, or clarity are welcome. Before opening a pull request:

1. Check that government links and guidance point to current, authoritative sources.
2. Keep private credentials out of source control.
3. Run `bun run lint` and `bun run build`.
4. Describe what changed and how you checked it.

## License

No open-source license is currently specified. Unless a license is added to this repository, all rights are reserved by the copyright holder.