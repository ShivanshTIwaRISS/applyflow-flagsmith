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

const TOTAL_USERS = 100;
const FLAG_NAME = 'followup_radar_experiment';
const CONVERSION_EVENT = 'follow_up_action_completed';

// Neutral validation run: identical assumed completion probability across both variants
const NEUTRAL_COMPLETION_PROBABILITY = 0.35;

async function runValidation() {
  const environmentKey = loadEnvKey();
  const flagsmith = new Flagsmith({
    environmentKey,
    enableEvents: true,
  });

  const runId = Date.now();
  const summary = {
    standard_dashboard: { assigned: 0, completed: 0 },
    followup_radar: { assigned: 0, completed: 0 },
  };

  console.log(
    `[SYNTHETIC VALIDATION] Running ${TOTAL_USERS} neutral synthetic identities for ${FLAG_NAME}...`
  );

  for (let i = 1; i <= TOTAL_USERS; i++) {
    const identity = `synthetic_followup_${runId}_${String(i).padStart(3, '0')}`;

    const flag = await flagsmith.getExperimentFlag(FLAG_NAME, identity);
    const variant =
      flag?.value === 'followup_radar' ? 'followup_radar' : 'standard_dashboard';

    summary[variant].assigned += 1;

    if (Math.random() < NEUTRAL_COMPLETION_PROBABILITY) {
      flagsmith.trackEvent(CONVERSION_EVENT, {
        identifier: identity,
        metadata: {
          variant,
          synthetic: true,
          validation_run_id: runId,
        },
      });
      summary[variant].completed += 1;
    }
  }

  await flagsmith.close();

  console.log('[SYNTHETIC VALIDATION] Complete (events labeled synthetic: true):');
  console.table(summary);
}

runValidation().catch((error) => {
  console.error('Synthetic validation failed:', error);
  process.exit(1);
});
