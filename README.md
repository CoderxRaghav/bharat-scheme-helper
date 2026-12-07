<div align="center">
  <img
    src="https://capsule-render.vercel.app/api?type=waving&amp;color=0:FF671F,50:FFFFFF,100:046A38&amp;height=220&amp;section=header&amp;text=ApplyWise&amp;fontSize=70&amp;fontColor=1E3A8A&amp;animation=fadeIn&amp;fontAlignY=35"
    alt="ApplyWise — India-first guide to schemes, services, and exams"
    width="100%"
  />
  <p><strong>A clearer route from public information to your next step.</strong><br />An independent, India-first guide to government schemes, citizen services, and exams.</p>
  <p>
    <a href="https://sarkari-yojna.lovable.app"><img src="https://img.shields.io/badge/Live_Demo-Open_ApplyWise-046A38?style=for-the-badge&amp;logo=googlechrome&amp;logoColor=white" alt="Live Demo: Open ApplyWise" /></a>
    <a href="#model-context-protocol-mcp"><img src="https://img.shields.io/badge/MCP_Ready-Public_Read--Only_Tools-1E3A8A?style=for-the-badge" alt="MCP Ready: public read-only tools" /></a>
  </p>
  <p>
    <a href="https://react.dev/"><img src="https://img.shields.io/badge/React_19-61DAFB?style=for-the-badge&amp;logo=react&amp;logoColor=20232A" alt="React 19" /></a>
    <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&amp;logo=typescript&amp;logoColor=white" alt="TypeScript" /></a>
    <a href="https://tanstack.com/start"><img src="https://img.shields.io/badge/TanStack_Start-FF4154?style=for-the-badge&amp;logo=tanstack&amp;logoColor=white" alt="TanStack Start" /></a>
    <a href="https://tailwindcss.com/"><img src="https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?style=for-the-badge&amp;logo=tailwindcss&amp;logoColor=white" alt="Tailwind CSS 4" /></a>
    <a href="https://www.radix-ui.com/"><img src="https://img.shields.io/badge/Radix_UI-161618?style=for-the-badge&amp;logo=radixui&amp;logoColor=white" alt="Radix UI" /></a>
    <a href="https://bun.sh/"><img src="https://img.shields.io/badge/Bun-000000?style=for-the-badge&amp;logo=bun&amp;logoColor=white" alt="Bun" /></a>
    <a href="https://workers.cloudflare.com/"><img src="https://img.shields.io/badge/Cloudflare-F38020?style=for-the-badge&amp;logo=cloudflare&amp;logoColor=white" alt="Cloudflare" /></a>
  </p>
</div>

## Overview

ApplyWise makes fragmented information about Indian government schemes, citizen services, and exams easier to explore and understand. It brings scheme guidance, likely-eligibility matching, document checklists, and exam updates into one place, with links to official sources. The app uses TanStack Start, with Nitro configured to use Cloudflare as its default build target.

> [!IMPORTANT]
> **Independent guidance — not a government service.** ApplyWise is not affiliated with, endorsed by, or operated by the Government of India or any ministry, department, or agency. Information may change; verify eligibility, documents, fees, deadlines, and application instructions with the relevant official portal or notification before acting.

## Explore ApplyWise

<table width="100%">
  <tr>
    <td width="50%" valign="top">
      <h3>Scheme &amp; Service Explorer</h3>
      <p>Browse scheme and citizen-service guides with benefits, eligibility details, document requirements, application steps, FAQs, and official-source links.</p>
    </td>
    <td width="50%" valign="top">
      <h3>Smart Eligibility Engine</h3>
      <p>Enter a category, age, household income, and optional gender to find schemes that appear to match the catalogue's eligibility rules. Results are guidance, not an official decision.</p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>Instant PDF Checklists</h3>
      <p>Review the documents listed for a scheme and download a printable PDF checklist to help prepare an application.</p>
    </td>
    <td width="50%" valign="top">
      <h3>National &amp; State Exams</h3>
      <p>Browse national and state-level exam information, with state-specific listings and available details such as eligibility, fees, dates, and official websites.</p>
    </td>
  </tr>
</table>

## Model Context Protocol (MCP)

ApplyWise exposes a public, read-only MCP server at `https://sarkari-yojna.lovable.app/mcp`. Its tools provide scheme and exam information or fetch news; they do not submit applications or change government records. The endpoint is intended for MCP clients, not as a regular web page.

