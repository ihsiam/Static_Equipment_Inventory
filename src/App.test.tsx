import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { fetchEquipment } from './features/equipment/services/equipment.service';
import type { Equipment } from './features/equipment/types/equipment.types';

vi.mock('./features/equipment/services/equipment.service', () => ({
  fetchEquipment: vi.fn(),
}));

const validEquipment: Equipment = {
  id: 1,
  name: 'Dell Server 1',
  type: 'Server',
  manufacturer: 'Dell',
  model: 'PowerEdge R750',
  tag: 'TAG-0001',
  status: 'Active',
  created_at: '2026-12-21T11:14:59.652Z',
};

const secondValidEquipment: Equipment = {
  ...validEquipment,
  id: 2,
  name: 'Cisco Switch 2',
  type: 'Switch',
  manufacturer: 'Cisco',
  model: 'Nexus 9000',
  tag: 'TAG-0002',
  status: 'Maintenance',
};

const mockedFetchEquipment = vi.mocked(fetchEquipment);

describe('App skipped-record notice', () => {
  beforeEach(() => {
    mockedFetchEquipment.mockReset();
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('shows skipped-record information and keeps valid equipment visible', async () => {
    mockedFetchEquipment.mockResolvedValue({
      equipment: [validEquipment, secondValidEquipment],
      skippedCount: 2,
    });

    render(<App />);

    expect(
      await screen.findByText('2 records could not be shown because they contain invalid data.'),
    ).toBeTruthy();
    expect(screen.getByRole('button', { name: 'View details for Dell Server 1' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'View details for Cisco Switch 2' })).toBeTruthy();

    fireEvent.change(screen.getByLabelText('Type'), { target: { value: 'Switch' } });

    expect(screen.getByRole('button', { name: 'View details for Cisco Switch 2' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'View details for Dell Server 1' })).toBeNull();
    expect(screen.getByText('Maintenance')).toBeTruthy();
  });

  it('does not show the notice when no records were skipped', async () => {
    mockedFetchEquipment.mockResolvedValue({
      equipment: [validEquipment],
      skippedCount: 0,
    });

    render(<App />);

    expect(
      await screen.findByRole('button', { name: 'View details for Dell Server 1' }),
    ).toBeTruthy();
    expect(screen.queryByText(/records? could not be shown/)).toBeNull();
  });

  it('uses singular wording when one record was skipped', async () => {
    mockedFetchEquipment.mockResolvedValue({
      equipment: [validEquipment],
      skippedCount: 1,
    });

    render(<App />);

    expect(
      await screen.findByText('1 record could not be shown because it contains invalid data.'),
    ).toBeTruthy();
  });

  it('keeps dialog keyboard handling and returns focus to the selected row', async () => {
    mockedFetchEquipment.mockResolvedValue({
      equipment: [validEquipment],
      skippedCount: 0,
    });
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      callback(0);
      return 0;
    });

    render(<App />);

    const equipmentButton = await screen.findByRole('button', {
      name: 'View details for Dell Server 1',
    });
    fireEvent.click(equipmentButton);

    const dialog = screen.getByRole('dialog');
    const closeButton = screen.getByRole('button', { name: 'Close' });
    expect(fireEvent.keyDown(dialog, { key: 'Tab', shiftKey: true })).toBe(false);
    expect(document.activeElement).toBe(closeButton);

    fireEvent.keyDown(window, { key: 'Escape' });

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(equipmentButton);
  });
});
