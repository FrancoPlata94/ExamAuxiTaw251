import { Controller, Get, Redirect } from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';

@ApiExcludeController()
@Controller()
export class AppController {
  // Al abrir http://localhost:3000 se muestra la documentación (requisito del examen)
  @Get()
  @Redirect('/docs', 302)
  redirectToDocs(): void {}
}
