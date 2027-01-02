import { afterEach, describe, expect, it, vi } from 'vitest';
import { mock } from 'vitest-mock-extended';

import { AdvancedCameraCardLoading } from '../../src/components/loading';
import type { EffectsManagerInterface } from '../../src/types';
import { appendToBody, stubMatchMedia } from '../test-utils.js';

// @vitest-environment jsdom
describe('AdvancedCameraCardLoading', () => {
  const mountLoading = () => {
    const effectsManager = mock<EffectsManagerInterface>();
    const loading = appendToBody(new AdvancedCameraCardLoading());
    loading.effectsManager = effectsManager;
    return { effectsManager, loading };
  };

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  describe('should render festive loading effects', () => {
    it("should start the fireworks effect on New Year's Day", async () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date('2027-01-01T12:00:00Z'));
      stubMatchMedia().mockReturnValue(<MediaQueryList>{ matches: false });

      const { effectsManager, loading } = mountLoading();
      await loading.updateComplete;

      expect(effectsManager.startEffect).toHaveBeenCalledWith('fireworks', {
        fadeIn: false,
      });
    });

    it('should not start an effect when the user prefers reduced motion', async () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date('2027-01-01T12:00:00Z'));
      stubMatchMedia().mockReturnValue(<MediaQueryList>{ matches: true });

      const { effectsManager, loading } = mountLoading();
      await loading.updateComplete;

      expect(effectsManager.startEffect).not.toHaveBeenCalled();
      expect(effectsManager.stopEffect).not.toHaveBeenCalled();
    });

    it('should not start an effect on a day without a festive effect', async () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date('2027-01-02T12:00:00Z'));
      stubMatchMedia().mockReturnValue(<MediaQueryList>{ matches: false });

      const { effectsManager, loading } = mountLoading();
      await loading.updateComplete;

      expect(effectsManager.startEffect).not.toHaveBeenCalled();
    });

    it('should stop the festive effect once the card is loaded', async () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date('2027-01-01T12:00:00Z'));
      stubMatchMedia().mockReturnValue(<MediaQueryList>{ matches: false });

      const { effectsManager, loading } = mountLoading();
      await loading.updateComplete;
      expect(effectsManager.startEffect).toHaveBeenCalled();

      loading.loaded = true;
      await loading.updateComplete;

      expect(effectsManager.stopEffect).toHaveBeenCalledWith('fireworks');
    });
  });
});
