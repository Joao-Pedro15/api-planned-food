import { NestFactory } from '@nestjs/core';
import { AppModule } from './core/app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import npmPackage from '../package.json';
import os from 'node:os';
import { performance } from 'node:perf_hooks';
import { patchNestJsSwagger } from 'nestjs-zod';

function getPackageDetails() {
  return {
    name: npmPackage.name,
    version: npmPackage.version,
    enterpriseName: 'Planned Food S/A',
    description: npmPackage.description,
    author: npmPackage.author,
    contact: npmPackage.contact,
  };
}

function logStartupMessage(port: number, startTime: number) {
  const { name, version, enterpriseName, author, description, contact } =
    getPackageDetails();
  const runtime = `${process.title} v${process.version}`;
  const startupTime = `${(performance.now() - startTime).toFixed(2)}ms`;

  console.log(`

░▒█▀▀█░█░░█▀▀▄░█▀▀▄░█▀▀▄░█▀▀░█▀▄░░░▒█▀▀▀░▄▀▀▄░▄▀▀▄░█▀▄
░▒█▄▄█░█░░█▄▄█░█░▒█░█░▒█░█▀▀░█░█░░░▒█▀▀░░█░░█░█░░█░█░█
░▒█░░░░▀▀░▀░░▀░▀░░▀░▀░░▀░▀▀▀░▀▀░░░░▒█░░░░░▀▀░░░▀▀░░▀▀░
===========================================================================
Application: ${name} (${version})
Enterprise:  ${enterpriseName}
Description: ${description}
Author:      ${author}
Contact:     ${contact}
Port:        ${port}
Runtime:     ${runtime}
Platform:    ${os.type()} ${os.release()} (${os.arch()})
Startup Time: ${startupTime}
============================================================================
  `);
}

// Example usage
const port = 3000;
const startTime = performance.now();

async function bootstrap() {
  patchNestJsSwagger();
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: ['http://localhost:5173', 'https://web-planned-food.vercel.app'],
    credentials: true,
  });

  const config = new DocumentBuilder()
    .setTitle(npmPackage.name)
    .setDescription(npmPackage.description)
    .setVersion(npmPackage.version)
    .setContact(npmPackage.name, npmPackage.author, npmPackage.contact)
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  await app.listen(process.env.PORT ?? 3000);
  logStartupMessage(port, startTime);
}

bootstrap();
