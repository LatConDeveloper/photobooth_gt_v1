# AGENTS.md

## Setup commands
- Install deps: `pnpm install`
- Start dev server: `pnpm start`
- Run tests: `pnpm test`
- Run e2e tests: `pnpm test:e2e:ios` or `pnpm test:e2e:android`
- Test with UI: `pnpm test:ui`
- Build for e2e: `pnpm build:e2e:ios` or `pnpm build:e2e:android`

## Project structure
```
src/
├── components/          # UI components with __tests__
├── hooks/              # Custom hooks (api/, utils/)
├── services/           # API clients and mocks/
├── screens/            # Screen components
├── types/              # TypeScript types
└── utils/              # Utility functions
```

## Code style
- TypeScript strict mode
- Hooks-first architecture - always prefer custom hooks over component logic
- Single quotes, no semicolons (Prettier default)
- Use functional patterns, avoid classes
- Prefix custom hooks with `use` (useUsers, useDebounce)
- Group related hooks in same file (useUsers, useCreateUser, useDeleteUser)

## Testing approach
- **Unit tests**: Individual hooks and utilities with Vitest
- **Integration tests**: Hook combinations and API interactions with MSW
- **E2E tests**: Critical user flows with Detox
- Test files live in `__tests__` folders next to source
- Mock all network requests with MSW handlers in `src/services/mocks/`

## Data layer patterns
- Use @tanstack/react-query for all API state
- Create custom hooks for each API resource (useUsers, useUser, useCreateUser)
- Query keys follow pattern: `['resource', ...params]`
- Always handle loading, error, and success states
- Use optimistic updates for mutations when possible

## Hook conventions
- API hooks return query/mutation objects directly
- Business logic hooks combine multiple APIs and local state
- Utility hooks are pure and reusable (useDebounce, useLocalStorage)
- Component hooks encapsulate all component-specific logic

## MSW setup
- Handlers in `src/services/mocks/handlers.ts`
- Server setup in `src/services/mocks/server.ts` for Node (tests)
- Browser setup in `src/services/mocks/browser.ts` for development
- Reset handlers between tests, don't override default behavior

## File naming
- Components: PascalCase (`UserList.tsx`)
- Hooks: camelCase starting with `use` (`useUsers.ts`)
- Types: PascalCase (`User.ts`, `ApiResponse.ts`)
- Tests: match source file with `.test.ts` suffix
- Mock files: match API endpoint structure

## React Query patterns
```typescript
// Query hook pattern
export const useUsers = () => {
  return useQuery({
    queryKey: ['users'],
    queryFn: () => apiClient.get('/users'),
  })
}

// Mutation hook pattern
export const useCreateUser = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (user: CreateUserData) => apiClient.post('/users', user),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
  })
}
```

## Testing patterns
```typescript
// Hook test with React Query
const createWrapper = () => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
}

// MSW handler override for specific tests
server.use(
  http.get('/api/users', () => HttpResponse.json(mockUsers))
)
```

## Development workflow
1. Create API types in `src/types/`
2. Add MSW handlers in `src/services/mocks/handlers.ts`
3. Create API hooks in `src/hooks/api/`
4. Write hook tests with MSW
5. Create business logic hooks combining APIs
6. Build UI components using hooks
7. Add E2E tests for critical flows

## Key dependencies
- `@tanstack/react-query` - Data fetching and caching
- `vitest` - Unit and integration testing
- `detox` - E2E testing
- `msw` - API mocking
- `@testing-library/react-native` - Component testing utilities

## Common issues
- Always wrap hook tests with QueryClientProvider
- Reset MSW handlers between tests to avoid state leakage
- Use `enabled: !!dependency` for dependent queries
- Handle undefined data states in components
- Invalidate queries after mutations for fresh data

## PR requirements
- All tests pass: `pnpm test`
- E2E tests pass for affected flows
- New hooks have corresponding tests
- MSW handlers updated for new API endpoints
- TypeScript strict mode compliance