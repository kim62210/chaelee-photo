import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { AppShell } from './pages/AppShell';
import { EditorHomePage } from './pages/EditorHomePage';
import { LoginPage } from './pages/LoginPage';
import { PasswordResetConfirmPage } from './pages/PasswordResetConfirmPage';
import { PasswordResetRequestPage } from './pages/PasswordResetRequestPage';
import { SignupPage } from './pages/SignupPage';
import { UserGuidePage } from './pages/UserGuidePage';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { authStore } from './stores/authStore';

export function App() {
  useEffect(() => {
    authStore.hydrate();
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/app/editor" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/guide" element={<UserGuidePage />} />
        <Route path="/password/reset" element={<PasswordResetRequestPage />} />
        <Route
          path="/password/confirm"
          element={<PasswordResetConfirmPage />}
        />
        <Route element={<ProtectedRoute />}>
          <Route path="/app" element={<AppShell />}>
            <Route path="editor" element={<EditorHomePage />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
