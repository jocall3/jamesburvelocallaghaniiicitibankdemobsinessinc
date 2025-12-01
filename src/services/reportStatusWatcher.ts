```typescript
import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { AxiosError } from 'axios';
import { firstValueFrom } from 'rxjs';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class ReportStatusWatcherService {
  private readonly logger = new Logger(ReportStatusWatcherService.name);

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {}

  async getReportStatus(customerId: string, reportId: string): Promise<any> {
    const url = `${this.configService.get<string>(
      'finicityApiBaseUrl',
    )}/decisioning/v3/customers/${customerId}/reports/${reportId}`;

    const headers = {
      'Finicity-App-Key': this.configService.get<string>('finicityAppKey'),
      'Finicity-App-Token': this.configService.get<string>('finicityAppToken'),
    };

    try {
      const response = await firstValueFrom(
        this.httpService.get(url, { headers }),
      );
      return response.data;
    } catch (error) {
      this.handleApiError(error);
      throw error;
    }
  }

  private handleApiError(error: AxiosError): void {
    if (error.response) {
      this.logger.error(
        `API Error Response: Status ${error.response.status}, Data: ${JSON.stringify(
          error.response.data,
        )}`,
      );
    } else if (error.request) {
      this.logger.error(
        `API Error Request: No response received. Request: ${JSON.stringify(
          error.request,
        )}`,
      );
    } else {
      this.logger.error(`API Error: ${error.message}`);
    }
  }
}
```