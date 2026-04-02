import { IsString, IsOptional } from 'class-validator';

export class CreateDestinationDto {
  @IsString()
  name!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  image?: string;
}
