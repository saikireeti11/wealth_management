import axios, { AxiosError, AxiosInstance } from 'axios';
import { logger } from './logger';

export class ResilientHttpClient {
  private readonly client: AxiosInstance;

  constructor(baseURL: string, timeoutMs = 3000, private readonly retries = 2) {
    this.client = axios.create({ baseURL, timeout: timeoutMs });
  }

  async get<T>(url: string, headers: Record<string, string> = {}): Promise<T> {
    let lastError: unknown;

    for (let attempt = 0; attempt <= this.retries; attempt += 1) {
      try {
        const response = await this.client.get<T>(url, { headers });
        return response.data;
      } catch (error) {
        lastError = error;
        const axiosError = error as AxiosError;

        logger.warn('Downstream request failed', {
          url,
          attempt,
          status: axiosError.response?.status,
          message: axiosError.message
        });

        if (attempt < this.retries) {
          await new Promise((resolve) => setTimeout(resolve, 150 * (attempt + 1)));
        }
      }
    }

    throw lastError;
  }
}
