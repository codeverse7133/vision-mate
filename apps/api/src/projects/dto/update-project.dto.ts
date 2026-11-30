import { IsEnum, IsOptional, IsString, IsUrl, MaxLength, MinLength } from 'class-validator'
import { ProjectEnvironment } from '../project.entity'

export class UpdateProjectDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  name?: string

  @IsOptional()
  @IsUrl({ protocols: ['http', 'https'], require_protocol: true, require_tld: false })
  @MaxLength(2048)
  baseUrl?: string

  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string

  @IsOptional()
  @IsEnum(ProjectEnvironment)
  environment?: ProjectEnvironment
}
