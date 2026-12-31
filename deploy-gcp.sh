#!/usr/bin/env bash
set -euo pipefail

# Deploy Niyas Moozhikchalil's profile site to Google Cloud.
# Usage:
#   ./deploy-gcp.sh cloudrun <PROJECT_ID> [REGION] [SERVICE_NAME]
#   ./deploy-gcp.sh storage  <PROJECT_ID> <BUCKET_NAME>
#   ./deploy-gcp.sh appengine <PROJECT_ID>

MODE="${1:-}"
PROJECT_ID="${2:-}"

if [[ -z "$MODE" || -z "$PROJECT_ID" ]]; then
  cat <<'EOF'
Usage:
  ./deploy-gcp.sh cloudrun  <PROJECT_ID> [REGION=asia-south1] [SERVICE=niyas-profile]
  ./deploy-gcp.sh storage   <PROJECT_ID> <BUCKET_NAME>
  ./deploy-gcp.sh appengine <PROJECT_ID>
EOF
  exit 1
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

gcloud config set project "$PROJECT_ID"

case "$MODE" in
  cloudrun)
    REGION="${3:-asia-south1}"
    SERVICE_NAME="${4:-niyas-profile}"
    gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com
    gcloud run deploy "$SERVICE_NAME" \
      --source . \
      --region "$REGION" \
      --allow-unauthenticated \
      --port 8080 \
      --cpu 1 \
      --memory 256Mi \
      --max-instances 3
    ;;

  storage)
    BUCKET_NAME="${3:-}"
    if [[ -z "$BUCKET_NAME" ]]; then
      echo "Error: BUCKET_NAME is required for storage deployment." >&2
      exit 1
    fi
    gcloud storage buckets create "gs://${BUCKET_NAME}" \
      --location=asia-south1 \
      --uniform-bucket-level-access || true
    gcloud storage buckets update "gs://${BUCKET_NAME}" \
      --web-main-page-suffix=index.html \
      --web-error-page=index.html
    gcloud storage cp -r index.html styles.css script.js assets "gs://${BUCKET_NAME}/"
    gcloud storage buckets add-iam-policy-binding "gs://${BUCKET_NAME}" \
      --member=allUsers \
      --role=roles/storage.objectViewer
    echo "Public URL: https://storage.googleapis.com/${BUCKET_NAME}/index.html"
    ;;

  appengine)
    gcloud app deploy app.yaml --quiet
    gcloud app browse --no-launch-browser
    ;;

  *)
    echo "Unknown mode: $MODE (expected: cloudrun | storage | appengine)" >&2
    exit 1
    ;;
esac
