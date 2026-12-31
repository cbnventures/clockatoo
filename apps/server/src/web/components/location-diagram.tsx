import { useState } from 'react';

import { labelLocationResult } from '../lib/formatters.js';
import { computeLocationMapLayout } from '../lib/location-map-layout.js';

import type {
  Web_Components_LocationDiagram_Bool,
  Web_Components_LocationDiagram_FailedKeyState,
  Web_Components_LocationDiagram_Layout,
  Web_Components_LocationDiagram_Location,
  Web_Components_LocationDiagram_Number,
  Web_Components_LocationDiagram_Props,
  Web_Components_LocationDiagram_Returns,
  Web_Components_LocationDiagram_String,
} from '@/types/web/components/location-diagram.d.ts';

/**
 * Location Diagram - Map Width Px.
 *
 * Logical viewport width of the punch location preview map in SVG user units
 * used for both tile placement and overlay geometry.
 *
 * @since 1.0.0
 */
const mapWidthPx: Web_Components_LocationDiagram_Number = 220;

/**
 * Location Diagram - Map Height Px.
 *
 * Logical viewport height of the punch location preview map in SVG user units
 * used for both tile placement and overlay geometry.
 *
 * @since 1.0.0
 */
const mapHeightPx: Web_Components_LocationDiagram_Number = 136;

/**
 * Location Diagram - Location Diagram.
 *
 * Renders the punch coordinate, GPS accuracy ring, and active geofence (circle
 * or polygon) over same-origin proxied OpenStreetMap tiles, falling back
 * cleanly to an offline schematic if tiles are disabled or fail to load.
 *
 * @param {Web_Components_LocationDiagram_Props} props - Props.
 *
 * @returns {Web_Components_LocationDiagram_Returns}
 *
 * @since 1.0.0
 */
