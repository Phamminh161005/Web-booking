import { IsIn, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class AgentRespondTourRequestDto {
  @IsNotEmpty()
  @IsString()
  @IsIn(['QUOTE', 'REJECT'])
  action: 'QUOTE' | 'REJECT';

  @IsOptional()
  @IsNumber()
  @Min(0)
  price?: number;

  @IsOptional()
  @IsString()
  itinerary?: string;

  @IsOptional()
  @IsString()
  note?: string;
}
