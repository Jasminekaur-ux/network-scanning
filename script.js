/**
 * Network Scanning Simulator - Script
 * This file handles all the user interaction and simulation logic.
 * It simulates a network scan without making any real network requests.
 */

// --- DOM Elements ---
// We select the elements we need to interact with from the HTML
const scanButton = document.getElementById('scanButton');
const targetInput = document.getElementById('targetInput');
const scanTypeSelect = document.getElementById('scanType');
const resultsBody = document.getElementById('resultsBody');
const logContainer = document.getElementById('log');
const scanStatus = document.getElementById('scanStatus');

// --- Configuration ---
// Common ports to simulate finding
const COMMON_PORTS = [
    { port: 20, service: 'FTP' },
    { port: 21, service: 'FTP' },
    { port: 22, service: 'SSH' },
    { port: 25, service: 'SMTP' },
    { port: 53, service: 'DNS' },
    { port: 80, service: 'HTTP' },
    { port: 110, service: 'POP3' },
    { port: 143, service: 'IMAP' },
    { port: 443, service: 'HTTPS' },
    { port: 3306, service: 'MySQL' },
    { port: 8080, service: 'HTTP-Proxy' }
];

// --- Helper Functions ---

/**
 * Adds a message to the simulation log box
 * @param {string} message - The text to display
 * @param {string} type - 'system', 'info', 'success', or 'warning' for styling
 */
function addLog(message, type = 'system') {
    const entry = document.createElement('div');
    entry.className = `log-entry ${type}`;
    
    // Add timestamp used in logs usually
    const now = new Date();
    const timeString = now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute:'2-digit', second:'2-digit' });
    
    entry.innerHTML = `[${timeString}] ${message}`;
    
    logContainer.appendChild(entry);
    // Auto-scroll to the bottom to show new messages
    logContainer.scrollTop = logContainer.scrollHeight;
}

/**
 * Generates a random integer between min and max (inclusive)
 */
function getRandomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Generates a list of fake IP addresses based on the user's input
 * If user inputs "192.168.1.0", we generate IPs like "192.168.1.X"
 */
function generateFakeHosts(networkInput, count) {
    const hosts = [];
    
    // Simple parsing to get the subnet prefix
    // If input is text like "192.168.1.0/24", we take "192.168.1."
    // This is just a simulation string manipulation, not real subnetting
    let prefix = '192.168.1.';
    
    // Remove CIDR notation if present (e.g. /24)
    const baseIP = networkInput.split('/')[0];
    const parts = baseIP.split('.');
    
    if (parts.length >= 3) {
        prefix = `${parts[0]}.${parts[1]}.${parts[2]}.`;
    }

    // Generate unique random endpoints
    const usedSuffixes = new Set();
    
    while (hosts.length < count) {
        const suffix = getRandomInt(1, 254);
        if (!usedSuffixes.has(suffix)) {
            usedSuffixes.add(suffix);
            hosts.push(`${prefix}${suffix}`);
        }
    }
    
    // Sort IPs naturally
    return hosts.sort((a, b) => {
        const lastA = parseInt(a.split('.').pop());
        const lastB = parseInt(b.split('.').pop());
        return lastA - lastB;
    });
}

/**
 * Simulates a port scan for a specific host
 * Returns an array of open ports
 */
function simulatePortScan(host) {
    const openPorts = [];
    
    // Random chance to have open ports
    // 30% chance of no open ports
    if (Math.random() > 0.3) {
        // Pick a random number of ports to be open (1 to 4)
        const numPorts = getRandomInt(1, 4);
        const shuffled = [...COMMON_PORTS].sort(() => 0.5 - Math.random());
        
        for (let i = 0; i < numPorts; i++) {
            openPorts.push(shuffled[i].port);
        }
        
        // Sort ports numerically
        openPorts.sort((a, b) => a - b);
    }
    
    return openPorts;
}

/**
 * Creating a table row for the results
 */
