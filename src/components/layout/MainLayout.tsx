import React from 'react';

interface MainLayoutProps {
  header: React.ReactNode;
  toolbar: React.ReactNode;
  canvas: React.ReactNode;
  properties: React.ReactNode;
}

export const MainLayout = ({ header, toolbar, canvas, properties }: MainLayoutProps) => {
  return (
    <div className="flex h-screen w-full flex-col bg-white dark:bg-[#111618]">
      {/* Área del Header (Fijo) */}
      <div className="flex-none">
        {header}
      </div>

      {/* Grid Principal (Flexible) */}
      <div className="flex-grow flex overflow-hidden">
        <div className="grid grid-cols-12 w-full h-full">
          
          {/* Barra Izquierda (Ancho fijo o proporcional) */}
          <div className="col-span-2 border-r border-gray-200 dark:border-[#283339] bg-white dark:bg-[#111618]">
            {toolbar}
          </div>

          {/* Canvas Central */}
          <div className="col-span-7 flex flex-col relative border-r border-gray-200 dark:border-[#283339]">
            {canvas}
          </div>

          {/* Panel Derecho */}
          <div className="col-span-3 bg-white dark:bg-[#111618]">
            {properties}
          </div>

        </div>
      </div>
    </div>
  );
};