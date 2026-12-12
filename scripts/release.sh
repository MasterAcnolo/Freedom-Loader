#!/bin/bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
VERSION=$(node -p "require('$ROOT_DIR/package.json').version")

if [[ "$VERSION" == *"-preview"* ]]; then
    echo "Error: The current version ($VERSION) is a 'preview"
    echo "Unable to launch release pipeline. Please update the package.json with a stable version.."
    exit 1
fi

TAG="$VERSION"

# Parse arguments
PUBLISH_SNAP=false
PUBLISH_COPR=false
DRY_RUN=false

for arg in "$@"; do
    case $arg in
        --snap)    PUBLISH_SNAP=true ;;
        --copr)    PUBLISH_COPR=true ;;
        --publish) PUBLISH_SNAP=true; PUBLISH_COPR=true ;;
        --dry-run) DRY_RUN=true ;;
        *) echo "Unknown Argument : $arg" ; exit 1 ;;
    esac
done

if [ "$PUBLISH_SNAP" = false ] && [ "$PUBLISH_COPR" = false ]; then
    echo "Nothing to publish. Use --snap, --copr, or --publish."
    exit 1
fi

echo ""
echo "============================================"
echo "  Freedom Loader - Store Publisher"
echo "  Version  : $VERSION"
echo "  Tag      : $TAG"
echo "  Snap     : $PUBLISH_SNAP"
echo "  COPR     : $PUBLISH_COPR"
echo "  Dry run  : $DRY_RUN"
echo "============================================"
echo ""

# ------------------------------------------------------------
# Step 0.1 - Check Dependencies
# ------------------------------------------------------------
echo "[0/2] Checking dependencies..."

command -v gh >/dev/null 2>&1 || { echo "'gh' CLI missing, need to be installed (https://cli.github.com/)."; exit 1; }

if [ "$PUBLISH_SNAP" = true ] && [ "$DRY_RUN" = false ]; then
    command -v snapcraft >/dev/null 2>&1 || { echo "'snapcraft' missing, need to be installed."; exit 1; }
fi

if [ "$PUBLISH_COPR" = true ] && [ "$DRY_RUN" = false ]; then
    command -v copr-cli >/dev/null 2>&1 || { echo "'copr-cli' missing, need to be installed."; exit 1; }
fi

echo "All dependencies found"

# ------------------------------------------------------------
# Step 0.2 - Prepare Temporary Workspace
# ------------------------------------------------------------
echo "[0/2] Preparing temporary workspace..."
WORK_DIR="$ROOT_DIR/.release-artifacts"
rm -rf "$WORK_DIR"
mkdir -p "$WORK_DIR"
trap 'rm -rf "$WORK_DIR"' EXIT
echo "Workspace ready (.release-artifacts/)"

# ------------------------------------------------------------
# Step 1 - Fetch Artifacts from GitHub Release & CI Run
# Builds are handled by GitHub Actions; this step only pulls
# the artifacts needed for store publication.
# ------------------------------------------------------------
echo "[1/2] Fetching artifacts from GitHub..."

SNAP_FILE="$WORK_DIR/freedom-loader_${VERSION}_amd64.snap"
SRPM_PATTERN="$WORK_DIR/freedom-loader-${VERSION}-1"*.src.rpm

if [ "$PUBLISH_SNAP" = true ]; then
    if [ "$DRY_RUN" = false ]; then
        gh release download "$TAG" \
            --pattern "freedom-loader_${VERSION}_amd64.snap" \
            --dir "$WORK_DIR"
        echo "Snap artifact downloaded"
    else
        echo "  [DRY RUN] gh release download $TAG (snap skipped)"
    fi
fi

if [ "$PUBLISH_COPR" = true ]; then
    if [ "$DRY_RUN" = false ]; then
        RUN_ID=$(gh run list --workflow=release.yml --status=success --limit=1 --json databaseId --jq '.[0].databaseId')
        [ -n "$RUN_ID" ] || { echo "No successful 'release.yml' workflow run found."; exit 1; }
        gh run download "$RUN_ID" --name linux-srpm --dir "$WORK_DIR"
        echo "SRPM artifact downloaded from run #$RUN_ID"
    else
        echo "  [DRY RUN] gh run download linux-dist (COPR skipped)"
    fi
fi

# ------------------------------------------------------------
# Step 2 - Publish to package stores
# Snap and COPR are opt-in via --snap, --copr, or --publish.
# Run after the GitHub release is published (not the draft),
# so store users always get the same version as GitHub users.
# ------------------------------------------------------------
echo "[2/2] Publishing to package stores..."

if [ "$PUBLISH_SNAP" = true ]; then
    echo "  Publishing to Snap Store..."
    if [ "$DRY_RUN" = false ]; then
        export PATH=$PATH:/var/lib/snapd/snap/bin
        snapcraft upload "$SNAP_FILE" --release=stable
        echo "  Snap published"
    else
        echo "  [DRY RUN] snapcraft upload (skipped)"
    fi
else
    echo "  Snap: skipped (use --snap or --publish to enable)"
fi

if [ "$PUBLISH_COPR" = true ]; then
    echo "  Publishing to COPR..."
    if [ "$DRY_RUN" = false ]; then
        copr-cli build freedom-loader $SRPM_PATTERN
        echo "  COPR build triggered"
    else
        echo "  [DRY RUN] copr-cli build (skipped)"
    fi
else
    echo "  COPR: skipped (use --copr or --publish to enable)"
fi

# ------------------------------------------------------------
# Done - Summary
# ------------------------------------------------------------
echo ""
echo "============================================"
echo "  Store publishing complete."
if [ "$PUBLISH_SNAP" = false ] || [ "$PUBLISH_COPR" = false ]; then
echo ""
echo "  Remaining targets:"
[ "$PUBLISH_SNAP" = false ] && echo "  - Snap  : bash scripts/release.sh --snap"
[ "$PUBLISH_COPR" = false ] && echo "  - COPR  : bash scripts/release.sh --copr"
fi
echo "============================================"