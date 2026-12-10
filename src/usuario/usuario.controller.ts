import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UsuarioService } from './usuario.service.js';
import { AuthGuard } from '../auth/guards/auth.guard.js';

@ApiTags('Usuarios')
@ApiBearerAuth()
@Controller('usuarios')
export class UsuarioController {
  constructor(private readonly usuarioService: UsuarioService) {}

  @Get()
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Listar usuarios (sin contraseñas)' })
  findAll() {
    return this.usuarioService.findAll();
  }
}
