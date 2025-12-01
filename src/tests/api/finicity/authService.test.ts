```typescript
import { AuthService } from '../../../src/services/finicity/authService';
import { mockPartnerCredentials } from '../../mocks/finicity/authService.mock';

describe('AuthService', () => {
  let authService: AuthService;

  beforeEach(() => {
    authService = new AuthService();
  });

  it('should be defined', () => {
    expect(authService).toBeDefined();
  });

  it('should successfully create an access token', async () => {
    // Mock the fetch function to return a successful response
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ token: 'testToken' }),
    } as any);

    const credentials = mockPartnerCredentials;
    const token = await authService.getAccessToken(credentials);

    expect(global.fetch).toHaveBeenCalledTimes(1);
    expect(token).toBe('testToken');

    // Restore the original fetch function
    (global.fetch as jest.Mock).mockRestore();
  });

  it('should throw an error if creating an access token fails', async () => {
    // Mock the fetch function to return a failed response
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 401,
      json: () => Promise.resolve({ code: 10001, message: 'Invalid credentials' }),
    } as any);

    const credentials = mockPartnerCredentials;

    await expect(authService.getAccessToken(credentials)).rejects.toThrow(
      'Failed to get access token: 401 - Invalid credentials'
    );

    expect(global.fetch).toHaveBeenCalledTimes(1);

    // Restore the original fetch function
    (global.fetch as jest.Mock).mockRestore();
  });

  it('should correctly format the request body for getAccessToken', async () => {
    // Mock the fetch function to return a successful response
    const fetchMock = jest.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ token: 'testToken' }),
    } as any);
    global.fetch = fetchMock;

    const credentials = mockPartnerCredentials;
    await authService.getAccessToken(credentials);

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('/aggregation/v2/partners/authentication'),
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify(credentials),
      })
    );

    (global.fetch as jest.Mock).mockRestore();
  });
});
```