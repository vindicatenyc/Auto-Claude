#!/usr/bin/env node
/**
 * Debug script for CodeJourney integration
 * Checks configuration and service status
 */

const fs = require('fs');
const path = require('path');

console.log('🔍 CodeJourney Debug Diagnostic\n');

// Check 1: Environment file
console.log('1️⃣ Checking .env configuration...');
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  console.log('   ✅ .env file exists');
  const envContent = fs.readFileSync(envPath, 'utf-8');

  const agentPath = envContent.match(/CODE_JOURNEY_AGENT_PATH=(.+)/)?.[1];
  const enabled = envContent.match(/CODE_JOURNEY_ENABLED=(.+)/)?.[1];

  if (agentPath) {
    console.log(`   ✅ CODE_JOURNEY_AGENT_PATH: ${agentPath}`);
    if (fs.existsSync(agentPath)) {
      console.log('   ✅ Agent path exists');
    } else {
      console.log('   ❌ Agent path does NOT exist!');
    }
  } else {
    console.log('   ❌ CODE_JOURNEY_AGENT_PATH not set');
  }

  if (enabled === 'true') {
    console.log('   ✅ CODE_JOURNEY_ENABLED: true');
  } else {
    console.log('   ❌ CODE_JOURNEY_ENABLED not true (value: ' + enabled + ')');
  }
} else {
  console.log('   ❌ .env file does NOT exist!');
  console.log('   📝 Create it by copying: cp .env.example .env');
}

// Check 2: CodeJourney service file
console.log('\n2️⃣ Checking CodeJourney service files...');
const servicePath = path.join(__dirname, 'src/main/code-journey-service.ts');
if (fs.existsSync(servicePath)) {
  console.log('   ✅ code-journey-service.ts exists');
} else {
  console.log('   ❌ code-journey-service.ts NOT found!');
}

// Check 3: IPC handlers
const handlersPath = path.join(__dirname, 'src/main/ipc-handlers/code-journey-handlers.ts');
if (fs.existsSync(handlersPath)) {
  console.log('   ✅ code-journey-handlers.ts exists');
} else {
  console.log('   ❌ code-journey-handlers.ts NOT found!');
}

// Check 4: Frontend store
const storePath = path.join(__dirname, 'src/renderer/stores/code-journey-store.ts');
if (fs.existsSync(storePath)) {
  console.log('   ✅ code-journey-store.ts exists');
} else {
  console.log('   ❌ code-journey-store.ts NOT found!');
}

// Check 5: Build output
console.log('\n3️⃣ Checking build output...');
const outPath = path.join(__dirname, 'out');
if (fs.existsSync(outPath)) {
  console.log('   ✅ Build output directory exists');

  const mainPath = path.join(outPath, 'main/index.js');
  if (fs.existsSync(mainPath)) {
    console.log('   ✅ Main process bundle exists');

    // Check if CodeJourney is in the bundle
    const mainContent = fs.readFileSync(mainPath, 'utf-8');
    if (mainContent.includes('CodeJourneyService')) {
      console.log('   ✅ CodeJourneyService found in main bundle');
    } else {
      console.log('   ❌ CodeJourneyService NOT in main bundle (may need rebuild)');
    }
  } else {
    console.log('   ❌ Main process bundle NOT found');
  }

  const rendererPath = path.join(outPath, 'renderer/assets');
  if (fs.existsSync(rendererPath)) {
    const files = fs.readdirSync(rendererPath);
    const jsFile = files.find(f => f.endsWith('.js'));
    if (jsFile) {
      const rendererContent = fs.readFileSync(path.join(rendererPath, jsFile), 'utf-8');
      if (rendererContent.includes('CodeJourney') || rendererContent.includes('code-journey')) {
        console.log('   ✅ CodeJourney found in renderer bundle');
      } else {
        console.log('   ❌ CodeJourney NOT in renderer bundle (may need rebuild)');
      }
    }
  }
} else {
  console.log('   ❌ Build output NOT found (run: pnpm run build)');
}

// Check 6: ElizaOS agent
console.log('\n4️⃣ Checking ElizaOS agent...');
const elizaPath = '/Users/davidr/dev/personal/biz/tools/eliza/packages/project-starter';
if (fs.existsSync(elizaPath)) {
  console.log('   ✅ ElizaOS project-starter exists');

  const ipcModePath = path.join(elizaPath, 'src/ipc-mode.ts');
  if (fs.existsSync(ipcModePath)) {
    console.log('   ✅ ipc-mode.ts exists');
  } else {
    console.log('   ❌ ipc-mode.ts NOT found!');
  }

  const distPath = path.join(elizaPath, 'dist/index.js');
  if (fs.existsSync(distPath)) {
    console.log('   ✅ ElizaOS agent built (dist/index.js exists)');
    const distContent = fs.readFileSync(distPath, 'utf-8');
    if (distContent.includes('IPCModeHandler') || distContent.includes('IPC mode')) {
      console.log('   ✅ IPC mode code found in build');
    } else {
      console.log('   ⚠️  IPC mode code may not be in build (rebuild needed?)');
    }
  } else {
    console.log('   ❌ ElizaOS agent NOT built (run: bun run build)');
  }
} else {
  console.log('   ❌ ElizaOS project-starter NOT found at expected path');
}

console.log('\n' + '='.repeat(60));
console.log('💡 Next Steps:');
console.log('='.repeat(60));
console.log('If you see ❌ errors above:');
console.log('  1. Fix .env configuration');
console.log('  2. Rebuild: pnpm run build');
console.log('  3. Restart Auto-Claude');
console.log('\nIf everything is ✅ but button still doesn\'t work:');
console.log('  1. Open DevTools (Cmd+Option+I)');
console.log('  2. Click Generate Tweet');
console.log('  3. Check Console for errors');
console.log('  4. Share the error output\n');
