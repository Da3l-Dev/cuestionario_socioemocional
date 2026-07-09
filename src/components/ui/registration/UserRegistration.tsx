// client/src/components/registration/UserRegistration.tsx
import React, { useState, type ChangeEvent, type FormEvent } from 'react';  // 👈 Importar tipos con 'type'
import Button from '../common/Button';
import Input from '../common/Input';
import type { UserRegistrationData } from '../../../types'; 
interface UserRegistrationProps {
  onSubmit: (data: UserRegistrationData) => void;
  loading: boolean;
}

interface Errors {
  curp?: string;
  nombreCompleto?: string;
  cct?: string;
  email?: string;
}

const UserRegistration: React.FC<UserRegistrationProps> = ({ 
  onSubmit, 
  loading 
}) => {
  const [formData, setFormData] = useState<UserRegistrationData>({
    curp: '',
    nombreCompleto: '',
    cct: '',
    email: '',
    telefono: ''
  });

  const [errors, setErrors] = useState<Errors>({});

  const validateForm = (): boolean => {
    const newErrors: Errors = {};
    
    if (!formData.curp || formData.curp.length !== 18) {
      newErrors.curp = 'La CURP debe tener 18 caracteres';
    }
    
    if (!formData.nombreCompleto || formData.nombreCompleto.length < 3) {
      newErrors.nombreCompleto = 'Nombre completo requerido (mínimo 3 caracteres)';
    }
    
    if (!formData.cct || formData.cct.length < 5) {
      newErrors.cct = 'CCT requerido (mínimo 5 caracteres)';
    }
    
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Email inválido';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    let formattedValue = value;
    
    if (name === 'curp' || name === 'cct') {
      formattedValue = value.toUpperCase();
    }
    
    setFormData(prev => ({ ...prev, [name]: formattedValue }));
    // Limpiar error del campo
    if (errors[name as keyof Errors]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmit(formData);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-10">
        <div className="inline-block p-4 bg-blue-100 rounded-full mb-4">
          <span className="text-5xl">📝</span>
        </div>
        <h2 className="text-3xl font-bold text-gray-800 mb-2">
          Cuestionario de Inteligencia Emocional
        </h2>
        <p className="text-gray-600">
          Completa tus datos para comenzar con el cuestionario
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-xl p-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-2">
            <Input
              label="CURP"
              name="curp"
              value={formData.curp}
              onChange={handleChange}
              placeholder="Ej: GODEJ850101HDFRRL09"
              required
              maxLength={18}
              error={errors.curp}
              icon="🪪"
              helper="18 caracteres entre mayúsculas y números"
            />
          </div>
          
          <div className="md:col-span-2">
            <Input
              label="Nombre Completo"
              name="nombreCompleto"
              value={formData.nombreCompleto}
              onChange={handleChange}
              placeholder="Ej: Juan Pérez García"
              required
              error={errors.nombreCompleto}
              icon="👤"
            />
          </div>
          
          <div className="md:col-span-2">
            <Input
              label="CCT (Clave Centro de Trabajo)"
              name="cct"
              value={formData.cct}
              onChange={handleChange}
              placeholder="Ej: 15PSU0020Z"
              required
              error={errors.cct}
              icon="🏫"
              helper="Clave de tu escuela"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-gray-200">
          <Button
            type="submit"
            variant="gradient"
            size="lg"
            className="w-full"
            disabled={loading}
            icon="🚀"
          >
            {loading ? 'Cargando...' : 'Comenzar Cuestionario'}
          </Button>
        </div>

        <p className="text-xs text-gray-400 text-center">
          Tus datos serán tratados con confidencialidad
        </p>
      </form>
    </div>
  );
};

export default UserRegistration;