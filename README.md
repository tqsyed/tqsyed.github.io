# Tahir Qasim Syed · Site management

[Live site](https://tqsyed.github.io/) · [Pages CMS](https://app.pagescms.org/) · [Deployments and rollback](https://github.com/tqsyed/tqsyed.github.io/actions/workflows/pages.yml) · [Site settings](https://github.com/tqsyed/tqsyed.github.io/settings/pages) · [Source backup](https://github.com/tqsyed/tqsyed.github.io/archive/refs/heads/main.zip)

## Edit through GitHub
Sign in as a maintainer. Follow a link below and use the pencil. Commit to main to publish, or choose a new branch and open a pull request to check before merging. Do not upload confidential material. Source history, including unpublished drafts, is public.

| Task | Control |
|---|---|
| Switch emphasis, pin papers, set announcement, CV link or advisory visibility | [Homepage controls](data/controls.json) |
| Change name, email, search description, Scholar, GitHub or analytics | [Identity](data/settings.json) |
| Update introduction | [Homepage](data/hero.json) |
| Edit research and long-term agenda | [Research](data/research.json) · [Agenda](data/agenda.json) |
| Add a paper or update its links | [Bibliography](data/publications.json) |
| Change consulting services and example | [Services](data/consulting.json) · [PureVPN article](data/sample.json) · [Homepage introduction](data/industry.json) |
| Edit biography, teaching and notebook | [Profile](data/about.json) · [Notebook](data/note.json) |
| Write or archive articles | [Writing](content/posts/) · [Introduction](data/writing.json) |
| Layout and typography | [Templates](src/templates.json) · [Styles](public/editorial.css) |

## Graphical editing
Open Pages CMS, sign in with GitHub and grant its app access only to tqsyed.github.io. Select this repository and your branch. The form definitions are in .pages.yml. Saving to main publishes after checks pass. The local editor below works without a third party.

Homepage modes are Balanced (research, writing, advisory), Research (publications first action), Consulting (advisory immediately after the identity), Academic (teaching and supervision first) and Grants (scientific rationale first). Mercury styling stays on consulting pages. Hidden removes the consulting navigation and homepage callouts, leaving existing pages accessible. Blank announcement and CV fields hide those features. Give an HTTPS CV link.

Use the BibTeX identifier after the opening brace as the featured or recent key. Pin three different recent keys. An unknown key stops the build. For the original tilting paper the longer editorial description and notebook are used. Other choices pull title and summary from the record. Change pins before retiring a paper and check other links in src/templates.json.

Each paper needs one complete BibTeX entry with unique permanent key (letters, numbers, underscores or hyphens), author, title and year. Supply the track and summary separately, and HTTPS links for paper and PDF. Check the rendered authors and downloads. Publication archive order follows the list order. Records may include related versions.

Articles use content/posts/my-slug.json with title, date (YYYY-MM-DD), body (Markdown, headings start at level two) and status (Draft or Published). Keep the filename stable. A draft is omitted from the build. Keep sensitive drafts off GitHub. To retire a URL with inbound links, preserve a short page linking to the successor.

## Local preview
Install Node.js 24 LTS. Download and extract the current source. On Windows double-click Start-Windows.cmd. Else run npm ci then npm run edit. Open http://127.0.0.1:4322/edit and http://127.0.0.1:4322/ in separate tabs. Save one panel, refresh the site, then check the changes. A failed build restores that panel. Ctrl+C stops the editor. Never expose the editor server on the network. Local saves stay on your machine until you commit or upload the changed data files. Pull current changes first if using Git.

## Publish, monitor and recover
1. A pull request runs checks without deploying. Download verified-site from the Actions run and serve the extracted folder at the root of a local HTTP server. Merge after review. A push to main rebuilds and publishes the static output only.
2. Check the Actions run, then open the live homepage, a paper, a BibTeX link, and the consulting demo. If a build fails inspect the first failed step. The prior successful deployment stays live. Never put tokens in these files.
3. Emergency rollback: copy a known-good 40-character SHA from main's commit history. Open Build and publish in Actions, choose Run workflow on main, paste that SHA into restore and run. This republishes the old version only. Revert the unwanted pull request or restore the affected files on main before the next change. To republish current main, run with restore empty.
4. Download a source backup before large edits. Verified build artifacts are configured for 14 days. Keep your own releases. Review monthly Dependabot pull requests and link health, especially external PDFs. No automatic merges.
5. Search visibility: submit https://tqsyed.github.io/sitemap.xml to Search Console after ownership verification. Check the canonical host and scholarly metadata. Indexing is not guaranteed.
6. Analytics defaults off. Optional GA4 requires your own G- measurement ID and applicable privacy disclosures. Visitors opt in from the footer. contact_click, citation_download, external_resource and demo_used are signals only. Review actual enquiries and citations separately. Clear the ID to disable tracking.
7. To pause public access use Settings > Pages > Unpublish site and disable the deployment workflow before another push. This does not hide source history. Keep the site research-led. GitHub Pages limits commercial use.
