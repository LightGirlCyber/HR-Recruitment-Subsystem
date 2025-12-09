"use client";

import GenericForm, { FieldConfig } from "@/component/generic-form";
import axiosInstance from "@/app/utils/axiosInstance";

export default function CreateOfferPage() {
  
  const offerFields: FieldConfig[] = [
    {
      name: "applicationId",
      label: "Application ID",
      type: "text",
      placeholder: "Enter MongoDB Application ID",
      required: true,
    },
    {
      name: "candidateId",
      label: "Candidate ID",
      type: "text",
      placeholder: "Enter MongoDB Candidate ID",
      required: true,
    },
    {
      name: "hrEmployeeId",
      label: "HR Employee ID",
      type: "text",
      placeholder: "Enter MongoDB HR Employee ID",
      required: false,
    },
    {
      name: "role",
      label: "Role/Position",
      type: "text",
      placeholder: "e.g., Senior Software Engineer",
      required: true,
    },
    {
      name: "grossSalary",
      label: "Gross Salary",
      type: "number",
      placeholder: "e.g., 80000",
      required: true,
    },
    {
      name: "signingBonus",
      label: "Signing Bonus",
      type: "number",
      placeholder: "e.g., 5000 (optional)",
      required: false,
    },
    {
      name: "benefits",
      label: "Benefits",
      type: "text",
      placeholder: "Enter benefits (comma-separated)",
      required: false,
    },
    {
      name: "insurances",
      label: "Insurances",
      type: "text",
      placeholder: "Enter insurance details",
      required: false,
    },
    {
      name: "conditions",
      label: "Conditions",
      type: "textarea",
      placeholder: "Enter any conditions or terms",
      required: false,
    },
    {
      name: "content",
      label: "Offer Content",
      type: "textarea",
      placeholder: "Enter the full offer letter content",
      required: true,
    },
    {
      name: "deadline",
      label: "Response Deadline",
      type: "date",
      required: true,
    },
  ];

  const handleSubmit = async (data: Record<string, any>) => {
    try {
      console.log('=== RAW FORM DATA ===');
      console.log(data);
      
      // Convert benefits string to array if provided
      if (data.benefits && typeof data.benefits === 'string') {
        data.benefits = data.benefits.split(',').map((benefit: string) => benefit.trim()).filter(Boolean);
      }
      
      // Convert deadline to ISO format if provided
      if (data.deadline) {
        data.deadline = new Date(data.deadline).toISOString();
      }
      
      // Convert salary fields to numbers
      if (data.grossSalary) {
        data.grossSalary = Number(data.grossSalary);
      }
      if (data.signingBonus) {
        data.signingBonus = Number(data.signingBonus);
      }
      
      // Set default statuses (lowercase to match backend enums)
      data.applicantResponse = 'pending';
      data.finalStatus = 'pending';
      
      // Remove empty optional fields
      const cleanedData = Object.fromEntries(
        Object.entries(data).filter(([_, value]) => {
          if (value === '' || value === null || value === undefined) return false;
          if (Array.isArray(value) && value.length === 0) return false;
          return true;
        })
      );
      
      console.log('=== CLEANED DATA TO SEND ===');
      console.log(JSON.stringify(cleanedData, null, 2));
      
      const response = await axiosInstance.post(
        '/recruitment/offers',
        cleanedData
      );
      
      alert('Offer created successfully!');
      console.log('Created:', response.data);
    } catch (error: any) {
      console.error('=== ERROR ===');
      console.error('Full error:', error);
      console.error('Error response:', error.response?.data);
      console.error('Error status:', error.response?.status);
      alert('Error: ' + (error.response?.data?.message || error.message));
    }
  };

  return (
    <div style={{ padding: '40px', backgroundColor: '#f5f7fa', minHeight: '100vh' }}>
      <h1 style={{ fontSize: '32px', marginBottom: '24px', color: '#1e293b' }}>
        Create Job Offer
      </h1>
      <GenericForm
        fields={offerFields}
        onSubmit={handleSubmit}
        submitButtonText="Create Offer"
      />
    </div>
  );
}