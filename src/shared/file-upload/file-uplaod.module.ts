import { Module } from '@nestjs/common';
import { FileUploadController } from './file-upload.controller';
import { CloudinaryProvider } from './providers/cloudinary.provider';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary } from 'cloudinary';

type UploaderConfig = {
  cloudName?: string;
  apiKey?: string;
  apiSecret?: string;
};

@Module({
  controllers: [FileUploadController],
  providers: [
    {
      provide: 'CLOUDINARY',
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const uploaderConfig = configService.get<UploaderConfig>('uploader') ?? {};

        cloudinary.config({
          cloud_name: uploaderConfig.cloudName,
          api_key: uploaderConfig.apiKey,
          api_secret: uploaderConfig.apiSecret,
        });

        return cloudinary;
      },
    },
    CloudinaryProvider,
    {
      provide: 'FILE_UPLOAD_PROVIDER',
      useExisting: CloudinaryProvider,
    },
  ],
  exports: ['FILE_UPLOAD_PROVIDER'],
})
export class FileUploadModule {}
