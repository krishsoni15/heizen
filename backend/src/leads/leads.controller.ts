import {
  BadRequestException,
  Body,
  Controller,
  ForbiddenException,
  Get,
  NotFoundException,
  Param,
  Post,
  Req,
} from '@nestjs/common';
import type { Request } from 'express';
import { APP_CONFIG } from '../common/config';
import { CreateLeadInput, LeadsService } from './leads.service';
import { InMemoryRateLimiter, redactError } from '../common/validation';

@Controller('api')
export class LeadsController {
  private readonly rateLimiter = new InMemoryRateLimiter();

  constructor(private readonly leadsService: LeadsService) {}

  private assertLocalDev(req: Request): void {
    if (!APP_CONFIG.isDev) {
      throw new ForbiddenException('Admin endpoints are only available in local development mode.');
    }
    const remote = req.socket?.remoteAddress || '';
    const isLocal = remote === '127.0.0.1' || remote === '::1' || remote === '::ffff:127.0.0.1' || remote === '';
    if (!isLocal) {
      throw new ForbiddenException('Admin endpoints are restricted to localhost.');
    }
  }

  @Post('leads')
  async createLead(@Body() body: CreateLeadInput, @Req() req: Request) {
    const ip = req.ip || req.socket?.remoteAddress || 'local';
    const rate = this.rateLimiter.check(`lead:${ip}`);
    if (!rate.allowed) {
      throw new BadRequestException(`Too many requests. Please wait ${rate.retryAfterSec}s.`);
    }

    try {
      const lead = (await this.leadsService.createDemoLead(body)) as unknown as Record<string, unknown>;
      const isDuplicate = Boolean(lead.duplicate);
      return {
        success: true,
        demo: true,
        duplicate: isDuplicate,
        reference_id: lead.reference_id || null,
        message: isDuplicate
          ? 'This demonstration request was already saved locally (duplicate prevented).'
          : 'Demonstration consultation request saved locally. No data was sent to Heizen.',
        lead,
      };
    } catch (err) {
      throw new BadRequestException(redactError(err));
    }
  }

  @Get('admin/leads')
  async listAdminLeads(@Req() req: Request) {
    this.assertLocalDev(req);
    return this.leadsService.listLeads();
  }

  @Get('admin/leads/:id')
  async getAdminLead(@Param('id') id: string, @Req() req: Request) {
    this.assertLocalDev(req);
    const lead = await this.leadsService.getLeadById(id);
    if (!lead) {
      throw new NotFoundException('Lead not found');
    }
    return lead;
  }
}

