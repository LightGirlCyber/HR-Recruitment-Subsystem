import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Onboarding, OnboardingDocument } from '../models/onboarding.schema';
import { Contract, ContractDocument } from '../models/contract.schema';
import { CreateOnboardingTaskDto } from '../dto/create-onboarding-task.dto';
import { UpdateOnboardingTaskDto } from '../dto/update-onboarding-task.dto';
import { OnboardingTaskStatus } from 'src/enums/onboarding-task-status.enum';

@Injectable()
export class OnboardingService {
  constructor(
    @InjectModel(Onboarding.name)
    private readonly onboardingModel: Model<OnboardingDocument>,
    
    @InjectModel(Contract.name)
    private readonly contractModel: Model<ContractDocument>,
  ) {}

  // contract related services

  async createContract(dto: any): Promise<ContractDocument> {
    const newContract = new this.contractModel(dto);
    return newContract.save();
  }

  async getAllContracts(): Promise<ContractDocument[]> {
    return this.contractModel.find().populate('offerId').populate('documentId').exec();
  }

  async getContractById(contractId: string): Promise<ContractDocument> {
    const contract = await this.contractModel
      .findById(contractId)
      .populate('offerId')
      .populate('documentId')
      .exec();

    if (!contract) {
      throw new NotFoundException(`Contract with ID ${contractId} not found`);
    }

    return contract;
  }

  async updateContract(contractId: string, dto: any): Promise<ContractDocument> {
    const updatedContract = await this.contractModel.findByIdAndUpdate(
      contractId,
      dto,
      { new: true }
    );

    if (!updatedContract) {
      throw new NotFoundException(`Contract with ID ${contractId} not found`);
    }

    return updatedContract;
  }

  async deleteContract(contractId: string): Promise<void> {
    const result = await this.contractModel.findByIdAndDelete(contractId);
    if (!result) {
      throw new NotFoundException(`Contract with ID ${contractId} not found`);
    }
  }

  // onboarding task services

  async createTask(dto: CreateOnboardingTaskDto): Promise<OnboardingDocument> {
    // Check if onboarding record exists for this employee
    let onboarding = await this.onboardingModel.findOne({ employeeId: new Types.ObjectId(dto.employeeId) });

    if (!onboarding) {
      // Create new onboarding record if doesn't exist
      onboarding = new this.onboardingModel({
        employeeId: dto.employeeId,
        tasks: [],
        completed: false,
      });
    }

    // Add new task to tasks array
    onboarding.tasks.push({
      name: dto.name,
      department: dto.department,
      status: dto.status || OnboardingTaskStatus.PENDING,
      deadline: dto.deadline,
      completedAt: dto.completedAt,
      documentId: dto.documentId,
      notes: dto.notes,
    });

    return onboarding.save();
  }

  async getAllTasks(): Promise<OnboardingDocument[]> {
    return this.onboardingModel.find().populate('employeeId').exec();
  }

  async getTaskById(taskId: string): Promise<OnboardingDocument> {
    const onboarding = await this.onboardingModel.findById(taskId).populate('employeeId').exec();

    if (!onboarding) {
      throw new NotFoundException(`Onboarding record with ID ${taskId} not found`);
    }

    return onboarding;
  }

  async getTasksByEmployee(employeeId: string): Promise<OnboardingDocument> {
    const onboarding = await this.onboardingModel
      .findOne({ employeeId: new Types.ObjectId(employeeId) })
      .populate('employeeId')
      .exec();

    if (!onboarding) {
      throw new NotFoundException(`Onboarding record for employee ${employeeId} not found`);
    }

    return onboarding;
  }

  async updateTask(taskId: string, taskIndex: number, dto: UpdateOnboardingTaskDto): Promise<OnboardingDocument> {
    const onboarding = await this.onboardingModel.findById(taskId);

    if (!onboarding) {
      throw new NotFoundException(`Onboarding record with ID ${taskId} not found`);
    }

    if (taskIndex < 0 || taskIndex >= onboarding.tasks.length) {
      throw new BadRequestException('Invalid task index');
    }

    // Update the specific task
    Object.assign(onboarding.tasks[taskIndex], dto);

    // If status is completed, set completedAt
    if (dto.status === OnboardingTaskStatus.COMPLETED && !onboarding.tasks[taskIndex].completedAt) {
      onboarding.tasks[taskIndex].completedAt = new Date();
    }

    // Check if all tasks are completed
    const allCompleted = onboarding.tasks.every(
      task => task.status === OnboardingTaskStatus.COMPLETED
    );

    if (allCompleted) {
      onboarding.completed = true;
      onboarding.completedAt = new Date();
    }

    return onboarding.save();
  }

  async deleteTask(taskId: string, taskIndex: number): Promise<OnboardingDocument> {
    const onboarding = await this.onboardingModel.findById(taskId);

    if (!onboarding) {
      throw new NotFoundException(`Onboarding record with ID ${taskId} not found`);
    }

    if (taskIndex < 0 || taskIndex >= onboarding.tasks.length) {
      throw new BadRequestException('Invalid task index');
    }

    // Remove task from array
    onboarding.tasks.splice(taskIndex, 1);

    return onboarding.save();
  }

  async deleteOnboardingRecord(onboardingId: string): Promise<void> {
    const result = await this.onboardingModel.findByIdAndDelete(onboardingId);
    if (!result) {
      throw new NotFoundException(`Onboarding record with ID ${onboardingId} not found`);
    }
  }
}