# SMA Resume

Interactive resume website built with Next.js.

## Getting Started

Install dependencies:
```bash
npm install
```

Run development server:
```bash
npm run dev
```

Build for production:
```bash
npm run build
```

## QA

Lint and typecheck:
```bash
npm run lint
npx tsc --noEmit
```

Visual and accessibility pass (needs Chrome or Edge installed). Captures every
section at phone and desktop widths in both themes, runs axe-core, and flags
text under 11px, tap targets under 40px, horizontal overflow, console errors
and failed requests. Output lands in `qa-output/`:
```bash
npm run build
npx next start -p 3100
npm run qa
```

All resume text lives in `lib/resume.ts`: the general resume and one version each for
developer, data analyst and QA jobs. Each is a tab on `/resume`. After editing it,
rebuild and make the PDFs again (stops if a version is longer than one page or a line
wraps):
```bash
npm run build
npx next start -p 3100
npm run resume:pdf
```

Word copies of the same text (needs Python with python-docx, and Microsoft Word):
```bash
python scripts/tailored-resumes.py
```

Both put the general resume in the project folder and the others in `resumes/`.

## Deployment

Deploy on [Vercel](https://vercel.com) by connecting your GitHub repository.
