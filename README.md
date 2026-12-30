# Weather Instruments Card

[![Release](https://img.shields.io/github/v/release/airox2001/weather-instruments-card)](https://github.com/airox2001/weather-instruments-card/releases)
[![License: MIT](https://img.shields.io/github/license/airox2001/weather-instruments-card)](LICENSE)

An animated Home Assistant card for your **personal weather station**, drawn as real instruments:
a spinning **anemometer** and **wind vane**, a **rain gauge** that fills up, a **barometer**, the **sun and UV**,
temperature, humidity and an optional **weather alerts** banner. It comes in **four styles**:
futuristic, industrial, sport and retro, and has a **demo mode** with made-up values.

![Weather Instruments Card in its four styles, with English labels](images/styles.png)

*Italiano più sotto ⬇️*

## What it shows

- A **wind dial** with three-cup anemometer and wind vane:
  - the cups spin faster as the wind rises (with a motion blur in strong wind)
  - the vane turns to the wind direction and wobbles more when the wind is gusty
  - next to it: speed, gusts, **Beaufort force** with its name (*Force 6 · Strong breeze*) and the direction (*WSW · 248°*)
- **Temperature** in large digits and **humidity** with a bar
- A **rain gauge** that fills with today's rain; while it rains, drops fall into it, the water ripples and **rain falls across the whole card**, slanted by the wind
- A **barometer** with coloured bands and a needle, plus a word for the weather it suggests (*Stormy*, *Rain*, *Change*, *Fair*, *Very dry*)
- A **sun and UV** tile: the sun grows with the solar radiation, a cloud appears when the sky is overcast, a rain cloud when it rains, and the **moon and stars at night**; the UV index with its level (*Low* to *Extreme*) on the coloured UV scale, and the solar radiation in W/m²
- A chip in the header with the **rain intensity** while it rains (*Light rain* to *Violent rain*), or the **wind** when it reaches force 6 or more
- An optional **alerts banner**: the highest level among your alert entities (*No alerts*, *Yellow*, *Orange*, *Red alert*), one chip per entity, and the risks involved. With an orange or red alert the card glows in the alert colour
- Tap the title, the wind dial, a tile or an alert chip to open the usual Home Assistant details of that sensor

Only the parts you configure are drawn: without wind sensors there is no dial, without a pressure sensor no barometer, and so on.

## The four styles

| `style` | Look |
|---|---|
| `futuristic` | Neon cyan and violet on a dark blue grid, a radar sweep on the wind dial, a slow scanning light |
| `industrial` | Riveted steel, brass bezels, cream dials and amber display readouts; yellow and black hazard stripes along the bottom while it rains or with an orange or red alert |
| `sport` | Carbon fibre and racing stripes; a ring of segments around the wind dial lights up with the wind speed, white, then orange, then red |
| `retro` | Cream enamel and chrome, a compass rose, a smiling sun, rounded pills |

The labels are in Italian by default; `lang: en` switches them to English. Here are the four styles with the default Italian labels:

![The four styles with the default Italian labels](images/styles-it.png)

## Installation

`weather-instruments-card.js` is a single file of about 140 KB (fonts included), with no other files or libraries,
so it installs like any other card: from the Marketplace or HACS, or by hand as a `/local/` resource.

The card is not in the default Marketplace / HACS catalog yet, so add it from its link:

**Home Assistant Marketplace (2026.11 and newer):** Settings → Marketplace → **Add from link**, paste `https://github.com/airox2001/weather-instruments-card` (type: Dashboard), then install *Weather Instruments Card*.

**HACS (2026.10 and older):** HACS → ⋮ → **Custom repositories** → `https://github.com/airox2001/weather-instruments-card`, category **Dashboard**, then install *Weather Instruments Card*.

**Manual:** copy `weather-instruments-card.js` to `/config/www/` and add the resource `/local/weather-instruments-card.js` (JavaScript module) in Settings → Dashboards → Resources.

## Configuration

The card reads plain sensors from your weather station (for example Ecowitt, Ambient Weather, WeatherFlow Tempest,
Netatmo or an ESPHome build); it does not need a `weather.` entity. Set it up in YAML. In a dashboard: Add card → Manual, then paste:

```yaml
type: custom:weather-instruments-card
style: futuristic        # futuristic, industrial, sport, retro
lang: en                 # it (default) or en
temperature: sensor.weather_station_temperature
wind_speed: sensor.weather_station_wind_speed
wind_direction: sensor.weather_station_wind_direction
```

Every sensor is optional, but the card needs at least one of them, an `alerts` list, or `demo: true`.
If you pick the card from the card list instead, it looks for your outdoor weather sensors by their type and fills them in;
if it finds fewer than two, it starts in demo mode.

### Sensors

| Option | Default | Meaning |
|---|---|---|
| `temperature` | none | Outdoor temperature. Shown in the sensor's own unit (°C or °F) |
| `humidity` | none | Relative humidity (%), with a bar |
| `wind_speed` | none | Wind speed. Spins the anemometer and gives the Beaufort force. Understands km/h, m/s, mph, kn and ft/s |
| `wind_gust` | none | Wind gust, shown under the speed. The bigger the gap between gust and speed, the more the vane wobbles |
| `wind_direction` | none | Wind direction in degrees (0 = north, 90 = east) or as compass letters (`N`, `NNE`, … `NNW`, also the Italian `SSO`, `ONO`, …). Turns the vane |
| `rain_rate` | none | Rain intensity (mm/h or in/h). Makes it rain on the card, sets the header chip and the rain cloud |
| `rain_today` | none | Rain so far today (mm or in). Fills the rain gauge |
| `pressure` | none | Air pressure. Understands hPa, mbar, kPa, Pa, inHg, mmHg and psi; the number is shown in the sensor's unit |
| `uv` | none | UV index, with its level and the UV scale. Without `solar_radiation` it also sets the size of the sun |
| `solar_radiation` | none | Solar radiation (W/m²). Sets the size and brightness of the sun and, by day, the clouds |
| `alerts` | none | List of alert entities, see [Weather alerts](#weather-alerts) |

The wind dial appears with `wind_speed` or `wind_direction` (the vane needs `wind_direction`, the cups need `wind_speed`).
The rain tile appears with `rain_today` or `rain_rate`; with `rain_rate` only, it shows the intensity and the gauge stays empty (drops still fall into it while it rains).
The sun tile appears with `uv` or `solar_radiation`.

### Card options

| Option | Default | Meaning |
|---|---|---|
| `name` | *Weather station* (`en`) / *Stazione meteo* (`it`) | Title of the card |
| `style` | `futuristic` | `futuristic`, `industrial`, `sport` or `retro` |
| `lang` | `it` | Language of the labels: `it` or `en`. With `it` decimals are written with a comma (14,2) |
| `pressure_min` | `960` | Lowest value of the barometer dial, in hPa |
| `pressure_max` | `1060` | Highest value of the barometer dial, in hPa. It must be at least 10 hPa above `pressure_min`, otherwise the dial goes back to 960–1060 |
| `rain_max` | automatic | Full scale of the rain gauge, in the unit of `rain_today`. Automatic: the first of 10, 25, 50, 100, 200, 500, 1000 mm (or 0.5, 1, 2, 5, 10, 20, 50 in) above today's rain |
| `wind_max` | 60 km/h | `sport` style only: the wind speed that lights the whole ring of segments, in the unit of `wind_speed` |
| `demo` | `false` | `true` ignores the sensors and plays a 24-second loop with made-up values: sun, then wind and clouds, a thunderstorm with a yellow and then an orange alert, and back to sun. Handy for screenshots and videos |

### Full example

```yaml
type: custom:weather-instruments-card
name: Weather station
style: industrial
lang: en
temperature: sensor.weather_station_temperature
humidity: sensor.weather_station_humidity
wind_speed: sensor.weather_station_wind_speed
wind_gust: sensor.weather_station_wind_gust
wind_direction: sensor.weather_station_wind_direction
rain_rate: sensor.weather_station_rain_rate
rain_today: sensor.weather_station_rain_today
pressure: sensor.weather_station_pressure
uv: sensor.weather_station_uv_index
solar_radiation: sensor.weather_station_solar_radiation
pressure_min: 960
pressure_max: 1060
rain_max: 25
alerts:
  - sensor.civil_protection_today_alert
  - sensor.civil_protection_today_thunderstorm
  - entity: sensor.civil_protection_tomorrow_precipitation
    name: Rain tomorrow
```

### Demo

```yaml
type: custom:weather-instruments-card
style: retro
lang: en
demo: true
```

## Weather alerts

The `alerts` block is optional and works with **any entity that says a level**: in Italy the alerts of the
Civil Protection (Dipartimento della Protezione Civile, DPC), elsewhere Meteoalarm, your national weather service,
or a template sensor of your own. Each item of the list is an entity id, or an `entity` with a `name`.

The banner title shows the **highest level** among all the entities, and each entity gets a chip with a coloured dot
and its state. If none of them gives a level (for example they are all unavailable), the banner says *Alerts unavailable*.

| The entity's state | Level |
|---|---|
| `green`, `yellow`, `orange`, `red` (also `verde`, `giallo`, `arancione`, `rosso`), or any text that contains one of these words | as written |
| `absent`, `ordinary`, `moderate`, `high` followed by the risk, such as `moderate_hydraulic` or `high_hydrogeological` (DPC criticality); `absent`, `ordinary` and `high` also work alone | green, yellow, orange, red |
| `none` or `light`, `moderate`, `heavy`, `very_heavy` (DPC rain levels; a plain `moderate` is read this way) | green, yellow, orange, red |
| A number: `1`, `2`, `3`, `4` | green, yellow, orange, red. If the entity has an `options` list, by its position in that list |
| `on` / `off` (a `binary_sensor`, such as Meteoalarm's) | yellow / green |
| `unavailable`, `unknown` or anything else | grey, shown as it is |

- **Chip names:** the `name` you give; otherwise, when the entity id contains `today` or `tomorrow` next to a kind of alert
  (`alert`, `thunderstorm`, `hydraulic`, `hydrogeological`, `precipitation`, `criticality`, `vigilance`, also in Italian:
  `oggi`, `domani`, `temporali`, `idraulico`, `idrogeologico`), the card writes it for you (*Storms today*, *Rain tomorrow*);
  otherwise the entity's friendly name (a leading *DPC ·* is dropped).
- **Risks:** if an alert entity has a `risks` attribute with a list (as the DPC alert sensor has), the risks are listed
  next to the banner title while the level is yellow or higher.

A template sensor turns anything into an alert level. For example, a wind warning from your own gust sensor
(in configuration.yaml):

```yaml
template:
  - sensor:
      - name: Wind warning
        state: >
          {% set g = states('sensor.weather_station_wind_gust') | float(0) %}
          {{ 'red' if g >= 90 else 'orange' if g >= 70 else 'yellow' if g >= 50 else 'green' }}
```

Then add `sensor.wind_warning` to `alerts`. A card with only `alerts` and no weather sensors shows just the title and the banner.

## Good to know

- **Units:** wind speed, rain and pressure are converted where the card needs it (Beaufort force, rain intensity,
  barometer needle), but the numbers are always shown in your sensor's own unit. The barometer dial itself is marked in hPa,
  so `pressure_min` and `pressure_max` are in hPa too.
- **Rain intensity:** below 2.5 mm/h light, below 10 moderate, below 50 heavy, from 50 violent.
- **Day and night:** the moon, the stars and the clouds use `sun.sun`, which Home Assistant has by default.
  By day the card compares your solar radiation with what a clear sky would give at that sun height: well below it means clouds.
- A sensor that is unavailable shows **—**; the rest of the card keeps working.
- A configured entity that does not exist in Home Assistant (a typo, a renamed entity) shows **—** and a line at the bottom, **Entity not found: <id>** (*Entità non trovata*), which goes away by itself when the entity appears.
- In the sections view the card takes the full width of the section. On narrow screens the text gets smaller,
  and below about 290 px the wind dial moves above the readings.
- There is no visual editor: options are set in YAML.
- Works with [card-mod](https://github.com/thomasloven/lovelace-card-mod): your styles are kept when the card redraws.
- Every part can also be reached with the keyboard (Tab, then Enter or Space opens the details).
- If your system asks for reduced motion, the animations stop.
- The fonts (Orbitron, Rajdhani and Righteous) are embedded in the file: no request to Google Fonts or any other server (see *Fonts*).

---

## Italiano

Scheda animata per Home Assistant per la tua **stazione meteo personale**, disegnata come strumenti veri:
**anemometro** a coppette e **banderuola**, **pluviometro** che si riempie, **barometro**, **sole e UV**,
temperatura, umidità e, se vuoi, un riquadro con le **allerte meteo**. Quattro stili: futuristico, industriale, sport e retrò.

**Cosa mostra**

- L'anemometro gira più veloce col vento, la banderuola segue la direzione e oscilla con le raffiche; accanto velocità, raffica, **forza Beaufort** e direzione
- **Temperatura** e **umidità**
- Il **pluviometro** si riempie con la pioggia di oggi; quando piove ci cadono le gocce e **piove su tutta la scheda**, inclinato dal vento
- Il **barometro** con la lancetta e la parola del tempo (*Tempesta*, *Pioggia*, *Variabile*, *Bel tempo*, *Molto secco*)
- **Sole e UV**: il sole cresce con la radiazione solare, nuvole quando è coperto, nuvola con la pioggia quando piove, **luna e stelle di notte**; indice UV con il livello e la radiazione in W/m²
- Le **allerte**: il livello più alto (verde, giallo, arancione, rosso) e un'etichetta per ogni sensore. Con allerta arancione o rossa la scheda si illumina del colore dell'allerta
- Toccando una parte si aprono i dettagli del sensore in Home Assistant

**Installazione:** la scheda non è ancora nel catalogo, quindi si aggiunge dal suo link: Impostazioni → Marketplace → **Add from link** (aggiungi da link) con `https://github.com/airox2001/weather-instruments-card` (tipo: Dashboard), poi installa *Weather Instruments Card*.
Con HACS (Home Assistant 2026.10 e precedenti): HACS → ⋮ → Repository personalizzati, stesso link, categoria **Dashboard**.
È un solo file di circa 140 KB (caratteri compresi): si installa come tutte le altre schede, anche a mano come risorsa `/local/weather-instruments-card.js`.

**Configurazione:** nella dashboard Aggiungi scheda → Manuale, poi incolla:

```yaml
type: custom:weather-instruments-card
style: futuristic        # futuristic, industrial, sport, retro
temperature: sensor.weather_station_temperature
humidity: sensor.weather_station_humidity
wind_speed: sensor.weather_station_wind_speed
wind_direction: sensor.weather_station_wind_direction
rain_today: sensor.weather_station_rain_today
pressure: sensor.weather_station_pressure
alerts:
  - sensor.civil_protection_today_alert
  - sensor.civil_protection_tomorrow_thunderstorm
```

Le **allerte** funzionano con qualsiasi entità che indichi un livello: le allerte della **Protezione Civile (DPC)**,
Meteoalarm, oppure un sensore template che restituisca `green`, `yellow`, `orange` o `red` (tabella più sopra).
Le scritte sono in italiano; con `lang: en` diventano in inglese. Con `demo: true` la scheda mostra un temporale
finto di 24 secondi, utile per foto e video. Tutte le opzioni sono nelle tabelle più sopra.

## Fonts

The card works fully offline: it makes no request to Google Fonts or any other server.
The Orbitron, Rajdhani and Righteous fonts (latin subset) are embedded in `weather-instruments-card.js`. They are licensed under the SIL Open Font License 1.1, see [OFL.txt](OFL.txt).

## License

MIT for the code ([LICENSE](LICENSE)), SIL Open Font License 1.1 for the fonts ([OFL.txt](OFL.txt)).
