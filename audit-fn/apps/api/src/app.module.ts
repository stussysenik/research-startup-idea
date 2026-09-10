import { Module } from '@nestjs/common'
import { AuditsModule } from './audits/audits.module'

@Module({
  imports: [AuditsModule],
})
export class AppModule {}
