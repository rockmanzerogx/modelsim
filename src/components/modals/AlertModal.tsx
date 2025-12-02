import { X } from 'lucide-react';
import { Button } from '../ui/Button';

interface AlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  message: string;
  onConfirm?: () => void; // Si existe, muestra botón cancelar/confirmar
}

export const AlertModal = ({ isOpen, onClose, title, message, onConfirm }: AlertModalProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="bg-white dark:bg-[#1c2327] w-full max-w-sm rounded-lg shadow-xl border border-gray-200 dark:border-[#283339] p-6">
        <div className="flex justify-between items-start mb-4">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">{title}</h3>
            <button onClick={onClose}><X className="text-gray-400 hover:text-gray-600" size={20}/></button>
        </div>
        
        <p className="text-gray-600 dark:text-gray-300 mb-6">
            {message}
        </p>

        <div className="flex justify-end gap-3">
            {onConfirm && (
                <Button variant="secondary" onClick={onClose}>Cancelar</Button>
            )}
            <Button onClick={() => {
                if(onConfirm) onConfirm();
                onClose();
            }}>
                Aceptar
            </Button>
        </div>
      </div>
    </div>
  );
};