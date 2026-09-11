export function AboutEnglishPage() {
  return (
    <main id="about-english-page" className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 id="about-english-title" className="mb-2 text-3xl font-bold tracking-tight text-gray-900">
        Romanian Open Data Platform
      </h1>
      <p id="about-english-subtitle" className="mb-10 text-gray-500">
        Date Deschise România is an independent data platform that transforms public datasets from Romanian government
        institutions into searchable, structured data and APIs. The project combines data ingestion, normalization,
        PostgreSQL/PostGIS storage, API development and web interfaces.
      </p>

      <div className="space-y-6">
        <section className="rounded-2xl border border-gray-100 bg-white p-7 shadow-sm">
          <h2 className="mb-3 text-lg font-bold text-gray-900">Purpose</h2>
          <p className="leading-relaxed text-gray-600">
            Date Deschise România is a public web interface for Romanian open-data services. It helps people search,
            explore, and understand information about CAEN codes, SIRUTA, companies, financial data, postal codes,
            exchange rates, and public holidays in one place.
          </p>
        </section>

        <section className="rounded-2xl border border-gray-100 bg-white p-7 shadow-sm">
          <h2 className="mb-3 text-lg font-bold text-gray-900">Technical implementation</h2>
          <p className="mb-4 leading-relaxed text-gray-600">
            The platform is backed by data pipelines that collect, process, normalize and integrate datasets from
            multiple Romanian government and public-sector sources.
          </p>
          <p className="mb-4 leading-relaxed text-gray-600">
            Sources include company registry data, annual company financial statements, CAEN/NACE classifications,
            SIRUTA administrative units, National Bank exchange rates, postal-code datasets and other official releases.
          </p>
          <p className="mb-4 leading-relaxed text-gray-600">
            The backend uses Python APIs with PostgreSQL/PostGIS for structured and geospatial data. Import and update
            processes are designed to be repeatable as new versions of the source datasets are published.
          </p>
          <p className="leading-relaxed text-gray-600">
            The main engineering challenges include processing large government datasets, reconciling identifiers and
            schemas across independent sources, handling changes between data releases, geocoding and spatial matching,
            and exposing the resulting data through fast search and API endpoints.
          </p>
        </section>

        <section className="rounded-2xl border border-gray-100 bg-white p-7 shadow-sm">
          <h2 className="mb-3 text-lg font-bold text-gray-900">Data pipeline examples</h2>
          <ul className="space-y-3 text-gray-600">
            <li className="flex items-start gap-2">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500" />
              <span>
                <strong className="text-gray-800">Romanian company financial statements</strong> — extraction and
                normalization of official Ministry of Finance datasets, with historical financial data stored in
                PostgreSQL.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
              <span>
                <strong className="text-gray-800">Company and CAEN/NACE data</strong> — integration of official
                business classifications and company information from multiple public datasets.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
              <span>
                <strong className="text-gray-800">Administrative and geospatial data</strong> — SIRUTA administrative
                units, OpenStreetMap data, geocoding and PostGIS spatial processing.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-purple-500" />
              <span>
                <strong className="text-gray-800">Postal codes</strong> — integration of address, locality and
                geospatial sources for postal-code search and mapping.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
              <span>
                <strong className="text-gray-800">Automated updates</strong> — repeatable import processes designed to
                accommodate new releases and changes in upstream government datasets.
              </span>
            </li>
          </ul>
        </section>

        <section className="rounded-2xl border border-gray-100 bg-white p-7 shadow-sm">
          <h2 className="mb-3 text-lg font-bold text-gray-900">Who it is for</h2>
          <p className="leading-relaxed text-gray-600">
            The project is mainly directed at a Romanian audience, because the official data displayed here comes from
            Romanian government and public institutions. As a result, the source data, labels, and many of the terms are
            naturally presented in Romanian.
          </p>
        </section>

        <section className="rounded-2xl border border-gray-100 bg-white p-7 shadow-sm">
          <h2 className="mb-3 text-lg font-bold text-gray-900">Technology</h2>
          <p className="leading-relaxed text-gray-600">
            Python, FastAPI, PostgreSQL, PostGIS, SQLAlchemy, Docker, React, MapLibre GL, OpenStreetMap and automated
            data-processing scripts.
          </p>
        </section>

        <section className="rounded-2xl border border-gray-100 bg-white p-7 shadow-sm">
          <h2 className="mb-3 text-lg font-bold text-gray-900">Why it is useful</h2>
          <p className="leading-relaxed text-gray-600">
            Instead of navigating multiple institutional websites and raw datasets, users can access the same public
            information through a cleaner interface, faster search, and direct links to the most relevant datasets and
            documentation.
          </p>
        </section>
      </div>
    </main>
  )
}