import { Injectable } from '@nestjs/common';

@Injectable()
export class OtpService {
  generateOtp() {
    return Math.floor(Math.random() * 100000 + 900000);
  }
}
