import { CircleMarker, MapContainer, Popup, TileLayer } from 'react-leaflet';
import { Link } from 'react-router-dom';
import { DEFAULT_CENTER, TILE_ATTRIBUTION, TILE_URL } from './MapPicker.jsx';
import { formatDate, ISSUE_STATUS } from '../utils/format.js';

export default function IssueMap({ issues, center = DEFAULT_CENTER, zoom = 12, height = 'h-[520px]', linkToDetails }) {
  return (
    <div className={`${height} overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800`}>
      <MapContainer center={center} zoom={zoom} className="h-full w-full" scrollWheelZoom>
        <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} />
        {issues.map((issue) => {
          const color = ISSUE_STATUS[issue.status]?.hex || '#64748b';
          return (
            <CircleMarker
              key={issue.id}
              center={[issue.latitude, issue.longitude]}
              radius={9}
              pathOptions={{ color, fillColor: color, fillOpacity: 0.55, weight: 2 }}
            >
              <Popup>
                <div className="w-52 space-y-1">
                  {issue.photoUrl && (
                    <img src={issue.photoUrl} alt="" className="mb-2 h-24 w-full rounded object-cover" />
                  )}
                  <p className="text-sm font-semibold">{issue.title}</p>
                  <p className="text-xs text-slate-500">
                    {issue.category.name} · {formatDate(issue.createdAt)}
                  </p>
                  <p className="text-xs font-medium" style={{ color }}>
                    {ISSUE_STATUS[issue.status]?.label}
                  </p>
                  {linkToDetails && (
                    <Link to={`/prijave/${issue.id}`} className="text-xs font-medium text-brand-600">
                      Detalji →
                    </Link>
                  )}
                </div>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>
    </div>
  );
}