export function LocationDiagram(props: Web_Components_LocationDiagram_Props): Web_Components_LocationDiagram_Returns {
  const loc: Web_Components_LocationDiagram_Location = props['location'];
  const officeName: Web_Components_LocationDiagram_String = loc['officeName'] ?? 'Office';
  const failedMapKeyState: Web_Components_LocationDiagram_FailedKeyState = useState<string | null>(null);
  const layout: Web_Components_LocationDiagram_Layout = computeLocationMapLayout(loc, mapWidthPx, mapHeightPx);

  if (
    layout === null
    || loc['latitude'] === null
    || loc['longitude'] === null
  ) {
    return (
      <div className="location-summary-box">
        <p className="list-card-meta">
          {labelLocationResult(loc['locationResult'])}
        </p>
      </div>
    );
  }

  const lat: Web_Components_LocationDiagram_Number = loc['latitude'];
  const lon: Web_Components_LocationDiagram_Number = loc['longitude'];
  const accuracyM: Web_Components_LocationDiagram_Number = Math.max(0, loc['accuracyM'] ?? 0);
  const distanceM: Web_Components_LocationDiagram_Number = Math.max(0, loc['distanceM'] ?? 0);
  const mapKey: Web_Components_LocationDiagram_String = `${String(loc['punchId'])}:${lat.toFixed(6)}:${lon.toFixed(6)}:${String(layout['tileZoom'])}`;
  const tilesActive: Web_Components_LocationDiagram_Bool = (
    props['tilesEnabled'] !== false
    && failedMapKeyState[0] !== mapKey
    && layout['tiles'].length > 0
  );
  let dotClass: Web_Components_LocationDiagram_String = 'location-dot-unclear';

  if (loc['locationResult'] === 'inside') {
    dotClass = 'location-dot-inside';
  } else if (loc['locationResult'] === 'outside') {
    dotClass = 'location-dot-outside';
  }

  const distanceText: Web_Components_LocationDiagram_String = `${String(Math.round(distanceM))}\u00A0m from ${officeName}, accuracy ${String(Math.round(accuracyM))}\u00A0m`;
  const coordText: Web_Components_LocationDiagram_String = `${lat.toFixed(5)}, ${lon.toFixed(5)}`;
  const mapUrl: Web_Components_LocationDiagram_String = `https://www.openstreetmap.org/?mlat=${encodeURIComponent(lat.toFixed(6))}&mlon=${encodeURIComponent(lon.toFixed(6))}#map=17/${encodeURIComponent(lat.toFixed(6))}/${encodeURIComponent(lon.toFixed(6))}`;
  const tileWidthPct: Web_Components_LocationDiagram_Number = (layout['displayTileSize'] / mapWidthPx) * 100;
  const tileHeightPct: Web_Components_LocationDiagram_Number = (layout['displayTileSize'] / mapHeightPx) * 100;

  return (
    <div className={(props['compact'] === true) ? 'location-diagram-card location-diagram-compact' : 'location-diagram-card'}>
      <div className={(tilesActive === true) ? 'location-diagram-map' : 'location-diagram-map location-diagram-map-offline'}>
        {
          tilesActive === true
          && (
            <div className="location-map-tiles">
              {layout['tiles'].map((tile) => (
                <img
                  alt=""
                  className="location-map-tile"
                  draggable={false}
                  key={tile['key']}
                  onError={() => {
                    failedMapKeyState[1](mapKey);

                    return;
                  }}
                  src={tile['url']}
                  style={{
                    height: `${String(tileHeightPct)}%`,
                    left: `${String((tile['left'] / mapWidthPx) * 100)}%`,
                    top: `${String((tile['top'] / mapHeightPx) * 100)}%`,
                    width: `${String(tileWidthPct)}%`,
                  }}
                />
              ))}
            </div>
          )
        }

        <svg
          aria-label={`Location diagram: ${distanceText}`}
          className="location-diagram-svg"
          role="img"
          viewBox={`0 0 ${String(mapWidthPx)} ${String(mapHeightPx)}`}
        >
          {
            tilesActive === false
            && (
              <>
                <line
                  className="location-axis"
                  x1={mapWidthPx / 2}
                  x2={mapWidthPx / 2}
                  y1="8"
                  y2={mapHeightPx - 8}
                />
                <line
                  className="location-axis"
                  x1="12"
                  x2={mapWidthPx - 12}
                  y1={mapHeightPx / 2}
                  y2={mapHeightPx / 2}
                />
                <text className="location-compass" x={(mapWidthPx / 2) + 4} y="16">N</text>
              </>
            )
          }

          {
            layout['geofenceMode'] === 'polygon'
            && layout['polygon'].length >= 3
            && (
              <polygon
                className="location-office-ring"
                points={layout['polygon'].map((pt) => `${String(pt['x'])},${String(pt['y'])}`).join(' ')}
              />
            )
          }

          {
            layout['office'] !== null
            && (
              <>
                <circle
                  className="location-office-ring"
                  cx={layout['office']['x']}
                  cy={layout['office']['y']}
                  r={layout['office']['radiusPx']}
                />
                <circle
                  className="location-office-center"
                  cx={layout['office']['x']}
                  cy={layout['office']['y']}
                  r="3.5"
                />
              </>
            )
          }

          <circle
            className="location-accuracy-ring"
            cx={layout['punch']['x']}
            cy={layout['punch']['y']}
            r={layout['accuracyRadiusPx']}
          />
          <circle
            className={dotClass}
            cx={layout['punch']['x']}
            cy={layout['punch']['y']}
            r="5"
          />
        </svg>

        {
          tilesActive === true
          && (
            <span className="location-map-attribution">© OpenStreetMap</span>
          )
        }
      </div>

      <div className="location-diagram-meta">
        <p className="location-diagram-line">{distanceText}</p>
        <p className="list-card-meta field-mono">{coordText}</p>
        <a
          className="map-external-link"
          href={mapUrl}
          rel="noopener noreferrer"
          target="_blank"
        >
          Open in OpenStreetMap
        </a>
      </div>
    </div>
  );
}
