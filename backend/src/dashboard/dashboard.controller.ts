/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-return */

import { Controller, Get, UseGuards, Req } from '@nestjs/common';
import { DashboardService } from './dashboard.service';

import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Dashboard (Thống kê Báo cáo)')
@ApiBearerAuth('JWT-auth')
@Controller('dashboard')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  // ================= ADMIN =================

  @Get('overview')
  @Roles('ADMIN')
  @ApiOperation({
    summary: 'Lấy số liệu tổng quan (Admin)',
  })
  getOverview() {
    return this.dashboardService.getOverviewStats();
  }

  // ================= AGENT =================

  @Get('agent')
  @Roles('AGENT')
  @ApiOperation({
    summary: 'Dashboard cho Agent',
  })
  getAgentDashboard(@Req() req) {
    return this.dashboardService.getAgentStats(req.user.id);
  }
}
