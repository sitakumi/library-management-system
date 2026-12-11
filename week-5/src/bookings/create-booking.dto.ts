import { Type } from 'class-transformer';
import { IsDateString, IsInt, Min } from 'class-validator';

export class CreateBookingDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  spaceId: number;

  @IsDateString()
  startTime: string; // ISO 8601, e.g. 2026-12-14T10:00:00.000Z

  @IsDateString()
  endTime: string;
}
