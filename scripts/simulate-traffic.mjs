import fs from 'node:fs';
import path from 'node:path';
import { Flagsmith } from '@flagsmith/nodejs';

function loadEnvKey() {
  if (process.env.FLAGSMITH_ENVIRONMENT_KEY) {
    return process.env.FLAGSMITH_ENVIRONMENT_KEY;
  }
  if (process.env.VITE_FLAGSMITH_ENVIRONMENT_ID) {
    return process.env.VITE_FLAGSMITH_ENVIRONMENT_ID;
  }

  const envLocalPath = path.resolve(process.cwd(), '.env.local');
  if (fs.existsSync(envLocalPath)) {
    const content = fs.readFileSync(envLocalPath, 'utf8');
    const match = content.match(/^VITE_FLAGSMITH_ENVIRONMENT_ID=(.+)$/m);
    if (match) {
      return match[1].trim();
    }
  }

  throw new Error(
    'Missing Flagsmith environment key. Set FLAGSMITH_ENVIRONMENT_KEY or VITE_FLAGSMITH_ENVIRONMENT_ID in .env.local.'
  );
}

const TOTAL_USERS = 300;
const FLAG_NAME = 'signup_form_variant';
const CONVERSION_EVENT = 'signup_completed';

// Realistic conversion probabilities per assigned variant (3-field vs 6-field friction)
const CONVERSION_RATE_BY_VARIANT = {
  quick_signup: 0.44,
  detailed_signup: 0.27,
};

async function runSimulation() {
  const environmentKey = loadEnvKey();
  const flagsmith = new Flagsmith({
    environmentKey,
    enableEvents: true,
  });

  const runId = Date.now();
  const summary = {
    quick_signup: { assigned: 0, converted: 0 },
    detailed_signup: { assigned: 0, converted: 0 },
    other: { assigned: 0, converted: 0 },
  };

  console.log(`Starting traffic simulation for ${TOTAL_USERS} unique users...`);

  for (let i = 1; i <= TOTAL_USERS; i++) {
    const identity = `sim_user_${runId}_${String(i).padStart(3, '0')}`;

    // 1. Request actual assignment from Flagsmith & record exposure for `identity`
    const flag = await flagsmith.getExperimentFlag(FLAG_NAME, identity);
    const variant = flag?.value === 'detailed_signup' ? 'detailed_signup' : 'quick_signup';

    const bucket = summary[variant] ? variant : 'other';
    summary[bucket].assigned += 1;

    // 2. Simulate realistic conversion subset using the exact same `identity`
    const rate = CONVERSION_RATE_BY_VARIANT[variant] ?? 0.3;
    if (Math.random() < rate) {
      flagsmith.trackEvent(CONVERSION_EVENT, {
        identifier: identity,
        metadata: { variant },
      });
      summary[bucket].converted += 1;
    }
  }

  // 3. Flush all buffered events before exiting
  console.log('Flushing buffered events to Flagsmith...');
  await flagsmith.close();

  console.log('Simulation complete. Client-side dispatch summary:');
  console.table(summary);
}

runSimulation().catch((error) => {
  console.error('Simulation failed:', error);
  process.exit(1);
});
