import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

const vite = await createServer({
  server: { middlewareMode: true, hmr: false, ws: false },
  appType: 'custom',
  optimizeDeps: { noDiscovery: true },
  logLevel: 'silent',
});

try {
  const React = (await import('react')).default;
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { MemoryRouter, Route, Routes } = await import('react-router-dom');

  const rolesMod = await vite.ssrLoadModule('/src/config/roles.ts');
  const appConfigMod = await vite.ssrLoadModule('/src/config/app.ts');
  const authProviderMod = await vite.ssrLoadModule('/src/app/providers/AuthProvider.tsx');
  const protectedRouteMod = await vite.ssrLoadModule(
    '/src/features/auth/components/ProtectedRoute.tsx',
  );

  const { ROUTES } = appConfigMod;
  const { AuthContext } = authProviderMod;
  const { ProtectedRoute } = protectedRouteMod;

  test('role default landing routes match EV_OWNER, STATION_OPERATOR, and ADMIN', () => {
    assert.equal(rolesMod.getDefaultRouteForRole('EV_OWNER'), ROUTES.app.dashboard);
    assert.equal(
      rolesMod.getDefaultRouteForRole('STATION_OPERATOR'),
      ROUTES.operator.overview,
    );
    assert.equal(rolesMod.getDefaultRouteForRole('ADMIN'), ROUTES.admin.overview);
    assert.equal(rolesMod.getDefaultRouteForRole(null), ROUTES.login);
  });

  test('isPathAllowedForRole blocks cross-role route access', () => {
    assert.equal(rolesMod.isPathAllowedForRole('/app/dashboard', 'EV_OWNER'), true);
    assert.equal(rolesMod.isPathAllowedForRole('/operator/overview', 'EV_OWNER'), false);
    assert.equal(
      rolesMod.isPathAllowedForRole('/admin/security/attack-lab', 'EV_OWNER'),
      false,
    );

    assert.equal(
      rolesMod.isPathAllowedForRole('/operator/overview', 'STATION_OPERATOR'),
      true,
    );
    assert.equal(
      rolesMod.isPathAllowedForRole('/app/dashboard', 'STATION_OPERATOR'),
      false,
    );
    assert.equal(
      rolesMod.isPathAllowedForRole('/admin/overview', 'STATION_OPERATOR'),
      false,
    );

    assert.equal(
      rolesMod.isPathAllowedForRole('/admin/security/attack-lab', 'ADMIN'),
      true,
    );
    assert.equal(rolesMod.isPathAllowedForRole('/operator/overview', 'ADMIN'), false);
    assert.equal(rolesMod.isPathAllowedForRole('/app/dashboard', 'ADMIN'), false);
  });

  function renderProtectedProbe(role, allowedRoles, initialPath) {
    const authValue = {
      status: role ? 'authenticated' : 'unauthenticated',
      user: role
        ? {
            id: 'user-1',
            email: `${role.toLowerCase()}@evsafeinfra.dev`,
            fullName: 'Test User',
            role,
            accountStatus: 'ACTIVE',
            createdAt: '2026-12-01T00:00:00Z',
            updatedAt: '2026-12-01T00:00:00Z',
          }
        : null,
      isAuthenticated: Boolean(role),
      setAuthenticatedUser: () => {},
      logout: async () => {},
      clearSession: () => {},
    };

    return renderToStaticMarkup(
      React.createElement(
        AuthContext.Provider,
        { value: authValue },
        React.createElement(
          MemoryRouter,
          { initialEntries: [initialPath] },
          React.createElement(
            Routes,
            null,
            React.createElement(Route, {
              path: initialPath,
              element: React.createElement(
                ProtectedRoute,
                { allowedRoles },
                React.createElement('div', null, 'AUTHORIZED_CONTENT'),
              ),
            }),
          ),
        ),
      ),
    );
  }

  test('ProtectedRoute enforces Attack Lab ADMIN restriction and unauthenticated redirect', () => {
    // Unauthenticated, EV_OWNER, and STATION_OPERATOR trigger <Navigate> (empty SSR output, never protected content)
    assert.equal(
      renderProtectedProbe(null, ['ADMIN'], '/admin/security/attack-lab'),
      '',
    );
    assert.equal(
      renderProtectedProbe('EV_OWNER', ['ADMIN'], '/admin/security/attack-lab'),
      '',
    );
    assert.equal(
      renderProtectedProbe('STATION_OPERATOR', ['ADMIN'], '/admin/security/attack-lab'),
      '',
    );
    assert.equal(
      renderProtectedProbe('ADMIN', ['ADMIN'], '/admin/security/attack-lab'),
      '<div>AUTHORIZED_CONTENT</div>',
    );
  });

  test('ProtectedRoute blocks cross-portal access for Owner and Operator', () => {
    assert.equal(
      renderProtectedProbe('EV_OWNER', ['STATION_OPERATOR'], '/operator/overview'),
      '',
    );
    assert.equal(
      renderProtectedProbe('STATION_OPERATOR', ['EV_OWNER'], '/app/dashboard'),
      '',
    );
    assert.equal(
      renderProtectedProbe('STATION_OPERATOR', ['STATION_OPERATOR'], '/operator/overview'),
      '<div>AUTHORIZED_CONTENT</div>',
    );
    assert.equal(
      renderProtectedProbe('EV_OWNER', ['EV_OWNER'], '/app/dashboard'),
      '<div>AUTHORIZED_CONTENT</div>',
    );
  });
} finally {
  await vite.close();
}
