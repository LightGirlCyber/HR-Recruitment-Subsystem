import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { OnboardingService } from '../services/onboarding.service';
import { CreateOnboardingTaskDto } from '../dto/create-onboarding-task.dto';
import { UpdateOnboardingTaskDto } from '../dto/update-onboarding-task.dto';
import { CreateContractDto } from '../dto/create-onboarding-contract.dto';
import { UpdateContractDto } from '../dto/update-onboarding-contract.dto';

@Controller('onboarding')
export class OnboardingController {
  constructor(private readonly onboardingService: OnboardingService) {}

  //contract related controller functions

  @Get('contracts')
  async getAllContracts() {
    return this.onboardingService.getAllContracts();
  }

  @Get('contracts/:id')
  async getContract(@Param('id') id: string) {
    return this.onboardingService.getContractById(id);
  }

  @Post('contracts')
  async createContract(@Body() dto: CreateContractDto) {
    return this.onboardingService.createContract(dto);
  }

  @Patch('contracts/:id')
  async updateContract(
    @Param('id') id: string,
    @Body() dto: UpdateContractDto
  ) {
    return this.onboardingService.updateContract(id, dto);
  }

  @Delete('contracts/:id')
  async deleteContract(@Param('id') id: string) {
    return this.onboardingService.deleteContract(id);
  }

  // onboarding task related controller functions

  @Get('tasks')
  async getAllTasks() {
    return this.onboardingService.getAllTasks();
  }

  @Get('tasks/:id')
  async getTask(@Param('id') id: string) {
    return this.onboardingService.getTaskById(id);
  }

  @Get('tasks/employee/:employeeId')
  async getEmployeeTasks(@Param('employeeId') employeeId: string) {
    return this.onboardingService.getTasksByEmployee(employeeId);
  }

  @Post('tasks')
  async createTask(@Body() dto: CreateOnboardingTaskDto) {
    return this.onboardingService.createTask(dto);
  }

  @Patch('tasks/:id/:taskIndex')
  async updateTask(
    @Param('id') id: string,
    @Param('taskIndex') taskIndex: string,
    @Body() dto: UpdateOnboardingTaskDto
  ) {
    return this.onboardingService.updateTask(id, +taskIndex, dto);
  }

  @Delete('tasks/:id/:taskIndex')
  async deleteTask(
    @Param('id') id: string,
    @Param('taskIndex') taskIndex: string
  ) {
    return this.onboardingService.deleteTask(id, +taskIndex);
  }

  @Delete('tasks/:id')
  async deleteOnboardingRecord(@Param('id') id: string) {
    return this.onboardingService.deleteOnboardingRecord(id);
  }
}