import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post } from '@nestjs/common'
import { CreateProjectDto } from './dto/create-project.dto'
import { UpdateProjectDto } from './dto/update-project.dto'
import { ProjectsService } from './projects.service'

@Controller('projects')
export class ProjectsController {
  constructor(private readonly projects: ProjectsService) {}

  @Get()
  findAll() { return this.projects.findAll() }

  @Get(':id')
  findOne(@Param('id', new ParseUUIDPipe()) id: string) { return this.projects.findOne(id) }

  @Post()
  create(@Body() input: CreateProjectDto) { return this.projects.create(input) }

  @Patch(':id')
  update(@Param('id', new ParseUUIDPipe()) id: string, @Body() input: UpdateProjectDto) { return this.projects.update(id, input) }

  @Delete(':id')
  remove(@Param('id', new ParseUUIDPipe()) id: string) { return this.projects.remove(id) }
}
