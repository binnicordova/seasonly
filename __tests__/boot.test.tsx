/** AppProvider boot must always finish (loaded = true), even when storage fails. */
import { render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { AppProvider, useApp } from '../src/ui/providers/AppProvider';

jest.mock('../src/infrastructure/composition', () => ({
  getServices: jest.fn(),
}));
const { getServices } = jest.requireMock('../src/infrastructure/composition') as { getServices: jest.Mock };

function Probe() {
  const { loaded, onboarded, userId } = useApp();
  return <Text testID="probe">{JSON.stringify({ loaded, onboarded, userId })}</Text>;
}

beforeEach(() => jest.spyOn(console, 'warn').mockImplementation(() => undefined));
afterEach(() => jest.restoreAllMocks());

test('loaded flips to true when the services cannot be created', async () => {
  getServices.mockRejectedValueOnce(new Error('storage unavailable'));
  await render(
    <AppProvider>
      <Probe />
    </AppProvider>,
  );
  expect(await screen.findByText('{"loaded":true,"onboarded":false,"userId":null}')).toBeTruthy();
  expect(console.warn).toHaveBeenCalledWith('[boot] could not restore the session; starting fresh', expect.any(Error));
});

test('loaded flips to true when progress storage throws during boot', async () => {
  const fail = () => Promise.reject(new Error('disk full'));
  getServices.mockResolvedValueOnce({
    identity: { load: fail, save: fail },
    ids: { randomUUID: () => 'x' },
    progress: { load: fail, save: fail },
    analytics: { setUserId: jest.fn(), logEvent: jest.fn() },
  });
  await render(
    <AppProvider>
      <Probe />
    </AppProvider>,
  );
  expect(await screen.findByText('{"loaded":true,"onboarded":false,"userId":null}')).toBeTruthy();
});
