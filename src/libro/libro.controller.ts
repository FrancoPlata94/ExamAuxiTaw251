import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { AuthGuard } from '../auth/guards/auth.guard.js';
import { portadaMulterOptions } from '../common/multer.config.js';
import { CreateLibroDto } from './dto/create-libro.dto.js';
import { UpdateLibroDto } from './dto/update-libro.dto.js';
import { LibroService } from './libro.service.js';

@ApiTags('Libros')
@Controller('libros')
export class LibroController {
  constructor(private readonly libroService: LibroService) {}

  @Get()
  @ApiOperation({ summary: 'Listar todos los libros' })
  findAll() {
    return this.libroService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener un libro por id' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.libroService.findOne(id);
  }

  @Post()
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Crear un libro (requiere token)' })
  create(@Body() createLibroDto: CreateLibroDto) {
    return this.libroService.create(createLibroDto);
  }

  @Patch(':id')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Actualizar un libro (requiere token)' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateLibroDto: UpdateLibroDto,
  ) {
    return this.libroService.update(id, updateLibroDto);
  }

  @Delete(':id')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Eliminar un libro (requiere token)' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.libroService.remove(id);
  }

  @Post(':id/portada')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Subir la portada de un libro (requiere token)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        portada: { type: 'string', format: 'binary' },
      },
    },
  })
  @UseInterceptors(FileInterceptor('portada', portadaMulterOptions))
  subirPortada(
    @Param('id', ParseIntPipe) id: number,
    @UploadedFile() portada?: Express.Multer.File,
  ) {
    if (!portada) {
      throw new BadRequestException('La portada es obligatoria');
    }
    return this.libroService.subirPortada(id, portada);
  }
}
