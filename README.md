# RemoteWell — Website frontend only

This package contains only static website files. It does not include or modify the API or trained model.

## Pages
- `index.html` — homepage and navigation.
- `assessment.html` — wellbeing form, calls the existing `/predict` API, displays burnout probabilities, productivity score and recommendations.
- `agent.html` — future AI agent preview page. It is intentionally not a working chatbot.
- `styles.css`, `common.js`, `assessment.js` — styling and browser-side behavior.
- `assets/` — generated illustrations used on the homepage and assessment page.

## API connection
The assessment page is configured to use:
`https://remote-work-productivity-and-burnout-api.onrender.com`

It attempts to load dropdown values from `/options`, then `/metadata`, and falls back to the known categories in the supplied trained model:
- Industry: Education, Finance, Healthcare, Retail, Tech
- Country: Australia, Canada, France, Germany, India, Italy, UK, USA
- Work mode: Hybrid, On-site, Remote
- Year: 2018–2025

The form uses the numeric ranges available in the model package.

## Deployment
Upload the contents of this folder to your static website host (for example, Netlify, Vercel static hosting, GitHub Pages or your existing frontend host). Keep the relative folder structure, including `assets/`.

If the API does not already allow your website domain, add that domain to its CORS configuration.

## Agent status
The AI Agent page is a preview only. It does not call an AI service or pretend to provide chatbot functionality.
