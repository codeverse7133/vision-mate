import { IsEnum, IsObject, IsOptional, IsString, IsUrl, MaxLength, MinLength } from 'class-validator'
import { ProjectEnvironment } from '../../projects/project.entity'
export class UpdateEnvironmentDto {
  @IsOptional() @IsString() @MinLength(2) @MaxLength(100) name?: string
  @IsOptional() @IsEnum(ProjectEnvironment) type?: ProjectEnvironment
  @IsOptional() @IsUrl({ protocols: ['http', 'https'], require_protocol: true, require_tld: false }) @MaxLength(2048) baseUrl?: string
  @IsOptional() @IsObject() secrets?: Record<string, string>
}
