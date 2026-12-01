import { IsEnum, IsString, IsUrl, MaxLength, MinLength } from 'class-validator'
import { ProjectEnvironment } from '../../projects/project.entity'
export class ImportEnvironmentDto {
  @IsString() @MinLength(2) @MaxLength(100) name!: string
  @IsEnum(ProjectEnvironment) type!: ProjectEnvironment
  @IsUrl({ protocols: ['http', 'https'], require_protocol: true, require_tld: false }) @MaxLength(2048) baseUrl!: string
  @IsString() @MinLength(1) @MaxLength(100000) content!: string
}
