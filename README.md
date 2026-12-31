# Niyas Moozhikchalil — Executive Profile Site

Static, responsive personal profile website generated from `NIYAS_MC_CV.pdf`.

- **Live URL (GitHub Pages):** https://niyas16mc-hue.github.io/
- **Also packaged for Google Cloud** (Cloud Run, Cloud Storage, and App Engine configs included).

## Files

- `index.html` — Semantic HTML5 profile page (SEO tags, accessible navigation, industry-filterable timeline)
- `styles.css` — Vanilla CSS editorial theme with responsive breakpoints and a print-ready A4 PDF stylesheet
- `script.js` — Interactive industry filter, copy-to-clipboard contact buttons, mobile menu, scroll-spy, and clean PDF export trigger
- `assets/portrait.jpg` — Portrait photo extracted from the CV
- `Dockerfile` & `nginx.conf` — Production container setup for **Google Cloud Run** (port `8080`, gzip, security headers, health check)
- `app.yaml` — Static hosting configuration for **Google App Engine Standard**
- `deploy-gcp.sh` — One-command deployment script for Cloud Run, Cloud Storage, or App Engine

## Privacy Note

For public web security, the following sensitive items from the original PDF were **intentionally omitted**:
- Passport number and expiry date
- Date of birth
- Full residential street address (replaced with *Calicut & Malappuram, Kerala, India*)

## Deploy to Google Cloud

Make sure you have authenticated with `gcloud` (`gcloud auth login` on your machine, or connect the **Google Cloud: Antigravity Apps** plugin in Antigravity).

### Option 1: Cloud Run (Recommended — HTTPS + Custom Domain + Low Cost)

Deploys in Mumbai (`asia-south1`) by default with generous free-tier capacity:

```bash
chmod +x deploy-gcp.sh
./deploy-gcp.sh cloudrun YOUR_PROJECT_ID asia-south1 niyas-profile
```

### Option 2: Cloud Storage Static Hosting

```bash
./deploy-gcp.sh storage YOUR_PROJECT_ID your-unique-bucket-name
```

*(For HTTPS on a custom domain with Cloud Storage, place a Cloud Load Balancer in front of the bucket, or use Cloud Run which provides HTTPS automatically.)*

### Option 3: App Engine Standard

```bash
./deploy-gcp.sh appengine YOUR_PROJECT_ID
```

## Updating Content

- Edit `index.html` directly to update roles, contact details, or bio text.
- Replace `assets/portrait.jpg` to swap the headshot.
- Use the **Save PDF** button on the site to generate a clean, print-ready CV directly from the browser.
