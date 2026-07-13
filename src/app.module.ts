import { CacheModule } from '@nestjs/cache-manager';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import KeyvRedis, { Keyv } from '@keyv/redis';
import { KeyvCacheableMemory } from 'cacheable';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import configuration from './config/configuration';
import { AuthModule } from './modules/auth/auth.module';
import { BrandModule } from './modules/brand/brand.module';
import { CategoryModule } from './modules/category/category.module';
import { ProductModule } from './modules/product/product.module';
import { UserModule } from './modules/user/user.module';
import { FileUploadModule } from './shared/file-upload/file-uplaod.module';
import { BrandMongoModule } from './shared/modules/brand-mongo.module';
import { CategoryMongoModule } from './shared/modules/category-mongo.module';
import { ProductMongoModule } from './shared/modules/product-mong.module';
import { UserMongoModule } from './shared/modules/user-mongo.module';

type AppConfig = {
  database: { url?: string };
  cache: { url?: string };
};

function createCacheStores(cacheUrl: string | undefined) {
  return [
    new Keyv({
      store: new KeyvCacheableMemory({ ttl: 60_000, lruSize: 5_000 }),
    }),
    new KeyvRedis(cacheUrl),
  ];
}

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [configuration] }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        uri: configService.get<AppConfig['database']>('database')?.url,
      }),
    }),
    CacheModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      isGlobal: true,
      useFactory: (configService: ConfigService) => ({
        stores: createCacheStores(configService.get<AppConfig['cache']>('cache')?.url),
      }),
    }),
    UserMongoModule,
    AuthModule,
    UserModule,
    FileUploadModule,
    CategoryModule,
    CategoryMongoModule,
    BrandModule,
    BrandMongoModule,
    ProductModule,
    ProductMongoModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
