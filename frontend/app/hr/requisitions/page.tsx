"use client";

import GenericForm, { FieldConfig } from "@/component/generic-form";
import { createRequisition } from "@/lib/api/recruitment";

export default function CreateRequisitionPage() {
  
  const requisitionFields: FieldConfig[] = [
    {
      name: "requisition Id",
      label: "requisition ID",
      type: "text",
      placeholder: "Enter MongoDB requisition ID",
      required: true,
    },
    
    {
      name: "templateId",
      label: "Template ID",
      type: "text",
      placeholder: "Enter MongoDB Template ID",
      required: true,
    },
    {
      name: "openings",
      label: "Number of Openings",
      type: "number",
      placeholder: "e.g., 2",
      required: true,
    },
    {
      name: "location",
      label: "Location",
      type: "text",
      placeholder: "e.g., New York, NY",
      required: true,
    },
    {
      name: "hiringManagerId",
      label: "Hiring Manager ID",
      type: "text",
      placeholder: "Enter MongoDB hiring manager ID",
      required: true,
    },
    {
      name: "publishStatus",
      label: "Publish Status",
      type: "select",
      required: true,
      options: [
        { value: "draft", label: "Draft" },
        { value: "published", label: "Published" },
        { value: "closed", label: "Closed" },
      ],
    },
    {
      name: "postingDate",
      label: "Posting Date",
      type: "date",
      required: false,
    },
    {
      name: "expiryDate",
      label: "Expiry Date",
      type: "date",
      required: false,
    },
  ];

  const handleSubmit = async (data: Record<string, any>) => {
    try {

    
      const result = await createRequisition(data);
      alert('Requisition created successfully!');
      console.log('Created:', result);
    } catch (error: any) {
      console.error("Error:", error);
      alert('Error: ' + error.message);
    }
  };

  return (
    <div style={{ padding: '40px', backgroundColor: '#f5f7fa', minHeight: '100vh' }}>
      <h1 style={{ fontSize: '32px', marginBottom: '24px', color: '#1e293b' }}>
        Create Job Requisition
      </h1>
      <GenericForm
        fields={requisitionFields}
        onSubmit={handleSubmit}
        submitButtonText="Create Requisition"
      />
    </div>
  );
}