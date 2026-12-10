import { IsEmail, IsNotEmpty, IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';
export class RegistrarUsuarioDto {
 @IsString() @IsNotEmpty() @Matches(/\S/) @MaxLength(100) nombre!:string;
 @IsOptional() @IsString() @Matches(/\S/) @MaxLength(100) nombres?:string;
 @IsOptional() @IsString() @Matches(/\S/) @MaxLength(100) apellidos?:string;
 @IsEmail() @MaxLength(150) email!:string;
 @IsString() @MinLength(8) @MaxLength(72) contrasena!:string;
}
