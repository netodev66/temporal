import { NativeConnection, Worker } from '@temporalio/worker';
import * as activities from './activities';
import { ConfigService } from '@nestjs/config';

export async function createTemporalWorker(configService: ConfigService) {
  const connection = await NativeConnection.connect({
    address: configService.get('TEMPORAL_ADDRESS', 'localhost:7233'),
  });

  const worker = await Worker.create({
    connection,
    namespace: configService.get('TEMPORAL_NAMESPACE', 'default'),
    taskQueue: 'payment-processing',
    workflowsPath: require.resolve('./workflows'),
    activities,
  });

  return worker;
}

export async function runTemporalWorker(configService: ConfigService) {
  const worker = await createTemporalWorker(configService);
  await worker.run();
}
