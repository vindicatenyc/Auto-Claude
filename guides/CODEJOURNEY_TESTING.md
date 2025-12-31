# CodeJourney Integration Testing Guide

This guide walks you through testing the CodeJourney integration end-to-end.

## Configuration Summary ✅

All configuration steps have been completed:

### 1. Auto-Claude Configuration
**File**: `/apps/frontend/.env`

```bash
CODE_JOURNEY_AGENT_PATH=/Users/davidr/dev/personal/biz/tools/eliza/packages/project-starter
CODE_JOURNEY_ENABLED=true
CODE_JOURNEY_AUTO_GENERATE=true
CODE_JOURNEY_MAX_TWEETS_PER_HOUR=10
```

### 2. ElizaOS Agent Configuration
**File**: `/eliza/packages/project-starter/.env`

Twitter API credentials configured:
- ✅ TWITTER_API_KEY
- ✅ TWITTER_API_SECRET
- ✅ TWITTER_ACCESS_TOKEN
- ✅ TWITTER_ACCESS_TOKEN_SECRET
- ✅ ANTHROPIC_API_KEY (for Claude)

### 3. Build Status
- ✅ TypeScript compilation successful
- ✅ Production build completed
- ✅ CodeJourney components bundled in renderer

## Testing Procedure

### Test 1: ElizaOS Agent IPC Mode (Standalone)

This test verifies the CodeJourney agent can run in IPC mode independently:

```bash
# Navigate to ElizaOS project
cd /Users/davidr/dev/personal/biz/tools/eliza/packages/project-starter

# Run the IPC mode test script
bun run test-ipc-mode.ts
```

**Expected Output**:
```
🧪 Testing CodeJourney IPC Mode
📡 Starting CodeJourney agent in IPC mode...
⏳ Waiting for agent to initialize...

✅ Agent is ready in IPC mode

🧪 Test 1: Generating tweet...
📤 Sending: { type: 'generate-tweet', id: 'test-1', context: {...} }

📨 Received message: { type: 'generate-tweet-response', ... }
✅ Received tweet generation response
📝 Generated tweet:
────────────────────────────────────────────────────────────
Just shipped a major update! 🚀 Implemented OAuth 2.0 authentication,
JWT token management, and user session handling. Building secure,
scalable auth systems. #WebDev #Authentication
────────────────────────────────────────────────────────────

✅ Test 1 passed: Tweet generated successfully
✅ Tweet length: 234/280 characters

============================
📊 Test Results
============================
✅ Tests Passed: 3
❌ Tests Failed: 0
============================

🎉 All tests passed! CodeJourney IPC mode is working correctly.
```

**If tests fail**, check:
- ElizaOS dependencies installed: `bun install`
- Twitter credentials in `.env` file
- Anthropic API key configured
- No other process using IPC communication

---

### Test 2: Auto-Claude GUI Integration (Full Stack)

This test verifies the complete integration through the Auto-Claude UI:

#### Step 2.1: Start Auto-Claude

```bash
cd /Users/davidr/dev/personal/biz/tools/Auto-Claude/apps/frontend
pnpm run dev
```

**Expected**: Electron window opens with Auto-Claude UI

#### Step 2.2: Open CodeJourney Panel

1. In the Auto-Claude sidebar, click **"CodeJourney"** (or press `J`)
2. You should see the CodeJourney interface with two tabs:
   - **Active** (draft and pending tweets)
   - **Archived** (posted and copied tweets)

**Expected UI**:
```
┌─────────────────────────────────────────────────┐
│ CodeJourney                    [Generate Tweet] │
├─────────────────────────────────────────────────┤
│ [Active] [Archived]                             │
├─────────────────────────────────────────────────┤
│ Date         Task              Tweet    Actions │
│ (empty state)                                    │
│                                                  │
│ No tweets yet                                   │
│ Complete a task to auto-generate tweets         │
└─────────────────────────────────────────────────┘
```

