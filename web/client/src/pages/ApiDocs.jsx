export default function ApiDocs() {
  return (
    <div className="api-docs">
      <h1>API Documentation</h1>
      <ul>
        <li><code>GET /api/player/:username</code> - Get player data</li>
        <li><code>GET /api/search?q=query</code> - Search players</li>
        <li><code>GET /api/players</code> - Get all players</li>
      </ul>
    </div>
  );
}
