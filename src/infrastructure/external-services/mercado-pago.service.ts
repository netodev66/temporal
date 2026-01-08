import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';

export interface MercadoPagoPreference {
  items: Array<{
    title: string;
    quantity: number;
    unit_price: number;
  }>;
  payer: {
    email: string;
  };
  back_urls?: {
    success?: string;
    failure?: string;
    pending?: string;
  };
  notification_url?: string;
  external_reference?: string;
}

export interface MercadoPagoPreferenceResponse {
  id: string;
  init_point: string;
  sandbox_init_point: string;
}

@Injectable()
export class MercadoPagoService {
  private readonly logger = new Logger(MercadoPagoService.name);
  private readonly client: AxiosInstance;
  private readonly accessToken: string;

  constructor(private readonly configService: ConfigService) {
    this.accessToken = this.configService.get<string>(
      'MERCADO_PAGO_ACCESS_TOKEN',
      '',
    );

    this.client = axios.create({
      baseURL: 'https://api.mercadopago.com',
      headers: {
        Authorization: `Bearer ${this.accessToken}`,
        'Content-Type': 'application/json',
      },
    });
  }

  async createPreference(
    preference: MercadoPagoPreference,
  ): Promise<MercadoPagoPreferenceResponse> {
    try {
      this.logger.log('Creating Mercado Pago preference');
      const response = await this.client.post(
        '/checkout/preferences',
        preference,
      );
      this.logger.log(`Preference created: ${response.data.id}`);
      return response.data;
    } catch (error) {
      this.logger.error('Error creating Mercado Pago preference', error);
      throw error;
    }
  }

  async getPayment(paymentId: string): Promise<any> {
    try {
      this.logger.log(`Getting payment: ${paymentId}`);
      const response = await this.client.get(`/v1/payments/${paymentId}`);
      return response.data;
    } catch (error) {
      this.logger.error('Error getting Mercado Pago payment', error);
      throw error;
    }
  }
}
