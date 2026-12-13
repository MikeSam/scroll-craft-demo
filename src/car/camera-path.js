import { clamp, mix, ramp, smoothRamp, smoothstep } from '../lib/math.js';

// Measured by matching the model's silhouette to the top-down photo. From this distance, with this many photo
// pixels per metre, the live car sits exactly under the picture of it.
const PHOTO = { distance: 26.6, pixelsPerMetre: 436.7, height: 2744 };

// Must match --car-offset in weld.css: the photo sits slightly high on phones to leave room for the copy.
const PHONE_CAR_OFFSET = -0.05;

/**
 * Key shots along the final act. `width` and `height` are the metres that must stay in frame, so each shot works at
 * any aspect ratio. Azimuth 180 looks from behind (nose up, as in the photo), 90 at the #16 flank, 0 head-on.
 */
const SHOTS = [
  { at: 0.17, elevation: 90, azimuth: 180, distance: PHOTO.distance, targetHeight: 0, matchesPhoto: true },
  { at: 0.33, elevation: 13, azimuth: 180, distance: 15, targetHeight: 0.5, width: 2.7, height: 3 },
  { at: 0.47, elevation: 6, azimuth: 90, distance: 15, targetHeight: 0.55, width: 6.7, phoneWidth: 5.9, height: 4.2 },
  { at: 0.57, elevation: 6, azimuth: 84, distance: 14.5, targetHeight: 0.55, width: 6.6, phoneWidth: 5.8, height: 4.1 },
  { at: 0.7, elevation: 9, azimuth: 0, distance: 11, targetHeight: 0.5, width: 2.7, height: 2.5 },
  {
    at: 0.84,
    elevation: 9,
    azimuth: -38,
    distance: 12,
    targetHeight: 0.45,
    width: 6.8,
    phoneWidth: 5.2,
    height: 4,
    isClose: true,
  },
];

/**
 * 0 while the car is framed beside the copy, 1 when the visitor looks closely: the car moves to the centre and the
 * copy steps aside. On phones the copy sits below the car, so tilting alone does not get in its way.
 */
export function closeness({ tilt, zoom }, isPhone) {
  return smoothstep(Math.max(ramp(zoom, 1.05, 1.5), isPhone ? 0 : ramp(tilt, 10, 34)));
}

function frameShot(shot, { width, height, carHeight, isPhone }) {
  if (shot.matchesPhoto) {
    const metresInFrame = height / ((PHOTO.pixelsPerMetre * carHeight) / PHOTO.height);
    return { ...shot, metresInFrame, shiftX: 0, shiftY: isPhone ? PHONE_CAR_OFFSET : 0 };
  }
  const requiredWidth = (isPhone && shot.phoneWidth) || shot.width;
  const metresInFrame = Math.max(shot.height, (requiredWidth * height) / width);
  if (isPhone) return { ...shot, metresInFrame, shiftX: 0, shiftY: shot.isClose ? -0.2 : -0.04 };
  return { ...shot, metresInFrame, shiftX: shot.isClose ? 0.12 : 0, shiftY: shot.isClose ? -0.07 : 0 };
}

/** The camera for a point in the act (0..1), including whatever the visitor has done to the car. */
export function cameraAt(progress, viewport, orbit) {
  const nextIndex = SHOTS.findIndex(({ at }) => at > progress);
  const index = nextIndex === -1 ? SHOTS.length - 1 : Math.max(nextIndex, 1);
  const from = frameShot(SHOTS[index - 1], viewport);
  const to = frameShot(SHOTS[index], viewport);
  const amount = smoothRamp(progress, from.at, to.at);
  const blend = (key) => mix(from[key], to[key], amount);

  // Framing is blended on a log scale, so a dolly reads as steady instead of rushing at the wide end.
  const framing = Math.exp(mix(Math.log(from.metresInFrame), Math.log(to.metresInFrame), amount));
  const pullBack = mix(1, viewport.isPhone ? 1.1 : 1.5, smoothRamp(orbit.tilt, 0, 70)); // a tilted car is taller
  const metresInFrame = (framing * pullBack) / orbit.zoom;

  const distance = blend('distance');
  const elevation = orbit.tilt ? clamp(blend('elevation') + orbit.tilt, 3, 88) : blend('elevation');
  const offCentre = 1 - closeness(orbit, viewport.isPhone);

  return {
    elevation,
    azimuth: blend('azimuth') + orbit.spin,
    distance,
    targetHeight: blend('targetHeight'),
    fieldOfView: (2 * Math.atan(metresInFrame / (2 * distance)) * 180) / Math.PI,
    shiftX: blend('shiftX') * offCentre,
    shiftY: blend('shiftY') * offCentre,
    floorOpacity: ramp(elevation, 62, 24),
  };
}
