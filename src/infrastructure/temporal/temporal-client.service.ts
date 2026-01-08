import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Connection, Client } from '@temporalio/client';

@Injectable()
export class TemporalClientService implements OnModuleInit {
  private readonly logger = new Logger(TemporalClientService.name);
  private client: Client;

  constructor(private readonly configService: ConfigService) {}

  async onModuleInit() {
    try {
      const connection = await Connection.connect({
        address: this.configService.get('TEMPORAL_ADDRESS', 'localhost:7233'),
      });

      this.client = new Client({
        connection,
        namespace: this.configService.get('TEMPORAL_NAMESPACE', 'default'),
      });

      this.logger.log('Temporal client connected successfully');
    } catch (error) {
      this.logger.error('Failed to connect to Temporal', error);
    }
  }

  getClient(): Client {
    return this.client;
  }

  async startWorkflow(
    workflowId: string,
    workflowType: string,
    args: any,
  ): Promise<string> {
    try {
      const handle = await this.client.workflow.start(workflowType, {
        taskQueue: 'payment-processing',
        workflowId,
        args: [args],
      });

      this.logger.log(`Started workflow: ${workflowId}`);
      return handle.workflowId;
    } catch (error) {
      this.logger.error('Error starting workflow', error);
      throw error;
    }
  }
}