function createResultRow(ip, isUp, ports) {
    const row = document.createElement('tr');
    
    // IP Cell
    const ipCell = document.createElement('td');
    ipCell.textContent = ip;
    row.appendChild(ipCell);
    
    // Status Cell
    const statusCell = document.createElement('td');
    const badge = document.createElement('span');
    badge.className = `status-badge ${isUp ? 'up' : 'down'}`;
    badge.textContent = isUp ? 'UP' : 'DOWN';
    statusCell.appendChild(badge);
    row.appendChild(statusCell);
    
    // Ports Cell
    const portsCell = document.createElement('td');
    if (isUp && ports.length > 0) {
        ports.forEach(port => {
            const tag = document.createElement('span');
            tag.className = 'port-tag';
            tag.textContent = port;
            portsCell.appendChild(tag);
        });
    } else if (isUp) {
        portsCell.textContent = 'No open ports found';
        portsCell.style.color = 'var(--text-secondary)';
    } else {
        portsCell.textContent = '-';
    }
    row.appendChild(portsCell);
    
    return row;
}

// --- Main Simulation Logic ---

async function runSimulation() {
    // 1. Reset UI
    scanButton.disabled = true;
    scanButton.textContent = 'Scanning...';
    resultsBody.innerHTML = '';
    logContainer.innerHTML = '';
    scanStatus.textContent = 'Scanning';
    scanStatus.classList.add('active');
    
    const network = targetInput.value || '192.168.1.0';
    const scanType = scanTypeSelect.value;
    
    addLog(`Initiating ${scanType} scan on network: ${network}`, 'system');
    
    // 2. Determine Scope (Simulated)
    // Quick scan = fewer hosts, Full scan = more hosts
    const hostCount = scanType === 'quick' ? getRandomInt(3, 6) : getRandomInt(8, 12);
    
    // Simulate delay for initialization
    await new Promise(r => setTimeout(r, 800));
    addLog(`Host discovery started. Probing targets...`, 'info');
    
    // Generate fake IPs
    const targets = generateFakeHosts(network, hostCount);
    
    // 3. Process each host
    for (const host of targets) {
        // Simulate network delay between hosts
        const delay = scanType === 'quick' ? getRandomInt(300, 800) : getRandomInt(500, 1500);
        await new Promise(r => setTimeout(r, delay));
        
        // Randomly decide if host is UP (70% chance)
        const isUp = Math.random() > 0.3;
        
        if (isUp) {
            addLog(`Host ${host} is responding.`, 'success');
            
            // Scan for ports immediately after finding host
            addLog(`Scanning ports on ${host}...`, 'info');
            
            // Slight delay for port scan
            await new Promise(r => setTimeout(r, 400));
            
            const ports = simulatePortScan(host);
            if (ports.length > 0) {
                addLog(`Found open ports on ${host}: ${ports.join(', ')}`, 'success');
            } else {
                addLog(`No open ports found on ${host}.`, 'warning');
            }
            
            // Add result to table
            const row = createResultRow(host, true, ports);
            resultsBody.appendChild(row);
            
        } else {
            addLog(`Host ${host} is down or unreachable.`, 'warning');
            const row = createResultRow(host, false, []);
            resultsBody.appendChild(row);
        }
        
        // Scroll Results into view if needed
        const tableContainer = document.querySelector('.table-responsive');
        tableContainer.scrollTop = tableContainer.scrollHeight;
    }
    
    // 4. Finish Simulation
    await new Promise(r => setTimeout(r, 500));
    addLog(`Scan complete. ${targets.length} hosts scanned.`, 'system');
    
    scanButton.disabled = false;
    scanButton.textContent = 'Start Scan';
    scanStatus.textContent = 'Idle';
    scanStatus.classList.remove('active');
}

// --- Event Listeners ---

// Attach the runSimulation function to the button click
scanButton.addEventListener('click', runSimulation);

// Allow "Enter" key in the input to start scan
targetInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        runSimulation();
    }
});

addLog('System ready. Enter a network and click Scan to begin.', 'system');
