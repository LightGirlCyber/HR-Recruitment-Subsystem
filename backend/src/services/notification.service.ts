import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateNotificationDto } from 'src/dto/create-notification.dto';
import { Notification, NotificationDocument } from 'src/models/notification.schema';

@Injectable()
export class NotificationService {
  constructor(
    @InjectModel(Notification.name)
    private readonly notificationModel: Model<NotificationDocument>,
  ) {}

  async createNotification(notificationData: CreateNotificationDto): Promise<NotificationDocument> {
    const newNotification = new this.notificationModel(notificationData);
    return newNotification.save();
  }

  async getAllNotifications(): Promise<NotificationDocument[]> {
    return this.notificationModel.find().sort({ createdAt: -1 }).exec();
  }

  async getNotificationById(id: string): Promise<NotificationDocument> {
    const notification = await this.notificationModel.findById(id).exec();
    if (!notification) throw new NotFoundException('Notification not found');
    return notification;
  }
}