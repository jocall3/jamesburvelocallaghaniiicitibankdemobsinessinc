import { Controller, Post, Body, Get, Req, Res, HttpStatus } from '@nestjs/common';
import { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  async login(@Body() loginDto: LoginDto, @Res() res: Response) {
    const result = await this.authService.login(loginDto);
    if (result.success) {
      res.status(HttpStatus.OK).json(result.data);
    } else {
      res.status(HttpStatus.UNAUTHORIZED).json({ message: result.error });
    }
  }

  @Post('logout')
  async logout(@Req() req: Request, @Res() res: Response) {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(HttpStatus.BAD_REQUEST).json({ message: 'Authorization token not provided' });
    }
    const result = await this.authService.logout(token);
    if (result.success) {
      res.status(HttpStatus.OK).json({ message: 'Logout successful' });
    } else {
      res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ message: result.error });
    }
  }

  @Post('refresh-token')
  async refreshToken(@Body() refreshTokenDto: RefreshTokenDto, @Res() res: Response) {
    const result = await this.authService.refreshToken(refreshTokenDto.refreshToken);
    if (result.success) {
      res.status(HttpStatus.OK).json(result.data);
    } else {
      res.status(HttpStatus.UNAUTHORIZED).json({ message: result.error });
    }
  }

  // Placeholder for SSO endpoint - actual implementation will depend on SSO provider
  @Get('sso')
  async sso(@Req() req: Request, @Res() res: Response) {
    // In a real application, this would redirect to the SSO provider's login page
    // or handle a callback from the SSO provider.
    // For this self-contained example, we'll return a placeholder message.
    res.status(HttpStatus.OK).json({ message: 'SSO endpoint reached. Implement SSO logic here.' });
  }
}
<ctrl63>