import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { UsuarioService } from '../usuario/usuario.service.js';
import { CreateUsuarioDto } from '../usuario/dto/create-usuario.dto.js';
import { LoginDto } from './dto/login.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly usuarioService: UsuarioService,
    private readonly jwtService: JwtService,
  ) {}

  async register(registerDto: CreateUsuarioDto) {
    const existe = await this.usuarioService.findByEmail(registerDto.email);
    if (existe) {
      throw new ConflictException('El email ya está registrado');
    }

    const passwordHash = await bcrypt.hash(registerDto.password, 10);
    const usuario = await this.usuarioService.create({
      ...registerDto,
      password: passwordHash,
    });

    // La respuesta no debe incluir la contraseña
    return {
      idUsuario: usuario.idUsuario,
      username: usuario.username,
      email: usuario.email,
      creadoEn: usuario.creadoEn,
      actualizadoEn: usuario.actualizadoEn,
    };
  }

  async login(loginDto: LoginDto) {
    const usuario = await this.usuarioService.findByEmail(loginDto.email);
    if (!usuario) {
      throw new UnauthorizedException('Email o contraseña incorrectos');
    }

    const passwordValida = await bcrypt.compare(
      loginDto.password,
      usuario.password,
    );
    if (!passwordValida) {
      throw new UnauthorizedException('Email o contraseña incorrectos');
    }

    const payload = {
      sub: usuario.idUsuario,
      idUsuario: usuario.idUsuario,
      username: usuario.username,
      email: usuario.email,
    };

    return {
      mensaje: 'Login exitoso',
      token: await this.jwtService.signAsync(payload),
    };
  }
}
