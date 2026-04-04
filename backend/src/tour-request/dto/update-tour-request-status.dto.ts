import { IsIn, IsNotEmpty, IsString } from 'class-validator';

export class UpdateTourRequestStatusDto {
  @IsNotEmpty()
  @IsString()
  @IsIn(['PENDING', 'APPROVED', 'REJECTED'])
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
}
