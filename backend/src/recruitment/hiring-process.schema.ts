import {  Prop , Schema , SchemaFactory } from '@nestjs/mongoose' ;
import { HydratedDocument } from 'mongoose';

export enum StageName {
  Screening = 'Screening' ,
  Shortlisting = 'Shortlisting' ,
  Interview = 'Interview' ,
  Offer = 'Offer' , 
  Hired = 'Hired' 
}

export type HiringProcessDocument = HydratedDocument<HiringProcess>;

@Schema()

export class HiringProcess {

   //@Prop ({ required: true })
  //templateName: string ; //hirng coulld be standard hiring , internship hiring or 

  @Prop({
      type: [
        {
          name: { type: String, enum: Object.values(StageName), required: true },
          order: { type: Number, required: true },
          description: { type: String, default: '' },
        },
      ],
      default: [
        { name: StageName.Screening, order: 1, description: '' },
        { name: StageName.Shortlisting, order: 2, description: '' },
        { name: StageName.Interview, order: 3, description: '' },
        { name: StageName.Offer, order: 4, description: '' },
        { name: StageName.Hired, order: 5, description: '' },
      ],
    })
    stages: {
      name: StageName;
      order: number;
      description: string;
    }[];

  @Prop ({ type: [String] , default : [] })
  associatedDepartments : string [] ;
  
  @Prop ({ type: [String] , default : [] })
  associatedPositions : string [] ;
  
}

export const HiringProcessSchema = SchemaFactory.createForClass(HiringProcess);