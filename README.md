# ParkAI: Smarter Parking, Less Searching

ParkAI is a mobile web app (PWA) for finding a parking space near Kozminski University in Warsaw. Team: Alicja Sztembis, Vlada Sidorenko, Kateryna Slokvenko (Gen AI for Managers).

- **Start from any address.** Search any address or use GPS. Drive times to every car park come with live traffic from TomTom, or from OSRM when there is no key.
- **Exact free spots.** Drivers report "I'm leaving a spot", "plenty / few / full" or "entrance blocked". The reports are live and expire on their own.
- **Verified facts.** Prices, rules, capacity and hours come from Kozminski University, APCOA and OpenStreetMap, each with a link to its source and the date it was checked.
- **Alerts.** Live accidents, jams and road closures from TomTom, plus road works mapped on OpenStreetMap.
- **Custom stay length.** The price is calculated for your arrival time and the exact stay you enter.
- **Navigation.** Turn-by-turn directions that warn you when your spot is taken or the car park fills up.
- **Languages and install.** English and Polish, and it can be installed on a phone's home screen.

**TomTom key:** put it in `config.js`, or paste it in the app under Settings. Restrict the key to this site's domain in the TomTom dashboard.

**Practice channel:** add `?ch=demo` to the URL to rehearse reports without affecting real users.
