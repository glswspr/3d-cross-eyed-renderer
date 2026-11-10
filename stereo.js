// The arithmetic of free viewing, in one place so the four prototypes cannot disagree about it.
//
// A pair sits on the glass with its two images `pitch` millimetres apart. The viewer's eyes are
// `eye` millimetres apart, `distance` millimetres from the glass. One more length describes a
// point in the picture: `near`, how many millimetres its two images sit closer together than the
// pitch. `near > 0` is in front of the plane, `near < 0` behind it.
//
//   crossed   depth = D E / (S + near + E)
//   parallel  depth = D E / (E − S + near)
//
// Both fall out of where two sight lines meet, and both say the same thing at `near = 0`: the
// plane the pair was built to fuse at.
//
// The walls are what make a free-viewed pair fussy, and they are not symmetric:
//
//   crossed   in front: near < DE/nearMm − S − E      behind: near > −(S + E)
//   parallel  in front: near < DE/nearMm − E + S      behind: near > S − E
//
// A pitch equal to the eyes therefore gives 156 mm of room in front and none at all behind when
// crossed, and no room behind when viewed parallel either. That asymmetry is the point of these
// prototypes, so it lives in one file and every page reads it from here.

export const DEFAULTS = { pxPerMm: 3.64, distanceMm: 600, eyeMm: 65, nearMm: 250 };

export function load() {
	const cal = { ...DEFAULTS };
	try { Object.assign(cal, JSON.parse(localStorage.getItem("stereo.calibration") ?? "{}")); } catch {}
	return cal;
}

export function save(cal) {
	localStorage.setItem("stereo.calibration", JSON.stringify({
		pxPerMm: cal.pxPerMm, distanceMm: cal.distanceMm, eyeMm: cal.eyeMm,
	}));
}

// Where a pair laid out at this pitch merges with nothing displaced. Crossed, the sight lines meet
// in front of the glass; parallel, they meet behind it, and not at all once the pitch reaches the
// interocular distance.
export const crossAt = (cal, pitch, crossed = true) => crossed
	? cal.distanceMm * cal.eyeMm / (pitch + cal.eyeMm)
	: (pitch < cal.eyeMm ? cal.distanceMm * cal.eyeMm / (cal.eyeMm - pitch) : Infinity);

// Where a point carrying `near` millimetres of disparity appears, measured from the eyes.
export function appearAt(cal, pitch, near, crossed) {
	const denominator = crossed
		? pitch + near + cal.eyeMm
		: cal.eyeMm - pitch + near;
	return denominator <= 1e-6 ? Infinity : cal.distanceMm * cal.eyeMm / denominator;
}

// The room left before each wall, in millimetres of disparity. `front` is how much nearer than
// the plane anything can come; `behind` is how much farther.
export function rooms(cal, pitch, crossed) {
	const reach = cal.distanceMm * cal.eyeMm / cal.nearMm;   // S + near + E at the comfort limit
	return crossed
		? { front: Math.max(0, reach - pitch - cal.eyeMm), behind: Math.max(0, pitch + cal.eyeMm) }
		: { front: Math.max(0, reach - cal.eyeMm + pitch), behind: Math.max(0, cal.eyeMm - pitch) };
}