import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { BorrowStatus } from '@prisma/client';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { BorrowRequestsService } from './borrow-requests.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto';

@UseGuards(JwtAuthGuard)
@Controller('borrow-requests')
export class BorrowRequestsController {
  constructor(private readonly service: BorrowRequestsService) {}

  // Patron: create a request (from the reading list)
  @Post()
  create(@Req() req: any, @Body() dto: CreateBorrowRequestDto) {
    return this.service.create(req.user.id, dto);
  }

  // Patron: own requests
  @Get('mine')
  findMine(@Req() req: any) {
    return this.service.findMine(req.user.id);
  }

  // Librarian: list all (optional ?status=PENDING)
  @UseGuards(RolesGuard)
  @Roles('LIBRARIAN')
  @Get()
  findAll(@Query('status') status?: BorrowStatus) {
    return this.service.findAll(status);
  }

  // Librarian: update status (auto-fines on late return)
  @UseGuards(RolesGuard)
  @Roles('LIBRARIAN')
  @Patch(':id')
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBorrowRequestDto,
  ) {
    return this.service.updateStatus(id, dto);
  }
}
