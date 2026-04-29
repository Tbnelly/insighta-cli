# Insighta CLI

Command-line interface for the Insighta Labs profile query engine. Login via GitHub OAuth, query profiles, and export data — all from your terminal.

## Installation

```bash
git clone https://github.com/yourname/insighta-cli
cd insighta-cli
npm install
cp .env.example .env
```

Add your credentials to `.env`:
```env
GITHUB_CLIENT_ID=your_github_client_id
INSIGHTA_API_URL=https://insighta-query-engine.vercel.app
```

---

## Commands

### Login
```bash
node bin/insighta.js login
```
Opens GitHub in your browser. Approve the request — the CLI polls the backend and saves your credentials automatically.

Credentials are saved to `~/.insighta/credentials.json` with mode `0600` (owner read/write only).

### Show current user
```bash
node bin/insighta.js whoami
```

### Query profiles
```bash
# All profiles (paginated)
node bin/insighta.js profiles

# Filter by gender
node bin/insighta.js profiles --gender female

# Filter by country
node bin/insighta.js profiles --country NG

# Filter by age group
node bin/insighta.js profiles --age-group adult

# Combine filters
node bin/insighta.js profiles --gender female --country NG --age-group adult

# Sort results
node bin/insighta.js profiles --sort-by age --order desc

# Paginate
node bin/insighta.js profiles --page 2 --limit 20

# Natural language search
node bin/insighta.js profiles --search "show me senior males from Nigeria"
node bin/insighta.js profiles --search "adult females from Kenya"
```

### Export to CSV
```bash
# Export all profiles
node bin/insighta.js export

# Export with filters
node bin/insighta.js export --gender female --output females.csv
node bin/insighta.js export --country ZA --age-group adult --output za-adults.csv

# Custom output path
node bin/insighta.js export --output /path/to/my-data.csv
```

### Logout
```bash
node bin/insighta.js logout
```
Revokes tokens on the backend and clears `~/.insighta/credentials.json`.

---

## All Options

### `profiles` command
| Flag | Short | Description |
|---|---|---|
| `--gender` | `-g` | Filter by gender (male/female) |
| `--country` | `-c` | Filter by country code (NG, ZA, KE...) |
| `--age-group` | `-a` | Filter by age group (child/teenager/adult/senior) |
| `--min-age` | | Minimum age |
| `--max-age` | | Maximum age |
| `--sort-by` | `-s` | Sort field (age, gender_probability, created_at) |
| `--order` | `-o` | Sort direction (asc/desc) |
| `--page` | `-p` | Page number (default: 1) |
| `--limit` | `-l` | Results per page (default: 10, max: 50) |
| `--search` | | Natural language search query |

### `export` command
| Flag | Description |
|---|---|
| `--gender` | Filter by gender |
| `--country` | Filter by country code |
| `--age-group` | Filter by age group |
| `--min-age` | Minimum age |
| `--max-age` | Maximum age |
| `--sort-by` | Sort field |
| `--order` | Sort direction |
| `--output` | Output file path (default: insighta-export-YYYY-MM-DD.csv) |

---

## How Login Works

The CLI uses the same GitHub OAuth callback URL as the web portal — no separate callback URL needed.

```
1. CLI generates a random sessionId (32 bytes)
2. Opens: github.com/login/oauth/authorize?state=<sessionId>__cli
3. User approves on GitHub
4. GitHub redirects to the backend callback URL
5. Backend detects "__cli" in state, stores tokens keyed by sessionId
6. CLI polls GET /api/v1/auth/cli-token?session=<sessionId> every 2 seconds
7. Backend returns tokens (one-time pickup, record deleted immediately)
8. CLI saves to ~/.insighta/credentials.json
```

## Token Auto-Refresh

The CLI automatically refreshes your access token when it expires. If a request returns `401 TOKEN_EXPIRED`, the CLI silently calls the refresh endpoint, saves the new token, and retries the original request. You never need to login again until your refresh token expires (7 days).

---

## Environment Variables

```env
# GitHub OAuth App Client ID
GITHUB_CLIENT_ID=your_github_client_id

# Backend API URL
INSIGHTA_API_URL=https://insighta-query-engine.vercel.app
```