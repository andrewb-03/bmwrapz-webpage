const ADDRESS = "280 Martin Ave, Santa Clara, CA 95050";
const QUERY = encodeURIComponent(ADDRESS);

/** Google map of the shop with a pin, tinted to sit on the dark page. */
export function ShopMap() {
  return (
    <div className="bm-map">
      <iframe
        allowFullScreen
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        src={`https://www.google.com/maps?q=${QUERY}&z=15&output=embed`}
        title={`Map showing BM Wrapz at ${ADDRESS}`}
      />
      <div className="bm-map__bar">
        <p>
          <strong>280 Martin Ave</strong>
          <span>Santa Clara, CA 95050</span>
        </p>
        <a
          href={`https://www.google.com/maps/dir/?api=1&destination=${QUERY}`}
          rel="noopener"
          target="_blank"
        >
          Get directions
        </a>
      </div>
    </div>
  );
}
