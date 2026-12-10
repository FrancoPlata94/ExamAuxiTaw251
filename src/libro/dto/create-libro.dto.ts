import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateLibroDto {
  @ApiProperty({ example: 'Cien años de soledad', maxLength: 150 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  titulo: string;

  @ApiProperty({ example: 'Gabriel García Márquez', maxLength: 100 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  autor: string;

  @ApiProperty({ example: '978-0307474728', maxLength: 20 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  isbn: string;

  @ApiProperty({ example: 1967 })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  anioPublicacion: number;

  @ApiProperty({ example: 5, minimum: 0 })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  stock: number;
}