| Tool | What it does |
| --- | --- |
| `search_schemes` | Search Indian government welfare schemes by keyword, category, or ministry; returns a summary with each result's ID, name, short description, category, and ministry. |
| `get_scheme` | Fetch one scheme by ID, including benefits, eligibility, documents, application steps, common rejection reasons, official website, and FAQs. |
| `check_eligibility` | Match a profile (category, age, annual income, and optional gender) against scheme eligibility rules and return likely matches. |
| `list_exams` | List exams with optional query, national/state level, and state filters; returns basic details, conducting body, application window, and exam date. |
| `get_exam` | Fetch one exam by ID, including eligibility, required documents, fees, age limit, application window, exam date, and official website. |
| `get_live_news` | Fetch the latest live updates about schemes, Aadhaar, PAN, UPSC, and related citizen services. |

Scheme and exam tools read the project's local data. Live-news results depend on the availability of external feeds.

## Architecture &amp; technology

| Layer | Technology | Role in ApplyWise |
| --- | --- | --- |
| UI | React 19, TypeScript | Builds the interactive application interface. |
| Routing &amp; app framework | TanStack Start, TanStack Router | Provides the application framework and file-based routes. |
| Build &amp; server | Vite, Nitro | Runs development and builds the application; the configured Nitro preset uses Cloudflare as its default target. |
| Styling | Tailwind CSS 4 | Utility-first styling. |
| UI primitives | Radix UI | Accessible primitives used by shared interface components. |
| Client data | TanStack Query | Manages asynchronous client-side data and updates. |
| PDF generation | jsPDF | Generates downloadable scheme document checklists. |
| MCP | `@lovable.dev/mcp-js` | Defines the MCP server and its read-only tools. |
| Package management | Bun | Installs dependencies and runs project scripts. |

### Project structure

```text
src/
|-- components/
|   |-- ui/                         # Shared UI primitives
|   |-- Footer.tsx
|   |-- Header.tsx
|   `-- ...
|-- config/
|   `-- newsSources.ts              # News feeds and external source registry
|-- data/
|   |-- exams.ts
|   `-- schemes.ts
|-- hooks/
|   |-- useLiveStream.ts
|   `-- ...
|-- lib/
|   |-- api/
|   |-- mcp/
|   |   |-- index.ts
|   |   `-- tools/                  # Scheme, eligibility, exam, and news tools
|   |-- contact.functions.ts
|   |-- liveNews.functions.ts
|   |-- pdf.ts
|   `-- ...
|-- routes/
|   |-- [.mcp]/                     # MCP tool discovery and invocation
|   |-- [.well-known]/              # MCP protected-resource metadata
|   |-- api/
|   |   |-- live/stream.ts
|   |   `-- public/monitor.ts
|   |-- eligibility.index.tsx
|   |-- eligibility.results.tsx
|   |-- eligibility.tsx
|   |-- exams.state.$state.tsx
|   |-- exams.tsx
|   |-- schemes.$id.tsx
|   |-- services.tsx
|   |-- news.tsx
|   `-- ...
|-- routeTree.gen.ts                # Generated route tree
|-- router.tsx
|-- server.ts
|-- start.ts
`-- styles.css
```

## Quickstart

### Requirements

- [Bun](https://bun.sh/)
- Git

### Run the development server

```sh
git clone https://github.com/CoderxRaghav/bharat-scheme-helper.git
cd bharat-scheme-helper
bun install
bun run dev
```

Vite prints the local development URL in the terminal.

### Available scripts

| Command | Description |
| --- | --- |
| `bun run dev` | Start the Vite development server. |
| `bun run build` | Create a production build. |
| `bun run build:dev` | Create a development-mode build. |
| `bun run preview` | Preview the production build. |
| `bun run lint` | Run ESLint. |
| `bun run format` | Format files with Prettier. |

No test script is defined in `package.json`.

### Optional server configuration

The app can be browsed without configuring email or monitoring credentials. Contact-form email delivery requires both `EMAIL_SERVICE_API_KEY` and `GOOGLE_MAIL_API_KEY`. Optional monitoring configuration uses `MONITOR_ADMIN_TOKEN` to protect the operator-only monitoring endpoint and `MONITOR_ALERT_WEBHOOK_URL` to send threshold alerts.

Set these values only in the server or hosting environment. Never commit credentials, expose them through `VITE_` variables, or put secrets in browser code.

## Contributing

Keep scheme, service, and exam details tied to authoritative sources, and avoid committing credentials. Before opening a pull request, run `bun run lint` and `bun run build` and summarize the change and verification performed.

## License

There is no license file in this repository. No open-source license is currently specified; do not assume that reuse, modification, or redistribution is permitted.

<div align="center">
  <p><a href="https://github.com/CoderxRaghav/bharat-scheme-helper">GitHub repository</a> · <a href="https://sarkari-yojna.lovable.app">Open ApplyWise</a></p>
  <img
    src="https://capsule-render.vercel.app/api?type=waving&amp;color=0:046A38,50:FFFFFF,100:FF671F&amp;height=120&amp;section=footer"
    alt=""
    width="100%"
  />
</div>