#### Step 2.3: Check Connection Status

Look for these indicators:
- ✅ **Connected**: Green indicator, CodeJourney agent running
- ❌ **Disconnected**: Red indicator, check console for errors

**Console Logs** (View → Toggle Developer Tools → Console):
```
[CodeJourneyService] Initializing CodeJourney for project: <project-id>
[CodeJourneyService] Starting agent process...
[CodeJourneyService] Agent started with PID: <pid>
[CodeJourneyService] Agent ready signal received
```

#### Step 2.4: Manual Tweet Generation

1. Click **"Generate Tweet"** button
2. Select a completed task from your project
3. Wait for tweet generation (5-10 seconds)
4. Verify tweet appears in the Active tab

**Expected**:
- Tweet row appears with:
  - ✅ Date (today's date)
  - ✅ Task name
  - ✅ Tweet text (≤280 characters)
  - ✅ Status badge: "Draft"
  - ✅ Action buttons: Post, Copy, Regenerate, Delete

#### Step 2.5: Test Tweet Actions

**Test Copy to Clipboard**:
1. Click **Copy** button on a draft tweet
2. Paste somewhere to verify (Cmd+V / Ctrl+V)
3. Status should change to "Copied"

**Test Regenerate**:
1. Click **Regenerate** button
2. Tweet text should update with new content
3. Status remains "Draft"

**Test Archive**:
1. On a copied tweet, click **Archive**
2. Tweet moves to "Archived" tab
3. Verify it appears in the archived list

**Test Post to Twitter** (Optional - will post publicly):
1. Click **Post** button on a draft tweet
2. Confirm in the dialog
3. Wait for posting (3-5 seconds)
4. Status changes to "Posted"
5. "View on Twitter" link appears
6. Click link to verify tweet on Twitter

---

### Test 3: Automatic Tweet Generation

This tests the full workflow of automatic tweet generation on task completion:

#### Step 3.1: Create or Select a Task

In Auto-Claude:
1. Go to Kanban board
2. Create a new task or select an existing one in "In Progress"

#### Step 3.2: Complete the Task

1. Start the task (or ensure it's already started)
2. Wait for the task to complete and move to:
   - **"AI Review"** status, OR
   - **"Human Review"** status

#### Step 3.3: Verify Auto-Generation

When task status changes:

**Expected Behavior**:
1. Auto-Claude backend detects status change via TaskCompletionMonitor
2. CodeJourney agent generates tweet automatically
3. New tweet appears in CodeJourney → Active tab
4. Notification (optional): "Tweet auto-generated for task: <name>"

**Console Logs**:
```
[TaskCompletionMonitor] Task status changed: <task-id> (in_progress → ai_review)
[TaskCompletionMonitor] Auto-generating tweet for task: <task-name>
[CodeJourneyService] Generating tweet for task <task-id>
[CodeJourneyService] Tweet generated successfully
[TaskCompletionMonitor] Tweet auto-generated: <tweet-id>
```

#### Step 3.4: Verify Tweet Content

The auto-generated tweet should include:
- ✅ Task name or feature description
- ✅ Key accomplishments from task spec
- ✅ Relevant hashtags or emojis
- ✅ Professional tone
- ✅ Length ≤ 280 characters

**Example Auto-Generated Tweet**:
```
Just completed a major feature update! 🎉

✅ New user authentication system
✅ OAuth 2.0 integration
✅ Session management

Shipping secure, scalable solutions for better UX.

#WebDev #SoftwareEngineering #BuildInPublic
```

---

### Test 4: Rate Limiting

Verify rate limiting prevents excessive tweet generation:

#### Test Setup
Set aggressive auto-generation:
```bash
# In Auto-Claude .env
CODE_JOURNEY_MAX_TWEETS_PER_HOUR=3
```

#### Test Procedure
1. Complete 5 tasks rapidly (within 1 hour)
2. Verify only 3 tweets are auto-generated
3. 4th and 5th tasks should skip auto-generation

**Console Logs**:
```
[TaskCompletionMonitor] Rate limit reached (3/3 tweets this hour)
[TaskCompletionMonitor] Skipping auto-generation for task: <task-id>
```

---

## Troubleshooting

### Issue: CodeJourney Panel Shows "Disconnected"

**Possible Causes**:
1. Agent path incorrect in `.env`
2. ElizaOS dependencies not installed
3. Twitter credentials missing

**Solutions**:
```bash
# Verify agent path exists
ls /Users/davidr/dev/personal/biz/tools/eliza/packages/project-starter

# Install dependencies
cd /Users/davidr/dev/personal/biz/tools/eliza/packages/project-starter
bun install

# Verify .env file
cat .env | grep TWITTER_API_KEY
cat .env | grep ANTHROPIC_API_KEY
```

### Issue: No Tweets Auto-Generated

**Check**:
1. `CODE_JOURNEY_AUTO_GENERATE=true` in Auto-Claude `.env`
2. Task reached "ai_review" or "human_review" status
3. Not rate-limited (check console logs)
4. CodeJourney panel shows "Connected"

### Issue: Tweets Are Too Long (>280 chars)

**This is a bug**. Report with example:
1. Copy the generated tweet text
2. Check character count
3. Report in GitHub issues with context

**Workaround**: Use Regenerate button to get shorter version

### Issue: Agent Crashes or Restarts

**Check console logs**:
```
[CodeJourneyService] Agent process exited with code 1
```

**Common causes**:
- Twitter API credentials invalid
- Anthropic API rate limit exceeded
- Memory issues (check Activity Monitor)

**Solution**:
1. Verify API credentials valid
2. Check API quotas in developer portals
3. Restart Auto-Claude

---

## Performance Benchmarks

Expected performance metrics:

| Operation                  | Expected Time | Notes                       |
| -------------------------- | ------------- | --------------------------- |
| Agent startup              | 3-5 seconds   | First time is slower        |
| Manual tweet generation    | 5-10 seconds  | Uses Claude API             |
| Auto tweet generation      | 5-10 seconds  | Background process          |
| Post to Twitter            | 2-3 seconds   | Twitter API latency         |
| Copy to clipboard          | Instant       | Local operation             |
| Regenerate tweet           | 5-10 seconds  | New API call to Claude      |
| Archive/Delete             | Instant       | Local file system operation |

---

## Success Criteria Checklist

- [ ] **Test 1 passed**: IPC mode test script completes successfully
- [ ] **CodeJourney panel accessible**: Sidebar shows CodeJourney option
- [ ] **Agent connects**: "Connected" status indicator shown
- [ ] **Manual generation works**: Can generate tweets on demand
- [ ] **Auto-generation works**: Tweets created when tasks complete
- [ ] **All actions work**: Post, Copy, Regenerate, Delete, Archive
- [ ] **Tweets valid**: All under 280 characters
- [ ] **Rate limiting works**: Respects configured tweet limit
- [ ] **Twitter posting works**: Tweets appear on Twitter timeline
- [ ] **Archive works**: Archived tweets accessible in Archived tab

---

## Next Steps

After successful testing:

1. **Adjust Configuration**: Tune `CODE_JOURNEY_MAX_TWEETS_PER_HOUR` for your workflow
2. **Customize Character**: Edit ElizaOS character for different tweet tone
3. **Monitor Usage**: Check Twitter API usage in Developer Portal
4. **Share Progress**: Post generated tweets about your development!

---

## Support

If you encounter issues:

1. Check console logs (View → Toggle Developer Tools)
2. Review ElizaOS agent logs
3. Verify all configuration in this guide
4. Report bugs in GitHub Issues with:
   - Console logs
   - Configuration (redact API keys!)
   - Steps to reproduce

Happy building! 🚀
