import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import type { AuthRequest } from '../auth/interfaces/auth-request.interface';
import { TourRequestService } from './tour-request.service';
import { CreateTourRequestDto } from './dto/create-tour-request.dto';
import { UpdateTourRequestStatusDto } from './dto/update-tour-request-status.dto';
import { AgentRespondTourRequestDto } from './dto/agent-respond-tour-request.dto';

@Controller('tour-requests')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class TourRequestController {
  constructor(private readonly tourRequestService: TourRequestService) {}

  @Post()
  @Roles('USER')
  create(@Request() req: AuthRequest, @Body() dto: CreateTourRequestDto) {
    return this.tourRequestService.create(req.user.id, dto);
  }

  @Get('my')
  @Roles('USER', 'ADMIN', 'AGENT')
  findMy(@Request() req: AuthRequest) {
    return this.tourRequestService.findMyRequests(Number(req.user.id));
  }

  @Get()
  @Roles('USER', 'ADMIN', 'AGENT')
  findAll(
    @Request() req: AuthRequest,
    @Query('status') status?: string,
    @Query('search') search?: string,
  ) {
    return this.tourRequestService.findAllForRole(
      req.user.role,
      req.user.id,
      status,
      search,
    );
  }

  @Patch(':id/status')
  @Roles('ADMIN')
  updateStatus(
    @Request() req: AuthRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateTourRequestStatusDto,
  ) {
    return this.tourRequestService.updateStatus(id, dto, {
      id: req.user.id,
      role: req.user.role,
    });
  }

  @Patch(':id/agent-response')
  @Roles('AGENT')
  agentResponse(
    @Request() req: AuthRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AgentRespondTourRequestDto,
  ) {
    return this.tourRequestService.agentRespond(id, dto, {
      id: req.user.id,
      role: req.user.role,
    });
  }
}
