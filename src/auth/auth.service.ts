import { BadRequestException, Injectable, InternalServerErrorException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './entities/user.entity';
import { attempt } from 'src/common/utils/attempt';
import { CreateUserDto, LoginUserDto } from './dto';
import { JwtPayload } from './interfaces/jwt-payload';
import { v4 as uuid } from 'uuid';


@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly jwtService: JwtService,
  ) {}

  async create(createUserDto: CreateUserDto) {

    const {password, ...userData} = createUserDto;

    const { data: user, error } = await attempt(() => {
      const user = this.userRepository.create({
        ...userData,
        password:bcrypt.hashSync(password,10)
      });
      return this.userRepository.save(user);
    });

    
   

    if (error) {
     this.handleDBErrors(error)
    }


    const { password: _, ...rest } = user!;
    return  {
      ...rest,
      token:this.getJwtToken({id:rest.email})
    };

  }

  async login(loginUserDto:LoginUserDto){

    const {password,email} = loginUserDto;

    const {data: user,error} = await attempt(() => {
        const user =  this.userRepository.findOne({
          where: {email},
          select: { email :true,password:true,id:true,roles:true}
        })
        
        return user
    })

    if (error) this.handleDBErrors(error)

    if (!user) throw new UnauthorizedException('Credentials are not valid')

          
    if (!bcrypt.compareSync(password,user.password)) throw new UnauthorizedException('Credentials are not valid ')

    const refreshTokenIdentifier = uuid();
    user.currentRefreshTokenIdentifier = refreshTokenIdentifier;

    const userRefresh = await this.userRepository.save(user)

    return {
      ...user,
      token:this.getJwtToken({id:user.id}),
      refresh_token:userRefresh.currentRefreshTokenIdentifier
    }
  }

    async refreshToken(refreshTokenIdentifier: string) {
      // 1. Buscar al usuario por el identificador de refresh token
      const user = await this.userRepository.findOneBy({
          currentRefreshTokenIdentifier: refreshTokenIdentifier,
      });

      // 2. Si no hay coincidencia, es inválido o fue revocado
      if (!user) {
          throw new UnauthorizedException('Invalid or expired refresh token.');
      }

      // 3. Generar un nuevo Access Token
      return {
          // Datos del usuario para el cliente
          email: user.email,
          fullName: user.fullName,
          roles: user.roles,
          isActive: user.isActive,
          // Nuevo Access Token de corta duración
          access_token: this.getJwtToken({ id: user.id }),
      };
  }

  async checkAuthStatus( user: User ){

    return {
      ...user,
      token: this.getJwtToken({ id: user.id })
    };

  }


  private getJwtToken(payload:JwtPayload) {
    const token = this.jwtService.sign(payload)
    return token;
  }


  private handleDBErrors(error:any):never {
    if (error.code === '23505') {
      throw new BadRequestException(error.detail)
    }
    console.log(error);

    throw new InternalServerErrorException(
        'Please check server logs',
    );
    
  }
}
