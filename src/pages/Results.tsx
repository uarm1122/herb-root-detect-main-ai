import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PlantResult } from '@/components/PlantResult';
import { Navbar } from '@/components/Navbar';

interface ResultsState {
  result: any;
  image: string;
}

const Results = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as ResultsState;

  if (!state || !state.result) {
    navigate('/');
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <Button 
            variant="outline" 
            onClick={() => navigate('/')}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            กลับหน้าหลัก
          </Button>
        </div>
        
        <PlantResult 
          result={state.result} 
          image={state.image} 
        />
        
        <div className="text-center mt-8">
          <Button 
            variant="hero" 
            onClick={() => navigate('/')}
            size="lg"
          >
            วิเคราะห์ภาพใหม่
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Results;