import * as d3 from "d3";
import india from "@svg-maps/india";

function normalizeName(name) {
  return name.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]/g, "");
}

export function initIndiaMap(states, onSelect) {
  const root = d3.select("#india-map");
  const width = 612;
  const height = 696;
  const svg = root.append("svg")
    .attr("viewBox", india.viewBox)
    .attr("role", "img")
    .attr("aria-label", "Select an Indian state or union territory to explore its culture.");
  const frame = svg.append("g");
  const regions = frame.append("g").attr("class", "state-regions");
  const routeLayer = frame.append("g").attr("aria-hidden", "true");
  const markerLayer = frame.append("g").attr("aria-hidden", "true");
  const lookup = new Map(states.map((state) => [normalizeName(state.name), state]));
  const combinedTerritory = states.find((state) => state.id === "dadra-daman-diu");
  if (combinedTerritory) {
    lookup.set(normalizeName("Dadra and Nagar Haveli"), combinedTerritory);
    lookup.set(normalizeName("Daman and Diu"), combinedTerritory);
  }
  let selectedName = "";
  let priorLocations = [];
  let originMarker;

  const zoom = d3.zoom()
    .scaleExtent([1, 3.3])
    .on("zoom", (event) => frame.attr("transform", event.transform));
  svg.call(zoom).on("dblclick.zoom", null);

  regions.selectAll("path")
    .data(india.locations)
    .join("path")
    .attr("class", "state")
    .attr("d", (place) => place.path)
    .attr("tabindex", 0)
    .attr("role", "button")
    .attr("aria-label", (place) => place.name)
    .append("title")
    .text((place) => place.name);

  regions.selectAll("path")
    .on("mouseenter", function (_event, place) {
      const state = lookup.get(normalizeName(place.name));
      d3.select(this).attr("aria-label", `${place.name}${state ? ` — ${state.region}` : ""}`);
    })
    .on("click", (_event, place) => {
      const state = lookup.get(normalizeName(place.name));
      if (state) chooseState(state, place);
      else onSelect({ name: place.name, id: normalizeName(place.name), region: "A PLACE TO DISCOVER", intro: "This place is part of India's living cultural landscape.", sites: ["Local stories", "Living traditions"], coordinates: [22, 79] });
    })
    .on("keydown", (event, place) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        const state = lookup.get(normalizeName(place.name));
        if (state) chooseState(state, place);
      }
    });

  function centroidFor(place) {
    const path = regions.selectAll("path").filter((item) => item.name === place.name).node();
    if (!path) return [width / 2, height / 2];
    const box = path.getBBox();
    return [box.x + box.width / 2, box.y + box.height / 2];
  }

  function chooseState(state, place) {
    selectedName = place.name;
    regions.selectAll("path").classed("is-selected", (item) => item.name === selectedName);
    const [x, y] = centroidFor(place);
    const scale = 2;
    svg.transition().duration(window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 650)
      .call(zoom.transform, d3.zoomIdentity.translate(width / 2 - x * scale, height / 2 - y * scale).scale(scale));
    markerLayer.selectAll("*").remove();
    markerLayer.append("circle").attr("class", "map-marker-ring").attr("cx", x).attr("cy", y).attr("r", 5);
    markerLayer.append("circle").attr("class", "map-marker").attr("cx", x).attr("cy", y).attr("r", 3);
    if (priorLocations.length) {
      const last = priorLocations[priorLocations.length - 1];
      const route = `M${last[0]},${last[1]} Q${(last[0] + x) / 2},${Math.min(last[1], y) - 36} ${x},${y}`;
      routeLayer.selectAll("*").remove();
      routeLayer.append("path").attr("class", "map-route-glow").attr("d", route);
      routeLayer.append("path").attr("class", "map-route").attr("d", route);
    }
    priorLocations = [...priorLocations, [x, y]].slice(-6);
    onSelect(state);
  }

  function markStartingPoint(coordinates) {
    const [latitude, longitude] = coordinates;
    const x = ((longitude - 68) / 30) * width;
    const y = ((37 - latitude) / 31) * height;
    originMarker?.remove();
    originMarker = markerLayer.append("circle")
      .attr("class", "map-origin-marker")
      .attr("cx", x)
      .attr("cy", y)
      .attr("r", 4)
      .attr("aria-label", "Approximate journey starting point");
  }

  document.getElementById("map-reset").addEventListener("click", () => {
    svg.transition().duration(550).call(zoom.transform, d3.zoomIdentity);
  });

  function selectByName(name) {
    const place = india.locations.find((location) => normalizeName(location.name) === normalizeName(name));
    const state = place && lookup.get(normalizeName(place.name));
    if (place && state) chooseState(state, place);
  }

  return { markStartingPoint, selectByName };
}

export function initTrailMap(container, onSelect) {
  const root = d3.select(container);
  const width = 612;
  const height = 696;
  const svg = root.append("svg")
    .attr("viewBox", india.viewBox)
    .attr("role", "img")
    .attr("aria-label", "A map tracing the selected cultural destinations");
  const frame = svg.append("g");
  frame.selectAll("path")
    .data(india.locations)
    .join("path")
    .attr("class", "trail-state")
    .attr("d", (place) => place.path);
  const routes = frame.append("g").attr("aria-hidden", "true");
  const markers = frame.append("g");
  const project = ([latitude, longitude]) => [
    ((longitude - 68) / 30) * width,
    ((37 - latitude) / 31) * height
  ];

  function render(destinations, currentIndex, visited) {
    const positioned = destinations.map((place, index) => ({ ...place, index, point: project(place.coordinates) }));
    routes.selectAll("*").remove();
    markers.selectAll("*").remove();
    if (positioned.length > 1) {
      const line = d3.line().curve(d3.curveCatmullRom.alpha(0.65))
        .x((place) => place.point[0])
        .y((place) => place.point[1]);
      routes.append("path").datum(positioned).attr("class", "trail-route-line").attr("d", line);
      routes.append("path").datum(positioned).attr("class", "trail-route-core").attr("d", line);
    }

    const stop = markers.selectAll("g")
      .data(positioned)
      .join("g")
      .attr("transform", (place) => `translate(${place.point[0]},${place.point[1]})`)
      .attr("tabindex", 0)
      .attr("role", "button")
      .attr("aria-label", (place, index) => `Visit ${place.name}${index === currentIndex ? ", current destination" : ""}`);
    stop.append("circle")
      .attr("class", (_place, index) => `trail-stop${visited.has(positioned[index].id) ? " is-visited" : ""}${index === currentIndex ? " is-current" : ""}`)
      .attr("r", (_place, index) => index === currentIndex ? 6 : 4);
    stop.filter((_place, index) => index === currentIndex || index === 0)
      .append("text")
      .attr("class", "trail-stop-label")
      .attr("x", 9)
      .attr("y", -7)
      .text((place) => place.name);
    stop.on("click", (_event, place) => onSelect(place.index))
      .on("keydown", (event, place) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect(place.index);
        }
      });
  }

  return { render };
}
