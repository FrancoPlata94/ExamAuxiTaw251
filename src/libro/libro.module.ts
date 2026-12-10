import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LibroController } from './libro.controller.js';
import { LibroService } from './libro.service.js';
import { Libro } from './entities/libro.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([Libro])],
  controllers: [LibroController],
  providers: [LibroService],
})
export class LibroModule {}
