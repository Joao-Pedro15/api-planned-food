import { z } from 'zod';
import { createZodDto } from 'nestjs-zod';

export const GoogleLoginSchema = z.object({
  idToken: z.string().min(1, 'idToken é obrigatório'),
});

export class GoogleLoginDto extends createZodDto(GoogleLoginSchema) {}
