import * as d3 from "d3";
import india from "@svg-maps/india";

export function initHeroScene() {
  d3.selectAll(".intro-mark").each(function () {
    const root = d3.select(this);
    if (!root.select("svg").empty()) return;
    const svg = root.append("svg")
      .attr("viewBox", india.viewBox)
      .attr("role", "img")
      .attr("aria-label", "A glowing outline of India's state boundaries");
    svg.selectAll("path")
      .data(india.locations)
      .join("path")
      .attr("d", (location) => location.path);
  });
}
