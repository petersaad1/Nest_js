import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

type MailConfig = {
  port?: number;
  host?: string;
  email?: string;
  password?: string;
};

@Injectable()
export class MailService {
  private readonly transporter: ReturnType<typeof nodemailer.createTransport>;

  constructor(private readonly configService: ConfigService) {
    const mailConfig = this.configService.get<MailConfig>('mailer') ?? {};

    this.transporter = nodemailer.createTransport({
      port: mailConfig.port,
      host: mailConfig.host,
      secure: true,
      auth: {
        pass: mailConfig.password,
        user: mailConfig.email,
      },
      tls: {
        rejectUnauthorized: false,
      },
    });
  }

  sendEmail(to: string, subject: string, html: string) {
    const mailConfig = this.configService.get<MailConfig>('mailer') ?? {};

    return this.transporter.sendMail({
      from: `"DEMO" <${mailConfig.email}>`,
      to,
      subject,
      html,
    });
  }
}
