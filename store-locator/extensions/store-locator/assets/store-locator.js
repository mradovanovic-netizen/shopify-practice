document.querySelectorAll(".store-locator").forEach(async (root) => {
    const status = root.querySelector(".sl-status");
    const list = root.querySelector(".sl-list");
  
    try {
      const res = await fetch("/apps/store-locator");
      if (!res.ok) throw new Error(res.status);
      const { locations } = await res.json();
  
      const map = L.map(root.querySelector(".sl-map")).setView([44.8, 20.46], 7);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
      }).addTo(map);
  
      const points = [];
      locations.forEach((loc) => {
        const text = [loc.name, loc.address1, loc.city, loc.country, loc.phone]
          .filter(Boolean)
          .join(", ");
  
        const item = document.createElement("li");
        item.textContent = text;
        list.appendChild(item);
  
        if (loc.latitude == null || loc.longitude == null) return;
  
        const popup = document.createElement("div");
        popup.textContent = text;
        const point = [loc.latitude, loc.longitude];
        L.marker(point).addTo(map).bindPopup(popup);
        points.push(point);
      });
  
      if (points.length) map.fitBounds(points, { padding: [30, 30], maxZoom: 14 });
      status.textContent = locations.length ? "" : "No stores yet.";
    } catch (error) {
      console.error(error);
      status.textContent = "Stores could not be loaded. Please refresh the page.";
    }
  });