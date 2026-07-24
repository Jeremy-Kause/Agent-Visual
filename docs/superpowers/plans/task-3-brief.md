### Task 3: CLI Runner (agent-visual run)

**Files:**
- Create: `cli/index.js`
- Create: `cli/package.json`

**Interfaces:**
- Produces: CLI binary executable `agent-visual` that connects to WS and sends dummy events.

- [ ] **Step 1: Setup CLI package**
```bash
mkdir cli
cd cli
npm init -y
npm install socket.io-client axios
```

- [ ] **Step 2: Update `cli/package.json` bin field**
Modify `cli/package.json` to include `"bin": { "agent-visual": "./index.js" }`.

- [ ] **Step 3: Write `cli/index.js` (CLI Runner & Interceptor stub)**
```javascript
#!/usr/bin/env node
const { io } = require('socket.io-client');
const axios = require('axios');
const path = require('path');

const SERVER_URL = 'http://localhost:4000';
const socket = io(SERVER_URL);

async function main() {
  const args = process.argv.slice(2);
  const command = args[0];

  if (command === 'run') {
    const cwd = process.cwd();
    const projectName = path.basename(cwd);
    
    console.log(`Starting Agent Visual in workspace: ${projectName}`);
    
    // Simulate Interceptor Hook fetching config
    const { data: keys } = await axios.get(`${SERVER_URL}/api/keys`);
    console.log(`Fetched ${keys.length} API Keys.`);

    // Send start telemetry
    socket.emit('agent_update', {
      agent_id: '#MA',
      status: 'running',
      message: `Running agent in ${projectName}`,
      timestamp: new Date().toISOString()
    });

    // Dummy task
    setTimeout(() => {
      socket.emit('agent_update', {
        agent_id: '#MA',
        status: 'done',
        message: 'Task completed',
        timestamp: new Date().toISOString()
      });
      console.log('Task complete. Exiting.');
      process.exit(0);
    }, 3000);
  } else {
    console.log("Usage: agent-visual run");
    process.exit(1);
  }
}

socket.on('connect', () => {
  main().catch(err => {
    console.error(err);
    process.exit(1);
  });
});
```

- [ ] **Step 4: Make executable and link**
```bash
cd cli && npm link
```

- [ ] **Step 5: Commit**
```bash
git add cli
git commit -m "feat: create agent-visual cli runner with telemetry hook"
```
