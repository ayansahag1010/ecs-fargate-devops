// ═══════════════════════════════════════════════════════════════
//  FAILURE SIMULATION ENGINE — Simulate real production failures
//  Crash, Delay, Memory Leak for self-healing demonstration
// ═══════════════════════════════════════════════════════════════

const logger = require('../middleware/logger');
const { addAlert } = require('./alertController');

/**
 * GET /simulate/crash
 * Simulates a fatal application crash — ECS will detect via health check
 * and automatically replace the container (self-healing demo)
 */
const simulateCrash = (req, res) => {
  logger.error('CRASH SIMULATION initiated', {
    level: 'error',
    event: 'crash_simulation',
    service: process.env.APP_NAME || 'selfheal-cloud',
    timestamp: new Date().toISOString(),
    message: 'Process exit triggered by failure simulation endpoint',
    initiatedBy: req.ip || 'unknown'
  });

  addAlert({
    severity: 'critical',
    type: 'crash',
    title: 'Application Crash Simulated',
    message: 'Process.exit(1) triggered — ECS will auto-recover this container',
    source: 'failure-engine'
  });

  res.status(200).json({
    status: 'crash_initiated',
    message: '💥 Container will terminate in 2 seconds. ECS will auto-recover.',
    expectedRecovery: '30-60 seconds (new task launch)',
    timestamp: new Date().toISOString()
  });

  // Delay the crash slightly so the response is sent
  setTimeout(() => {
    logger.error('FATAL: Process exiting with code 1', {
      event: 'process_exit',
      exitCode: 1,
      service: process.env.APP_NAME || 'selfheal-cloud'
    });
    process.exit(1);
  }, 2000);
};

/**
 * GET /simulate/delay
 * Simulates a slow/degraded response — triggers performance alerts
 * Response takes 8-10 seconds (ALB timeout is typically 60s)
 */
const simulateDelay = (req, res) => {
  const delayMs = Math.floor(Math.random() * 2000) + 8000; // 8-10 seconds
  const delaySec = (delayMs / 1000).toFixed(1);

  logger.warn('DELAY SIMULATION initiated', {
    level: 'warn',
    event: 'delay_simulation',
    service: process.env.APP_NAME || 'selfheal-cloud',
    delayMs,
    timestamp: new Date().toISOString()
  });

  addAlert({
    severity: 'warning',
    type: 'performance',
    title: 'High Latency Detected',
    message: `Response delayed by ${delaySec}s — simulating degraded performance`,
    source: 'failure-engine'
  });

  setTimeout(() => {
    res.status(200).json({
      status: 'delayed_response',
      message: `⏱️ Response was intentionally delayed by ${delaySec}s`,
      delayMs,
      timestamp: new Date().toISOString()
    });
  }, delayMs);
};

/**
 * GET /simulate/memory-leak
 * Simulates gradual memory consumption — demonstrates memory pressure alerts
 * Allocates ~50MB in chunks over 30 seconds
 */
let leakedMemory = [];

const simulateMemoryLeak = (req, res) => {
  logger.warn('MEMORY LEAK SIMULATION initiated', {
    level: 'warn',
    event: 'memory_leak_simulation',
    service: process.env.APP_NAME || 'selfheal-cloud',
    timestamp: new Date().toISOString()
  });

  addAlert({
    severity: 'warning',
    type: 'memory',
    title: 'Memory Leak Simulation Started',
    message: 'Allocating ~50MB gradually over 30 seconds',
    source: 'failure-engine'
  });

  const chunkCount = 10;
  const chunkSizeMB = 5;
  let allocated = 0;

  const interval = setInterval(() => {
    // Allocate ~5MB per tick
    const chunk = Buffer.alloc(chunkSizeMB * 1024 * 1024, 'x');
    leakedMemory.push(chunk);
    allocated += chunkSizeMB;

    logger.warn(`Memory leak: allocated ${allocated}MB total`, {
      event: 'memory_allocation',
      allocatedMB: allocated,
      heapUsedMB: Math.round(process.memoryUsage().heapUsed / 1024 / 1024)
    });

    if (allocated >= chunkCount * chunkSizeMB) {
      clearInterval(interval);

      // Auto-cleanup after 60 seconds to prevent actual OOM
      setTimeout(() => {
        leakedMemory = [];
        if (global.gc) global.gc();
        logger.info('Memory leak simulation cleaned up', {
          event: 'memory_cleanup'
        });
        addAlert({
          severity: 'info',
          type: 'memory',
          title: 'Memory Leak Auto-Cleaned',
          message: 'Leaked memory was automatically freed after 60s',
          source: 'failure-engine'
        });
      }, 60000);
    }
  }, 3000);

  const memBefore = Math.round(process.memoryUsage().heapUsed / 1024 / 1024);

  res.status(200).json({
    status: 'memory_leak_started',
    message: `🧠 Allocating ${chunkCount * chunkSizeMB}MB in ${chunkSizeMB}MB chunks every 3s`,
    currentHeapMB: memBefore,
    targetAllocationMB: chunkCount * chunkSizeMB,
    autoCleanup: '60 seconds after completion',
    timestamp: new Date().toISOString()
  });
};

module.exports = { simulateCrash, simulateDelay, simulateMemoryLeak };
