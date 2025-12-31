# AGENTS.md

Cross-tool compatible documentation for AI coding assistants.

## Project Overview

Auto Claude is a multi-agent autonomous coding framework that builds software through coordinated AI agent sessions. It uses the Claude Code SDK to run agents in isolated workspaces with security controls.

**Tech Stack:**
- **Backend**: Python 3.12+ (claude-agent-sdk, graphiti-core, python-dotenv)
- **Frontend**: Electron + React 19 + TypeScript + Tailwind CSS 4
- **Package Managers**: uv (Python), pnpm preferred for Node.js
- **Build Tools**: electron-vite, Vite
- **Testing**: pytest (backend), vitest + Playwright (frontend)

## Directory Structure

```
auto-claude/
├── apps/
│   ├── backend/           # Python CLI framework
│   │   ├── agents/        # Agent implementations (coder, planner, memory)
│   │   ├── analysis/      # Project analysis and security scanning
│   │   ├── cli/           # CLI command handlers
│   │   ├── context/       # Context discovery and building
│   │   ├── core/          # Core client, auth, workspace, worktree
│   │   ├── memory/        # File-based and graph memory systems
│   │   ├── prompts/       # Agent prompt templates (.md files)
│   │   ├── qa/            # QA review and fix logic
│   │   ├── security/      # Command allowlisting and sandboxing
│   │   └── spec/          # Spec creation and validation
│   └── frontend/          # Electron desktop UI
│       └── src/
│           ├── main/      # Electron main process
│           ├── preload/   # Electron preload scripts
│           ├── renderer/  # React UI components
│           └── shared/    # Shared types and utilities
├── guides/                # User documentation
├── scripts/               # Build and utility scripts
└── tests/                 # Backend test suite
```

## Commands

### Setup

```bash
# Install all dependencies
npm run install:all

# Or separately:
cd apps/backend && uv venv && uv pip install -r requirements.txt
cd apps/frontend && pnpm install

# Set up OAuth token
claude setup-token
# Add to .env at project root: CLAUDE_CODE_OAUTH_TOKEN=your-token
```

### Running

```bash
# Desktop app (production)
npm start

# Desktop app (development)
npm run dev

# CLI only
cd apps/backend
python run.py --spec 001
python run.py --list
```

### Spec Workflow

```bash
cd apps/backend

# Create spec interactively
python spec_runner.py --interactive

# Create from task
python spec_runner.py --task "Add feature X"

# Run build
python run.py --spec 001

# Review/merge/discard
python run.py --spec 001 --review
python run.py --spec 001 --merge
python run.py --spec 001 --discard
```

### Testing

```bash
# Backend tests
apps/backend/.venv/bin/pytest tests/ -v
apps/backend/.venv/bin/pytest tests/ -m "not slow"  # Skip slow tests

# Frontend tests
cd apps/frontend && pnpm test
cd apps/frontend && pnpm test:e2e

# From root
npm run test:backend
```

### Linting

```bash
# Backend (Python)
ruff check apps/backend/
ruff format apps/backend/

# Frontend (TypeScript/React)
cd apps/frontend && pnpm lint
cd apps/frontend && pnpm lint:fix
cd apps/frontend && pnpm typecheck
```

### Building

```bash
npm run build
npm run package:mac
npm run package:win
npm run package:linux
```

## Code Style

### Python (Backend)

- Formatter: Ruff
- Style: Double quotes, space indentation
- Rules: pycodestyle (E/W), Pyflakes (F), isort (I), flake8-bugbear (B), pyupgrade (UP)
- Line length: Handled by formatter (no E501)
- Type hints encouraged but not enforced

### TypeScript/React (Frontend)

- Linter: ESLint with typescript-eslint
- Style: React 19 (no `React.` prefix needed)
- Rules:
  - `@typescript-eslint/no-explicit-any`: warn
  - `react-hooks/rules-of-hooks`: error
  - `no-console`: warn (allow `warn`, `error`)
- Unused vars: Prefix with `_` to ignore

## Architecture Patterns

### Agent Pipeline

1. **Spec Creation** (3-8 phases based on complexity):
   - SIMPLE: Discovery → Quick Spec → Validate
   - STANDARD: Discovery → Requirements → Context → Spec → Plan → Validate
   - COMPLEX: Full pipeline with Research and Self-Critique

2. **Implementation** (multi-session build):
   - Planner Agent → Coder Agent → QA Reviewer → QA Fixer (loop)

### Worktree Isolation

- Each spec gets an isolated git worktree in `.worktrees/{spec-name}/`
- Branch pattern: `auto-claude/{spec-name}`
- No automatic pushes to remote
- User explicitly merges with `--merge`

### Security Model

Three layers:
1. OS Sandbox for Bash commands
2. Filesystem restricted to project directory
3. Dynamic command allowlist based on project analysis

Security profile cached in `.auto-claude-security.json`.

### Memory System

Auto-Claude uses a dual-layer memory architecture:

1. **File-Based Memory** (primary, always available):
   - Zero dependencies, human-readable
   - Stored in `specs/XXX/memory/`
   - Session insights, patterns, gotchas, codebase map

2. **Graphiti Graph Memory** (optional, requires configuration):
   - Graph database with semantic search (LadybugDB - embedded, no Docker)
   - Cross-session context retrieval
   - Multi-provider support for LLM and embeddings

#### Configuring Graphiti (Per-Project)

**Important:** Graphiti configuration is **per-project**. Each project needs its own `.env` file at the project root.

**Setup steps:**

1. Create `.env` in your project root:
   ```bash
   # Example: ~/my-app/.env (NOT ~/Auto-Claude/apps/backend/.env)
   GRAPHITI_ENABLED=true
   GRAPHITI_LLM_PROVIDER=google
   GRAPHITI_EMBEDDER_PROVIDER=google
   GOOGLE_API_KEY=your-api-key-here
   ```

2. Restart Auto-Claude

3. Verify in Memories tab:
   - ✅ **Connected** = Working
   - ⚠️ **Not Available** = Missing or invalid config

**Provider options:**
- **LLM**: openai, anthropic, azure, ollama, google
- **Embeddings**: openai, voyage, azure, ollama, google

**Required environment variables by provider:**
- Google AI: `GOOGLE_API_KEY`
- OpenAI: `OPENAI_API_KEY`
- Anthropic: `ANTHROPIC_API_KEY`
- Azure: `AZURE_OPENAI_API_KEY`, `AZURE_OPENAI_ENDPOINT`, `AZURE_OPENAI_DEPLOYMENT`
- Ollama: `OLLAMA_BASE_URL` (defaults to `http://localhost:11434`)
- Voyage AI: `VOYAGE_API_KEY` (embeddings only)

**Why per-project?**
- Different projects can use different providers
- API keys are isolated to specific projects
- Enable/disable independently per project
- Team members can have different configurations

## Important Notes

- Per-project data stored in `.auto-claude/specs/` (gitignored)
- Agent prompts are in `apps/backend/prompts/*.md`
- Always use `pnpm` instead of `npm` for Node.js operations
- Python requires 3.12+ for full feature support (Graphiti memory)
- Electron requires Node.js 24+
