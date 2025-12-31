# CodeJourney Setup Guide

CodeJourney is a feature that integrates an AI agent (powered by ElizaOS) with Twitter API v2 to automatically generate and post tweets about your development progress.

## Overview

When enabled, CodeJourney:
- Monitors task completions in Auto-Claude
- Generates tweet suggestions using Claude AI
- Displays tweets in a dedicated sidebar tab
- Allows posting directly to Twitter or copying to clipboard
- Archives sent/copied tweets for review

## Prerequisites

1. **ElizaOS CodeJourney Agent** - The ElizaOS project with Twitter plugin
2. **Twitter Developer Account** - Free tier provides 500 tweets/month
3. **Twitter API v2 Credentials** - OAuth 1.0a credentials (API Key, Secret, Access Token, Access Token Secret)

## Twitter API Setup

### 1. Create a Twitter Developer Account

1. Go to [Twitter Developer Portal](https://developer.twitter.com/en/portal/dashboard)
2. Sign in with your Twitter account
3. Apply for a Developer Account (free tier)
4. Create a new Project and App

### 2. Get API Credentials

1. In the Developer Portal, navigate to your App
2. Go to "Keys and tokens" tab
3. Generate/copy the following credentials:
   - **API Key** (Consumer Key)
   - **API Key Secret** (Consumer Secret)
   - **Access Token**
   - **Access Token Secret**

4. Ensure your App has **Read and Write** permissions:
   - Go to "Settings" → "User authentication settings"
   - Set App permissions to "Read and Write"
   - Save changes

### 3. Configure Twitter Rate Limits

Free tier limits:
- 500 tweet writes per month (~16 per day)
- 100 reads per month

CodeJourney respects these limits with configurable rate limiting.

## ElizaOS Agent Configuration

### 1. Locate Your ElizaOS Installation

If you cloned ElizaOS separately, note the path:
```
/path/to/eliza/packages/project-starter
```

If you want to bundle the agent with Auto-Claude, you can copy it to:
```
/Users/davidr/dev/personal/biz/tools/Auto-Claude/apps/frontend/code-journey-agent
```

### 2. Configure ElizaOS Environment

Create/edit the `.env` file in your ElizaOS project-starter directory:

```bash
# Twitter API v2 Credentials (OAuth 1.0a)
TWITTER_API_KEY=your-api-key-here
TWITTER_API_SECRET=your-api-secret-here
TWITTER_ACCESS_TOKEN=your-access-token-here
TWITTER_ACCESS_TOKEN_SECRET=your-access-token-secret-here

# AI Model Provider (at least one required)
ANTHROPIC_API_KEY=your-claude-api-key
# or
OPENAI_API_KEY=your-openai-api-key
```

### 3. Verify Twitter Credentials

Test your credentials before integrating with Auto-Claude:

```bash
cd /path/to/eliza/packages/project-starter
bun install
bun run build

# Test authentication
bun test-twitter.ts

# Test posting (optional)
bun post-test-tweet.ts
```

Expected output:
```
✓ Twitter API v2 authentication successful!
  Account: YourName (@yourusername)
  ID: 1234567890
```

## Auto-Claude Configuration

### 1. Configure Environment Variables

Copy the example file and edit it:

```bash
cd /Users/davidr/dev/personal/biz/tools/Auto-Claude/apps/frontend
cp .env.example .env
```

Edit `.env` and set:

```bash
# CodeJourney Agent Path
# Point to your ElizaOS project-starter directory
CODE_JOURNEY_AGENT_PATH=/path/to/eliza/packages/project-starter

# Enable CodeJourney
CODE_JOURNEY_ENABLED=true

# Auto-generate tweets on task completion
CODE_JOURNEY_AUTO_GENERATE=true

# Rate limiting (tweets per hour)
CODE_JOURNEY_MAX_TWEETS_PER_HOUR=10
```

### 2. Start Auto-Claude

```bash
cd /Users/davidr/dev/personal/biz/tools/Auto-Claude/apps/frontend
pnpm install
pnpm run dev
```

### 3. Access CodeJourney

1. Open Auto-Claude
2. Select/create a project
3. Click **CodeJourney** in the sidebar (or press **J**)
4. The CodeJourney agent will initialize automatically

## Using CodeJourney

### Automatic Tweet Generation

When `CODE_JOURNEY_AUTO_GENERATE=true`:

1. Complete a task in Auto-Claude
2. When the task status changes to "AI Review" or "Human Review"
3. CodeJourney automatically generates a tweet draft
4. Draft appears in the "Active" tab

### Manual Tweet Generation

1. Click **Generate Tweet** button
2. Select a task from your project
3. CodeJourney generates a tweet based on the task

### Tweet Actions

#### Draft Status
- **Post** - Post directly to Twitter
- **Copy** - Copy to clipboard (for manual posting)
- **Regenerate** - Generate a new tweet with different content
- **Delete** - Remove the tweet

#### Copied Status
- **Post** - Post to Twitter
- **Regenerate** - Generate a new version
- **Archive** - Move to archived tweets

#### Posted Status
- **View on Twitter** - Open tweet in browser
- **Archive** - Move to archived tweets

### Archived Tweets

View all posted/copied tweets in the **Archived** tab for reference.

## Troubleshooting

### CodeJourney Won't Start

1. **Check agent path**: Verify `CODE_JOURNEY_AGENT_PATH` points to the correct directory
   ```bash
   ls $CODE_JOURNEY_AGENT_PATH/package.json
   # Should show ElizaOS project-starter package.json
   ```

2. **Check Bun installation**: CodeJourney requires Bun runtime
   ```bash
   bun --version
   # Should show v1.x.x
   ```

3. **Check agent dependencies**:
   ```bash
   cd $CODE_JOURNEY_AGENT_PATH
   bun install
   bun run build
   ```

### Twitter API Errors

#### 401 Unauthorized
- Verify API credentials in ElizaOS `.env` file
- Ensure no extra spaces in credential values
- Try regenerating Access Token in Developer Portal

#### 403 Forbidden
- Check App permissions (must be "Read and Write")
- Verify your Developer Account is approved
- Check if your account is suspended

#### 429 Rate Limited
- You've exceeded Twitter API rate limits
- Free tier: 500 writes/month, 100 reads/month
- Wait for the rate limit window to reset
- Consider reducing `CODE_JOURNEY_MAX_TWEETS_PER_HOUR`

### Agent Process Issues

Check Electron logs:
```bash
# macOS
~/Library/Logs/Auto-Claude/main.log

# Linux
~/.config/Auto-Claude/logs/main.log

# Windows
%USERPROFILE%\AppData\Roaming\Auto-Claude\logs\main.log
```

Look for errors starting with `[CodeJourneyService]`.

### Tweet Generation Fails

1. **Check AI provider**: Verify `ANTHROPIC_API_KEY` or `OPENAI_API_KEY` in ElizaOS `.env`
2. **Check character config**: Verify `characters/codejourney.json` exists
3. **Check logs**: Look for errors in Electron logs

## Data Storage

Tweets are stored in your project directory:
```
your-project/
└── .auto-claude/
    └── tweets/
        ├── {uuid-1}.json
        ├── {uuid-2}.json
        └── ...
```

Each tweet is stored as a JSON file with metadata:
- Task information
- Tweet text
- Status (draft/copied/posted/archived)
- Posted date and Twitter tweet ID (if posted)

## Configuration Reference

### Auto-Claude Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `CODE_JOURNEY_AGENT_PATH` | `apps/frontend/code-journey-agent` | Path to ElizaOS project-starter |
| `CODE_JOURNEY_ENABLED` | `false` | Enable/disable CodeJourney feature |
| `CODE_JOURNEY_AUTO_GENERATE` | `true` | Auto-generate tweets on task completion |
| `CODE_JOURNEY_MAX_TWEETS_PER_HOUR` | `10` | Maximum tweets to generate per hour |

### ElizaOS Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `TWITTER_API_KEY` | Yes | Twitter API Key (Consumer Key) |
| `TWITTER_API_SECRET` | Yes | Twitter API Secret (Consumer Secret) |
| `TWITTER_ACCESS_TOKEN` | Yes | Twitter Access Token |
| `TWITTER_ACCESS_TOKEN_SECRET` | Yes | Twitter Access Token Secret |
| `ANTHROPIC_API_KEY` | One required | Claude API key for AI generation |
| `OPENAI_API_KEY` | One required | OpenAI API key for AI generation |

## Security Best Practices

1. **Never commit `.env` files** - They contain sensitive credentials
2. **Use environment variables** - Don't hardcode API keys
3. **Rotate credentials periodically** - Especially if exposed
4. **Use separate Twitter accounts** - Consider a dedicated development account for testing
5. **Monitor API usage** - Check Twitter Developer Portal for usage stats

## Advanced Configuration

### Custom Tweet Templates

Edit the character configuration in ElizaOS:
```bash
$CODE_JOURNEY_AGENT_PATH/characters/codejourney.json
```

Modify the `style` and `topics` sections to customize tweet tone and focus areas.

### Rate Limiting Strategy

For heavy development workflows:
- Set `CODE_JOURNEY_AUTO_GENERATE=false`
- Generate tweets manually only for major milestones
- Use `CODE_JOURNEY_MAX_TWEETS_PER_HOUR` conservatively

For public-facing projects:
- Set `CODE_JOURNEY_AUTO_GENERATE=true`
- Post automatically to keep followers updated
- Monitor Twitter API usage in Developer Portal

## Support

- **ElizaOS Issues**: [github.com/elizaos/eliza](https://github.com/elizaos/eliza)
- **Auto-Claude Issues**: [github.com/AndyMik90/Auto-Claude](https://github.com/AndyMik90/Auto-Claude)
- **Twitter API Docs**: [developer.twitter.com/en/docs/twitter-api](https://developer.twitter.com/en/docs/twitter-api)
