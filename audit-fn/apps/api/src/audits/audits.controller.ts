import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  NotFoundException,
} from '@nestjs/common'
import { AuditsService } from './audits.service'
import type { CreateAuditDto } from '@auditfn/types'

@Controller('audits')
export class AuditsController {
  constructor(private readonly auditsService: AuditsService) {}

  @Post()
  async create(@Body() dto: CreateAuditDto) {
    const job = this.auditsService.create(dto)
    // Start running immediately
    this.auditsService.run(job).catch(() => {})
    return { id: job.id, state: 'scraping', status: 'accepted' }
  }

  @Get(':id')
  getStatus(@Param('id') id: string) {
    const status = this.auditsService.getStatus(id)
    if (!status) throw new NotFoundException(`Audit ${id} not found`)
    return status
  }

  @Get(':id/result')
  getResult(@Param('id') id: string) {
    const status = this.auditsService.getStatus(id)
    if (!status) throw new NotFoundException(`Audit ${id} not found`)
    if (!status.result) {
      return { id, state: status.state, status: 'pending' }
    }
    return status.result
  }

  @Get()
  getAll() {
    return { jobs: this.auditsService.getAllJobs() }
  }
}
