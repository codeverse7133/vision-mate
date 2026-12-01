import { IsEnum, IsOptional, IsString, IsUrl, MaxLength, MinLength } from 'class-validator'
import { ProjectEnvironment } from '../project.entity'

export class CreateProjectDto {
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  name!: string

  @IsUrl({ protocols: ['http', 'https'], require_protocol: true, require_tld: false })
  @MaxLength(2048)
  baseUrl!: string

  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string

  @IsEnum(ProjectEnvironment)
  environment!: ProjectEnvironment
}
