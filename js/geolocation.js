const MANUAL_STARTS = {
  mumbai: { label: "Mumbai", coordinates: [19.076, 72.8777] },
  delhi: { label: "Delhi", coordinates: [28.6139, 77.209] },
  kolkata: { label: "Kolkata", coordinates: [22.5726, 88.3639] },
  jaipur: { label: "Jaipur", coordinates: [26.9124, 75.7873] },
  kochi: { label: "Kochi", coordinates: [9.9312, 76.2673] },
  chennai: { label: "Chennai", coordinates: [13.0827, 80.2707] }
};

export function getCurrentLocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Location services are not available in this browser. Choose a city or skip."));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({
        label: "Your approximate location",
        coordinates: [coords.latitude, coords.longitude]
      }),
      (error) => {
        const message = error.code === error.PERMISSION_DENIED
          ? "Location permission was declined. Choose a city or skip the journey."
          : "We couldn't read your location. Choose a city or skip the journey.";
        reject(new Error(message));
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    );
  });
}

export function manualStartingLocation(key) {
  return MANUAL_STARTS[key] || MANUAL_STARTS.delhi;
}
