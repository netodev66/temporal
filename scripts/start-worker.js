#!/usr/bin/env node

/**
 * Script para executar o Temporal Worker
 * Este worker processa os workflows de pagamentos com cartão de crédito
 * 
 * Uso:
 *   npm run worker
 *   ou
 *   node scripts/start-worker.js
 */

require('dotenv').config();
const { ConfigService } = require('@nestjs/config');
const { runTemporalWorker } = require('../dist/infrastructure/temporal/worker');

async function main() {
  console.log('Starting Temporal Worker...');
  console.log('Temporal Address:', process.env.TEMPORAL_ADDRESS || 'localhost:7233');
  console.log('Temporal Namespace:', process.env.TEMPORAL_NAMESPACE || 'default');
  console.log('Task Queue: payment-processing');

  const configService = new ConfigService({
    TEMPORAL_ADDRESS: process.env.TEMPORAL_ADDRESS || 'localhost:7233',
    TEMPORAL_NAMESPACE: process.env.TEMPORAL_NAMESPACE || 'default',
  });

  try {
    await runTemporalWorker(configService);
    console.log('Temporal Worker started successfully!');
  } catch (error) {
    console.error('Failed to start Temporal Worker:', error);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error('Unhandled error:', err);
  process.exit(1);
});
