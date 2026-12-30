import { BadRequestException, Body, Controller, Post } from '@nestjs/common';
import { DiagnosticInput, DiagnosticService } from './diagnostic.service';

@Controller('api')
export class DiagnosticController {
  constructor(private readonly diagnosticService: DiagnosticService) {}

  @Post('diagnostic/calculate')
  calculate(@Body() body: DiagnosticInput) {
    if (!body || !body.monthlyVolume || !body.minutesPerItem) {
      throw new BadRequestException('monthlyVolume and minutesPerItem are required positive numbers.');
    }
    return this.diagnosticService.calculate(body);
  }
}

