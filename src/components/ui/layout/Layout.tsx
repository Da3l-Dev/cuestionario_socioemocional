import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
  showProgress?: boolean;
  progress?: number;
}

const Layout: React.FC<LayoutProps> = ({ 
  children, 
  showProgress = false, 
  progress = 0 
}) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Fondo decorativo */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-200/30 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-200/30 rounded-full blur-3xl"></div>
      </div>

      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm shadow-sm border-b border-gray-200/50 sticky top-0 z-20">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-blue-600/30">
                IE
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-800">Cuestionario IE</h1>
                <p className="text-xs text-gray-500">Inteligencia Emocional</p>
              </div>
            </div>
            {showProgress && (
              <div className="text-sm font-medium text-blue-600 bg-blue-50 px-4 py-2 rounded-full">
                {progress}%
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Contenido principal */}
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {children}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white/80 backdrop-blur-sm border-t border-gray-200/50 mt-12">
        <div className="container mx-auto px-4 py-4">
          <p className="text-center text-sm text-gray-500">
            © {new Date().getFullYear()} Cuestionario de Inteligencia Emocional
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Layout;