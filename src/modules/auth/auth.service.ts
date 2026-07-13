import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import {
  LoginDTO,
  ReSendDTO,
  ResetPasswordDTO,
  SignUpDTO,
  VerifyAccountDTO,
} from './dto/auth.dto';
import { CustomerRepository } from 'src/models/customer/customer.repository';
import { JwtService } from '@nestjs/jwt';
import type { Cache } from 'cache-manager';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { MailService } from 'src/common/mail/mail.service';
import { OtpService } from 'src/common/utils/otp.utils';
import { HashService } from 'src/common/utils/bcrypt.utils';
import { EncryptionService } from 'src/common/utils/crypto.utils';
import { Types } from 'mongoose';

@Injectable()
export class AuthService {
  constructor(
    private readonly customerRepo: CustomerRepository,
    private readonly jwtService: JwtService,
    @Inject(CACHE_MANAGER) private readonly cacheManager: Cache,
    private readonly mailService: MailService,
    private readonly otpService: OtpService,
    private readonly hashService: HashService,
    private readonly encryptionService: EncryptionService,
  ) {}

  async signUp(signUpDto: SignUpDTO) {
    const userExist = await this.customerRepo.getOne({
      email: signUpDto.email,
    });

    if (userExist) throw new ConflictException('Email already exist');

    const cachedUser = await this.cacheManager.get<SignUpDTO>(signUpDto.email);

    if (cachedUser)
      throw new BadRequestException(
        'Email already signed in go verify your account, check you inbox for OTP',
      );

    const otp = this.otpService.generateOtp();
    const preparedSignup = {
      ...signUpDto,
      password: await this.hashService.hash(signUpDto.password),
      phoneNumber: this.encryptionService.encrypt(signUpDto.phoneNumber),
    };

    await this.mailService.sendEmail(
      signUpDto.email,
      'Confirm Email',
      `<p>your OTP: ${otp}</p>`,
    );
    await this.cacheManager.set(`${signUpDto.email}:OTP`, otp, 5 * 60 * 1000);
    return await this.cacheManager.set(
      signUpDto.email,
      preparedSignup,
      60 * 60 * 1000,
    );
  }

  async login(loginDto: LoginDTO) {
    const userExist = await this.customerRepo.getOne({
      email: loginDto.email,
      role: 'Customer',
    });

    if (!userExist) throw new NotFoundException('Invalid email or password');

    if (userExist.lockUntil && userExist.lockUntil.getTime() > Date.now()) {
      throw new BadRequestException('too many attempts, try after 5 minutes');
    }

    if (userExist.lockUntil && userExist.lockUntil.getTime() <= Date.now()) {
      userExist.numberOfTries = 0;
      userExist.lockUntil = null;
      await userExist.save();
    }

    const passwordMatch = await this.hashService.compare(
      loginDto.password,
      userExist.password,
    );

    if (!passwordMatch) {
      userExist.numberOfTries = userExist.numberOfTries + 1;
      if (userExist.numberOfTries >= 5) {
        userExist.lockUntil = new Date(Date.now() + 5 * 60 * 1000);
        await userExist.save();
        throw new BadRequestException('too many attempts, try after 5 minutes');
      }
      await userExist.save();
      throw new NotFoundException('Invalid email or password');
    }

    const accessToken = this.jwtService.sign({
      sub: userExist._id,
      role: userExist['role'],
    });
    const refreshToken = this.jwtService.sign(
      { sub: userExist._id, role: userExist['role'] },
      { expiresIn: '7d' },
    );

    return { accessToken, refreshToken };
  }

  async verifyAccount(verifyAccountDTO: VerifyAccountDTO) {
    const cachedUser = await this.cacheManager.get<SignUpDTO>(verifyAccountDTO.email);

    if (!cachedUser) throw new NotFoundException('email not found go signUp');

    const cachedOTP = await this.cacheManager.get<string>(
      `${verifyAccountDTO.email}:OTP`,
    );

    if (!cachedOTP || verifyAccountDTO.OTP != cachedOTP)
      throw new ConflictException('Invalid OTP');

    await this.customerRepo.create(cachedUser);

    await this.cacheManager.del(verifyAccountDTO.email);
    await this.cacheManager.del(`${verifyAccountDTO.email}:OTP`);
  }

  async reSendOTP(reSendOTP: ReSendDTO) {
    const cachedUser = await this.cacheManager.get<SignUpDTO>(reSendOTP.email);

    if (!cachedUser) throw new NotFoundException('email not found go signUp');

    const cachedOTP = await this.cacheManager.get<string>(`${reSendOTP.email}:OTP`);

    if (cachedOTP) throw new UnauthorizedException('Your OTP still Valid');

    const OTP = this.otpService.generateOtp();

    await this.mailService.sendEmail(
      reSendOTP.email,
      'Confirm Email',
      `<p>your OTP: ${OTP}</p>`,
    );

    await this.cacheManager.set(`${reSendOTP.email}:OTP`, OTP, 5 * 60 * 1000);

    return true;
  }

  async resetPassword(resetPasswordDTO: ResetPasswordDTO) {
    const userExist = await this.customerRepo.getOne({
      email: resetPasswordDTO.email,
      role: 'Customer',
    });

    if (!userExist) throw new NotFoundException('Email not found');

    const hashedPassword = await this.hashService.hash(
      resetPasswordDTO.newPassword,
    );

    const updatedUser = await this.customerRepo.update(
      { email: resetPasswordDTO.email, role: 'Customer' },
      { password: hashedPassword },
    );

    return updatedUser;
  }

  async logOutFromAllDevices(userId: Types.ObjectId) {
    return await this.customerRepo.update(
      { _id: userId },
      { credentialsUpdatedAt: Date.now() },
    );
  }
}
