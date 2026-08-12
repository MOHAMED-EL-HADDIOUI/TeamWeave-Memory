import { scheduleSyncJobs } from './index';

async function main() {
  console.log('Starting TeamWeave Sync Worker...');

  try {
    await scheduleSyncJobs();
    console.log('Sync jobs scheduled successfully.');
  } catch (error) {
    console.error('Failed to start sync worker:', error);
    process.exit(1);
  }
}

main();
