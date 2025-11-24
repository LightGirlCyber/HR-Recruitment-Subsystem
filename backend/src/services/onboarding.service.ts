// backend/src/services/onboarding.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { OnboardingTask, OnboardingTaskDocument } from '../models/onboarding-task.schema';
import { OnboardingDocument, OnboardingDocumentDocument } from '../models/onboarding-document.schema';


import { CreateOnboardingTaskDto } from 'src/dto/create-onboarding-task.dto';
import { UpdateOnboardingTaskDto } from 'src/dto/update-onboarding-task.dto';
import { CreateOnboardingDocumentDto } from 'src/dto/create-onboarding-document.dto';
import { VerifyOnboardingDocumentDto } from 'src/dto/verify-onboarding-document.dto';

@Injectable()
export class OnboardingService {
  constructor(
    @InjectModel(OnboardingTask.name)
    private readonly onboardingTaskModel: Model<OnboardingTaskDocument>,

    @InjectModel(OnboardingDocument.name)
    private readonly onboardingDocumentModel: Model<OnboardingDocumentDocument>,
  ) {}

  // ---------------------- TASKS (Setup & Task Mgmt) ----------------------

  async createTask(dto: CreateOnboardingTaskDto): Promise<OnboardingTaskDocument> {
    const data = {
      ...dto,
      dueDate: new Date(dto.dueDate),
      completedAt: dto.completedAt ? new Date(dto.completedAt) : undefined,
    };

    const task = new this.onboardingTaskModel(data);
    return task.save();
  }

  async getAllTasks(employeeId?: string, status?: TaskStatus) {
    const query: any = {};
    if (employeeId) query.employeeId = employeeId;
    if (status) query.status = status;

    return this.onboardingTaskModel.find(query).sort({ orderIndex: 1, dueDate: 1 }).exec();
  }

  async getTaskById(id: string) {
    const task = await this.onboardingTaskModel.findById(id).exec();
    if (!task) {
      throw new NotFoundException(`Onboarding task ${id} not found`);
    }
    return task;
  }

  async updateTask(id: string, dto: UpdateOnboardingTaskDto) {
    const updateData: any = { ...dto };

    if (dto.dueDate) {
      updateData.dueDate = new Date(dto.dueDate);
    }
    if (dto.completedAt) {
      updateData.completedAt = new Date(dto.completedAt);
    }

    const task = await this.onboardingTaskModel
      .findByIdAndUpdate(id, updateData, { new: true })
      .exec();

    if (!task) {
      throw new NotFoundException(`Onboarding task ${id} not found`);
    }
    return task;
  }

  async completeTask(id: string) {
    const task = await this.onboardingTaskModel
      .findByIdAndUpdate(
        id,
        { status: TaskStatus.Completed, completedAt: new Date() },
        { new: true },
      )
      .exec();

    if (!task) {
      throw new NotFoundException(`Onboarding task ${id} not found`);
    }
    return task;
  }

  // ---------------------- DOCUMENTS (ONB-007) ----------------------

  async uploadDocument(dto: CreateOnboardingDocumentDto) {
    const hasCandidate = !!dto.candidateId;
    const hasEmployee = !!dto.employeeId;

    if (!hasCandidate && !hasEmployee) {
      throw new Error('Either candidateId or employeeId is required');
    }
    if (hasCandidate && hasEmployee) {
      throw new Error('Cannot have both candidateId and employeeId');
    }

    const document = new this.onboardingDocumentModel({
      ...dto,
      status: DocumentStatus.Pending,
    });

    return document.save();
  }

  async getDocuments(candidateId?: string, employeeId?: string, status?: DocumentStatus) {
    const query: any = {};
    if (candidateId) query.candidateId = candidateId;
    if (employeeId) query.employeeId = employeeId;
    if (status) query.status = status;

    return this.onboardingDocumentModel.find(query).sort({ createdAt: -1 }).exec();
  }

  async getDocumentById(id: string) {
    const doc = await this.onboardingDocumentModel.findById(id).exec();
    if (!doc) {
      throw new NotFoundException(`Onboarding document ${id} not found`);
    }
    return doc;
  }

  async verifyDocument(id: string, dto: VerifyOnboardingDocumentDto) {
    const doc = await this.onboardingDocumentModel
      .findByIdAndUpdate(
        id,
        {
          status: DocumentStatus.Verified,
          verifiedBy: dto.verifiedBy,
          verifiedAt: new Date(),
        },
        { new: true },
      )
      .exec();

    if (!doc) {
      throw new NotFoundException(`Onboarding document ${id} not found`);
    }
    return doc;
  }
}
