/**
 * Debug script to test Twitter plugin initialization in ElizaOS agent
 */

const { spawn } = require('child_process');
const path = require('path');

const AGENT_PATH = '/Users/davidr/dev/personal/biz/tools/eliza/packages/project-starter';

console.log('🔍 Testing ElizaOS Twitter Plugin Initialization\n');
console.log('Agent path:', AGENT_PATH);
console.log('\n--- Starting agent in IPC mode ---\n');

const agent = spawn('bun', ['run', 'start'], {
  cwd: AGENT_PATH,
  env: {
    ...process.env,
    MODE: 'ipc',
  },
  stdio: ['pipe', 'pipe', 'pipe', 'ipc'],
});

// Capture stdout
agent.stdout.on('data', (data) => {
  const output = data.toString();
  console.log('[Agent]', output);
  
  // Look for Twitter-specific messages
  if (output.includes('Twitter') || output.includes('twitter')) {
    console.log('🔍 TWITTER MENTION:', output);
  }
});

// Capture stderr
agent.stderr.on('data', (data) => {
  const output = data.toString();
  console.error('[Agent Error]', output);
  
  if (output.includes('Twitter') || output.includes('twitter')) {
    console.log('❌ TWITTER ERROR:', output);
  }
});

// Handle IPC messages
agent.on('message', (message) => {
  console.log('\n📨 IPC Message received:', JSON.stringify(message, null, 2));
  
  if (message.type === 'ready') {
    console.log('\n✅ Agent is READY\n');
    console.log('Now testing Twitter connection...\n');
    
    // Try to generate a test tweet
    agent.send({
      type: 'generate-tweet',
      id: 'test-1',
      context: {
        taskId: 'test',
        taskName: 'Test Twitter Integration',
      },
    });
  }
  
  if (message.type === 'generate-tweet-response') {
    if (message.success) {
      console.log('\n✅ Tweet generation SUCCESSFUL!');
      console.log('Tweet:', message.tweetText);
    } else {
      console.log('\n❌ Tweet generation FAILED');
      console.log('Error:', message.error);
    }
    
    // Exit after test
    setTimeout(() => {
      agent.kill();
      process.exit(message.success ? 0 : 1);
    }, 1000);
  }
});

// Handle process events
agent.on('error', (error) => {
  console.error('\n❌ Agent process error:', error);
  process.exit(1);
});

agent.on('exit', (code, signal) => {
  console.log(`\nAgent process exited (code: ${code}, signal: ${signal})`);
});

// Timeout after 30 seconds
setTimeout(() => {
  console.log('\n⏱️  Timeout reached (30s)');
  agent.kill();
  process.exit(1);
}, 30000);
