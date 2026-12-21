# RemoteWell Website

Upload **all files in this ZIP directly to the root of the website GitHub repository**. Do not place them inside another folder.

All assets are also in the repository root, alongside the HTML, CSS and JavaScript files. The HTML references the images by their root-level filenames.

## Files
- `index.html` — homepage
- `assessment.html` — productivity and wellbeing assessment
- `agent.html` — AI chat page
- `styles.css` — shared styles
- `common.js` — shared site behavior
- `assessment.js` — assessment and API integration
- `agent.js` — Groq agent integration
- `remote-work-wellbeing-hero.png` — homepage hero image
- `healthy-workspace-detail.jpg` — workspace image

## API connection
Check `assessment.js` and `agent.js` and ensure their API base URL points to the deployed unified RemoteWell API service.

## Agent experience updates
- The chat opens with a short introduction from the RemoteWell AI companion.
- Five suggested starter questions are available and disappear after the first message.
- Assistant replies render short paragraphs, bold emphasis, headings and bullet lists safely.
- Conversation history is sent without duplicating the current user message.
