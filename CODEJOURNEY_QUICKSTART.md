# CodeJourney Quick Start Guide

> 🚀 Auto-generated tweets about your development progress

## ⚡ Quick Start (5 minutes)

### 1. Start Auto-Claude
```bash
cd /Users/davidr/dev/personal/biz/tools/Auto-Claude/apps/frontend
pnpm run dev
```

### 2. Open CodeJourney
- Click **"CodeJourney"** in sidebar, OR
- Press **`J`** keyboard shortcut

### 3. Generate Your First Tweet
- Click **"Generate Tweet"** button
- Select a completed task
- Review and post to Twitter!

## ✅ Configuration Status

All configuration complete! ✨

| Component           | Status | Details                                  |
| ------------------- | ------ | ---------------------------------------- |
| Auto-Claude `.env`  | ✅     | Agent path, features enabled             |
| ElizaOS `.env`      | ✅     | Twitter + Anthropic API keys configured  |
| TypeScript Build    | ✅     | All components compile successfully      |
| Production Bundle   | ✅     | CodeJourney UI bundled and ready         |

## 🧪 Testing

### Option 1: Standalone Agent Test
```bash
cd /Users/davidr/dev/personal/biz/tools/eliza/packages/project-starter
bun run test-ipc-mode.ts
```
Expected: Agent starts in IPC mode and generates a test tweet

### Option 2: Full Integration Test
1. Start Auto-Claude: `pnpm run dev`
2. Open CodeJourney panel (sidebar or `J`)
3. Click "Generate Tweet"
4. Select a task
5. Review generated tweet

### Option 3: Auto-Generation Test
1. Complete a task in Auto-Claude
2. Task moves to "AI Review" or "Human Review"
3. Check CodeJourney panel for auto-generated tweet

## 📚 Documentation

| Document                           | Purpose                        |
| ---------------------------------- | ------------------------------ |
| `guides/CODE_JOURNEY_SETUP.md`     | Complete setup & configuration |
| `guides/CODEJOURNEY_TESTING.md`    | Comprehensive testing guide    |
| `CODEJOURNEY_QUICKSTART.md` (this) | Quick reference                |

## 🎯 Features

### Available Now ✅
- ✅ Manual tweet generation
- ✅ Automatic generation on task completion
- ✅ Copy to clipboard
- ✅ Regenerate with different content
- ✅ Post directly to Twitter
- ✅ Archive management
- ✅ Rate limiting (10 tweets/hour)

### Tweet Actions by Status

**Draft** → Post | Copy | Regenerate | Delete
**Copied** → Post | Regenerate | Archive
**Posted** → View on Twitter | Archive

## ⚙️ Configuration

### Auto-Claude Frontend `.env`
```bash
CODE_JOURNEY_AGENT_PATH=/Users/davidr/dev/personal/biz/tools/eliza/packages/project-starter
CODE_JOURNEY_ENABLED=true
CODE_JOURNEY_AUTO_GENERATE=true
CODE_JOURNEY_MAX_TWEETS_PER_HOUR=10
```

### ElizaOS Agent `.env`
```bash
# Already configured ✅
TWITTER_API_KEY=<configured>
TWITTER_API_SECRET=<configured>
TWITTER_ACCESS_TOKEN=<configured>
TWITTER_ACCESS_TOKEN_SECRET=<configured>
ANTHROPIC_API_KEY=<configured>
```

## 🔧 Troubleshooting

| Issue                      | Quick Fix                                      |
| -------------------------- | ---------------------------------------------- |
| "Disconnected" status      | Check agent path in `.env`, restart app        |
| No auto-generation         | Verify `CODE_JOURNEY_AUTO_GENERATE=true`       |
| Tweets too long            | Use "Regenerate" button for shorter version    |
| Agent won't start          | `cd` to agent path, run `bun install`          |
| Rate limit hit             | Wait 1 hour or increase `MAX_TWEETS_PER_HOUR`  |

## 💡 Tips

- **Keyboard Shortcut**: Press `J` anywhere in Auto-Claude to open CodeJourney
- **Character Limit**: Tweets are auto-truncated to 280 characters
- **Context Quality**: Better task specs = better tweets
- **Rate Limiting**: Default 10/hour prevents spam, adjust as needed
- **Archive**: Posted/copied tweets auto-archive for reference

## 🎉 What's Next?

1. **Test It**: Run the IPC test script to verify
2. **Complete a Task**: See auto-generation in action
3. **Customize**: Edit ElizaOS character for different tweet tone
4. **Share**: Post your development progress on Twitter!

---

**Need Help?** Check `guides/CODEJOURNEY_TESTING.md` for detailed testing procedures.

**Built with**: ElizaOS + Twitter API v2 + Claude AI ⚡
