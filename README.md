# RemoteWell — Website frontend only (root-image version)

This version places the image files in the repository root, so you do not need to create or upload an `assets/` folder.

## Repository structure

```text
/
├── index.html
├── assessment.html
├── agent.html
├── styles.css
├── common.js
├── assessment.js
├── remote-work-wellbeing-hero.png
└── healthy-workspace-detail.jpg
```

## Uploading to GitHub
Upload all eight files into the same top-level repository directory. Do not upload the ZIP as the only repository file; extract it first and upload the extracted files.

## Image formats
- `remote-work-wellbeing-hero.png` — PNG image
- `healthy-workspace-detail.jpg` — JPEG image

Both are ordinary binary image files. GitHub supports these formats directly; do not convert them to text or rename their extensions.

## API
The assessment page continues to call:
`https://remote-work-productivity-and-burnout-api.onrender.com`

The API is not included or modified in this package.

## Deployment
For a Render Static Site whose files are in the repository root, set the Publish Directory to `.` (or leave it as the root default if that is what your service uses). Keep the files together at the same level.
