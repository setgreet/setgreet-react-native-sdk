jest.mock('react-native/Libraries/EventEmitter/NativeEventEmitter', () => ({
  __esModule: true,
  default: class MockNativeEventEmitter {
    addListener() {
      return { remove: () => {} };
    }
  },
}));

jest.mock('../NativeRNSetgreet', () => ({
  __esModule: true,
  default: {
    initialize: jest.fn(),
    setIntegrationIdentifier: jest.fn(),
    addListener: jest.fn(),
    removeListeners: jest.fn(),
  },
}));

import RNSetgreet from '../NativeRNSetgreet';
import { setIntegrationIdentifier } from '../index';

const native = RNSetgreet as unknown as {
  setIntegrationIdentifier: jest.Mock;
};

describe('setIntegrationIdentifier', () => {
  beforeEach(() => {
    native.setIntegrationIdentifier.mockReset();
  });

  it('passes the tool and the id to the native module', () => {
    setIntegrationIdentifier('posthogDistinctId', 'ph-1');
    setIntegrationIdentifier('firebaseAppInstanceId', 'abc');

    expect(native.setIntegrationIdentifier.mock.calls).toEqual([
      ['posthogDistinctId', 'ph-1'],
      ['firebaseAppInstanceId', 'abc'],
    ]);
  });

  it('passes null to clear the id, for undefined too', () => {
    setIntegrationIdentifier('posthogDistinctId', null);
    setIntegrationIdentifier('posthogDistinctId', undefined as unknown as null);

    expect(native.setIntegrationIdentifier.mock.calls).toEqual([
      ['posthogDistinctId', null],
      ['posthogDistinctId', null],
    ]);
  });

  it('does nothing when the native build predates it (OTA update on an older binary)', () => {
    const mutable = native as { setIntegrationIdentifier?: jest.Mock };
    const original = mutable.setIntegrationIdentifier;
    delete mutable.setIntegrationIdentifier;
    try {
      expect(() =>
        setIntegrationIdentifier('posthogDistinctId', 'ph-1')
      ).not.toThrow();
    } finally {
      mutable.setIntegrationIdentifier = original;
    }
  });
});
