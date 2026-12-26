process.env.SKY_USER_AGENT;
/** GET /api/visitor: the visitor's city, roughly, from what the network already knows. Nothing is stored or passed on. */
function visitorFrom(headers) {
	const one = (k) => {
		const v = headers[k];
		return typeof v === "string" ? v : void 0;
	};
	let city = "";
	try {
		city = decodeURIComponent(one("x-vercel-ip-city") ?? "").trim();
	} catch {}
	const [lat, lon] = [Number(one("x-vercel-ip-latitude") ?? NaN), Number(one("x-vercel-ip-longitude") ?? NaN)];
	if (!city || city.length > 40 || !Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return null;
	return {
		city,
		lat: Math.round(lat * 10) / 10,
		lon: Math.round(lon * 10) / 10
	};
}
// server/skyFunction.ts
const send = (res, status, body, cache) => {
	res.statusCode = status;
	res.setHeader("Content-Type", "application/json");
	res.setHeader("Cache-Control", cache);
	res.end(JSON.stringify(body));
};
function visitor(req, res) {
	if (req.method !== "GET") return send(res, 405, { message: "Use GET." }, "no-store");
	send(res, 200, visitorFrom(req.headers), "private, no-store");
}
export { visitor as default };
