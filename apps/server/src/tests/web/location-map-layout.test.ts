import {
  describe,
  expect,
  it,
} from 'vitest';

import { computeLocationMapLayout } from '@/web/lib/location-map-layout.ts';

import type { Tests_Web_LocationMapLayout_Result } from '../../types/tests/web/location-map-layout.test.d.ts';

/**
 * Location Map Layout - Compute Location Map Layout.
 *
 * Verifies Web Mercator auto-fit zoom, same-origin proxied tile URLs, and
 * pixel projection for circle, polygon, and distant punch previews.
 *
 * @since 1.0.0
 */
describe('computeLocationMapLayout', () => {
  it('generates same-origin proxied OSM tile specs and fits circle geofence with punch pin', () => {
    const layout: Tests_Web_LocationMapLayout_Result = computeLocationMapLayout({
      accuracyM: 40,
      distanceM: 97,
      geofenceMode: 'circle',
      geofencePolygon: null,
      hasCoordinates: true,
      latitude: 29.95237,
      locationResult: 'outside',
      longitude: -95.60215,
      officeLatitude: 29.9515,
      officeLongitude: -95.60215,
      officeName: 'Cypress Office',
      officeRadiusM: 150,
      punchId: 1,
      recordedAt: '2026-12-28T15:00:00.000Z',
    }, 220, 136);

    expect(layout).not.toBeNull();

    if (layout === null) {
      return;
    }

    expect(layout['tiles'].length).toBeGreaterThan(0);

    for (const tile of layout['tiles']) {
      expect(tile['url'].startsWith('/api/v1/office/map/tiles/')).toBe(true);

      expect(tile['url'].split('/').length).toBe(9);
    }

    expect(layout['office']).not.toBeNull();

    expect(layout['punch']['x']).toBeGreaterThan(0);

    expect(layout['punch']['x']).toBeLessThan(220);

    expect(layout['punch']['y']).toBeGreaterThan(0);

    expect(layout['punch']['y']).toBeLessThan(136);

    return;
  });

  it('projects polygon geofence vertices and fits distant punches cleanly', () => {
    const layout: Tests_Web_LocationMapLayout_Result = computeLocationMapLayout({
      accuracyM: 25,
      distanceM: 4200,
      geofenceMode: 'polygon',
      geofencePolygon: [
        {
          latitude: 29.953,
          longitude: -95.603,
        },
        {
          latitude: 29.953,
          longitude: -95.601,
        },
        {
          latitude: 29.951,
          longitude: -95.602,
        },
      ],
      hasCoordinates: true,
      latitude: 29.99,
      locationResult: 'outside',
      longitude: -95.602,
      officeLatitude: 29.952,
      officeLongitude: -95.602,
      officeName: 'Cypress Office',
      officeRadiusM: 150,
      punchId: 2,
      recordedAt: '2026-12-28T15:00:00.000Z',
    }, 220, 136);

    expect(layout).not.toBeNull();

    if (layout === null) {
      return;
    }

    expect(layout['geofenceMode']).toBe('polygon');

    expect(layout['polygon']).toHaveLength(3);

    expect(layout['office']).toBeNull();

    expect(layout['zoom']).toBeLessThan(14);

    return;
  });

  it('returns null when punch coordinates are absent', () => {
    const layout: Tests_Web_LocationMapLayout_Result = computeLocationMapLayout({
      accuracyM: null,
      distanceM: null,
      geofenceMode: 'circle',
      geofencePolygon: null,
      hasCoordinates: false,
      latitude: null,
      locationResult: 'unavailable',
      longitude: null,
      officeLatitude: 29.9515,
      officeLongitude: -95.60215,
      officeName: 'Cypress Office',
      officeRadiusM: 150,
      punchId: 3,
      recordedAt: '2026-12-28T15:00:00.000Z',
    }, 220, 136);

    expect(layout).toBeNull();

    return;
  });

  return;
});
