# Specification

## Summary
**Goal:** Make the Live Monitoring page load and update reliably with clear error handling, and update the global footer branding text.

**Planned changes:**
- Improve /monitoring map initialization and update flow so the Leaflet map and weather markers render consistently and don’t get stuck blank or in a loading state.
- Add/confirm user-visible error states and recovery actions for Leaflet load failures, weather provider failures, and geocoding failures (including partial-success handling).
- Ensure initial monitored cities populate and render markers when data is available, and that partial failures don’t block successful locations.
- Make Refresh reliably re-fetch weather for monitored locations and update the “Last updated” timestamp when any refresh succeeds.
- Update the global footer by removing “Built with ❤️ using caffeine.ai” (and any caffeine.ai link) and replacing it with: “Developed by Binary Biryani, Arya College of Engineering and IT”, without removing unrelated footer elements.

**User-visible outcome:** The Live Monitoring page consistently shows the map and available city markers, provides clear errors with ways to recover when something fails, and the footer displays the updated “Developed by Binary Biryani, Arya College of Engineering and IT” branding.
