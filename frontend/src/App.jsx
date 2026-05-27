import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Navigation from './components/Navigation';
import Dashboard    from './pages/Dashboard';
import Library      from './pages/Library';
import CreatePrompt from './pages/CreatePrompt';
import EditPrompt   from './pages/EditPrompt';
import PromptDetail from './pages/PromptDetail';
import TestRunner   from './pages/TestRunner';
import Results      from './pages/Results';
import Compare      from './pages/Compare';

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <div className="flex h-screen bg-zinc-950 overflow-hidden">
          <Navigation />
          <main className="flex-1 overflow-y-auto">
            <Routes>
              <Route path="/"                    element={<Dashboard />} />
              <Route path="/library"             element={<Library />} />
              <Route path="/prompts/new"         element={<CreatePrompt />} />
              <Route path="/prompts/:id"         element={<PromptDetail />} />
              <Route path="/prompts/:id/edit"    element={<EditPrompt />} />
              <Route path="/test"                element={<TestRunner />} />
              <Route path="/results"             element={<Results />} />
              <Route path="/compare"             element={<Compare />} />
              <Route path="*"                    element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </AppProvider>
  );
}
