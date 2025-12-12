"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import GenericForm, { FieldConfig } from "@/component/generic-form";
import axiosInstance from "@/app/utils/axiosInstance";

function CreateDocumentPageForm() {
  const searchParams = useSearchParams();
  const [initialValues, setInitialValues] = useState<Record<string, any>>({});
  
  useEffect(() => {
    const contractId = searchParams.get('contractId');
    const offerId = searchParams.get('offerId');
    const type = searchParams.get('type');
    const ownerId = searchParams.get('ownerId');
    
    setInitialValues({
      type: 'contract', // Always contract
      ...(ownerId && { ownerId }), // Pre-fill ownerId if provided
    });
  }, [searchParams]);

  const documentFields: FieldConfig[] = [
    {
      name: "type",
      label: "Document Type",
      type: "select",
      required: true,
      options: [
        { value: "contract", label: "Contract" },
      ],
    },
    {
      name: "documentName",
      label: "Document Name",
      type: "text",
      placeholder: "Enter document name (e.g., Employment Contract - John Doe)",
      required: true,
    },
    {
      name: "filePath",
      label: "File Path",
      type: "text",
      placeholder: "Enter document file path or URL",
      required: true,
    },
    {
      name: "ownerId",
      label: "Owner ID (Optional)",
      type: "text",
      placeholder: "Enter MongoDB Owner ID (Candidate or Employee)",
      required: false,
    },
  ];

  const handleSubmit = async (data: Record<string, any>) => {
    try {
      console.log('=== RAW FORM DATA ===');
      console.log(data);
      
      // Force type to be 'contract'
      data.type = 'contract';
      
      // Remove empty optional fields
      const cleanedData = Object.fromEntries(
        Object.entries(data).filter(([_, value]) => {
          if (value === '' || value === null || value === undefined) return false;
          return true;
        })
      );
      
      console.log('=== CLEANED DATA TO SEND ===');
      console.log(JSON.stringify(cleanedData, null, 2));
      
      const response = await axiosInstance.post(
        '/onboarding/documents',
        cleanedData
      );
      
      console.log('✅ Document created:', response.data);
      
      // If we have a contractId, update the contract with this document ID
      const contractId = searchParams.get('contractId');
      if (contractId && response.data._id) {
        try {
          await axiosInstance.patch(`/onboarding/contracts/${contractId}`, {
            documentId: response.data._id,
          });
          console.log('✅ Contract updated with document ID');
        } catch (err) {
          console.error('Failed to update contract:', err);
        }
      }
      
      alert('✅ Document created successfully!');
      
      // Redirect to offers dashboard
      window.location.href = '/hr/offers';
    } catch (error: any) {
      console.error('=== ERROR ===');
      console.error('Full error:', error);
      console.error('Error response:', error.response?.data);
      console.error('Error status:', error.response?.status);
      alert('❌ Error: ' + (error.response?.data?.message || error.message));
    }
  };

  return (
    <GenericForm
      fields={documentFields}
      onSubmit={handleSubmit}
      submitButtonText="Create Contract Document"
      initialValues={initialValues}
      key={JSON.stringify(initialValues)}
    />
  );
}

export default function CreateDocumentPage() {
  return (
    <div style={{ padding: '40px', backgroundColor: '#f5f7fa', minHeight: '100vh' }}>
      <h1 style={{ fontSize: '32px', marginBottom: '24px', color: '#1e293b' }}>
        Create Contract Document
      </h1>
      <div style={{ 
        padding: '20px', 
        backgroundColor: '#f3e8ff', 
        borderRadius: '8px', 
        marginBottom: '24px',
        border: '2px solid #8b5cf6'
      }}>
        <h3 style={{ margin: '0 0 10px 0', color: '#581c87', fontSize: '18px', fontWeight: '600' }}>
          📄 Contract Document Information
        </h3>
        <p style={{ margin: '0 0 8px 0', color: '#6b21a8', lineHeight: '1.6' }}>
          Create a contract document. This document will be automatically linked to the contract.
        </p>
        <p style={{ margin: 0, color: '#6b21a8', lineHeight: '1.6', fontSize: '14px' }}>
          <strong>Note:</strong> Document type is fixed to <strong>Contract</strong> only.
        </p>
      </div>
      <Suspense fallback={<div>Loading form...</div>}>
        <CreateDocumentPageForm />
      </Suspense>
    </div>
  );
}