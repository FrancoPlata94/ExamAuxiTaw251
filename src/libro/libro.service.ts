import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { existsSync } from 'fs';
import { unlink } from 'fs/promises';
import { basename, join } from 'path';
import { Repository } from 'typeorm';
import { UPLOADS_DIR } from '../common/multer.config.js';
import { CreateLibroDto } from './dto/create-libro.dto.js';
import { UpdateLibroDto } from './dto/update-libro.dto.js';
import { Libro } from './entities/libro.entity.js';

@Injectable()
export class LibroService {
  constructor(
    @InjectRepository(Libro)
    private readonly libroRepository: Repository<Libro>,
  ) {}

  async findAll(): Promise<Libro[]> {
    return await this.libroRepository.find({ order: { idLibro: 'ASC' } });
  }

  async findOne(idLibro: number): Promise<Libro> {
    const libro = await this.libroRepository.findOneBy({ idLibro });
    if (!libro) {
      throw new NotFoundException('Libro no encontrado');
    }
    return libro;
  }

  async create(createLibroDto: CreateLibroDto): Promise<Libro> {
    const existeIsbn = await this.libroRepository.findOneBy({
      isbn: createLibroDto.isbn,
    });
    if (existeIsbn) {
      throw new ConflictException('El ISBN ya está registrado');
    }

    const libro = this.libroRepository.create(createLibroDto);
    return await this.libroRepository.save(libro);
  }

  async update(
    idLibro: number,
    updateLibroDto: UpdateLibroDto,
  ): Promise<Libro> {
    const libro = await this.findOne(idLibro);

    if (updateLibroDto.isbn && updateLibroDto.isbn !== libro.isbn) {
      const existeIsbn = await this.libroRepository.findOneBy({
        isbn: updateLibroDto.isbn,
      });
      if (existeIsbn) {
        throw new ConflictException('El ISBN ya está registrado');
      }
    }

    await this.libroRepository.update(idLibro, updateLibroDto);
    return await this.findOne(idLibro);
  }

  async remove(idLibro: number) {
    const libro = await this.findOne(idLibro);

    if (libro.portada) {
      await this.eliminarArchivo(libro.portada);
    }

    await this.libroRepository.remove(libro);
    return { mensaje: 'Libro eliminado correctamente' };
  }

  async subirPortada(
    idLibro: number,
    archivo: Express.Multer.File,
  ): Promise<Libro> {
    const libro = await this.findOne(idLibro);

    if (libro.portada) {
      await this.eliminarArchivo(libro.portada);
    }

    libro.portada = `/uploads/${archivo.filename}`;
    return await this.libroRepository.save(libro);
  }

  private async eliminarArchivo(portada: string) {
    const ruta = join(UPLOADS_DIR, basename(portada));
    if (existsSync(ruta)) {
      await unlink(ruta).catch(() => undefined);
    }
  }
}
