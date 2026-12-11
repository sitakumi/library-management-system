import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BorrowStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto';
import { calculateFine } from './fine-calculator';

const LOAN_DAYS = 14;
const FINE_RATE_PER_DAY = Number(process.env.FINE_RATE_PER_DAY ?? 0.5);

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBorrowRequestDto) {
    const book = await this.prisma.book.findUnique({ where: { id: dto.bookId } });
    if (!book) throw new NotFoundException('Book not found');

    const active = await this.prisma.borrowRequest.findFirst({
      where: {
        userId,
        bookId: dto.bookId,
        status: {
          in: [BorrowStatus.PENDING, BorrowStatus.APPROVED, BorrowStatus.BORROWED],
        },
      },
    });
    if (active) {
      throw new ConflictException('You already have an active request for this book');
    }

    return this.prisma.borrowRequest.create({
      data: { userId, bookId: dto.bookId },
      include: { book: true },
    });
  }

  findMine(userId: number) {
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      include: { book: true },
      orderBy: { requestedAt: 'desc' },
    });
  }

  findAll(status?: BorrowStatus) {
    return this.prisma.borrowRequest.findMany({
      where: status ? { status } : undefined,
      include: { book: true, user: { select: { id: true, email: true } } },
      orderBy: { requestedAt: 'desc' },
    });
  }

  async updateStatus(id: number, dto: UpdateBorrowRequestDto) {
    const request = await this.prisma.borrowRequest.findUnique({ where: { id } });
    if (!request) throw new NotFoundException('Borrow request not found');

    const data: Prisma.BorrowRequestUpdateInput = { status: dto.status };

    if (dto.status === BorrowStatus.BORROWED && !request.dueDate) {
      const due = new Date();
      due.setDate(due.getDate() + LOAN_DAYS);
      data.dueDate = due;
    }

    if (dto.status === BorrowStatus.RETURNED) {
      if (request.status !== BorrowStatus.BORROWED) {
        throw new BadRequestException('Only a borrowed book can be returned');
      }
      const returnedAt = new Date();
      data.returnedAt = returnedAt;
      data.fineAmount = request.dueDate
        ? calculateFine(request.dueDate, returnedAt, FINE_RATE_PER_DAY)
        : 0;
    }

    return this.prisma.borrowRequest.update({
      where: { id },
      data,
      include: { book: true },
    });
  }
}
