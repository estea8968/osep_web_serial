/*
 * Google Maps (Experimental) extension: English descriptions.
 * Block text, menus and defaults come from plugins/googleMap.js (synced from the extension source).
 */
OSEP.addText('googleMap', 'en', {
  tagline: "Mark places on Google Maps by longitude and latitude, add photos, or measure travel distance between two places.",
  tags: [
    "Map",
    "Data",
    "Location"
  ],
  needs: [
    "Internet"
  ],
  overview: "Mark the places you want to present on Google Maps: a school map, a travel map, or sights in your home town. The map opens in a new window with a searchable place list and can be downloaded as an image.\n\n### Two ways\n- **One by one**: add places with the \"mark location…\" blocks, then run [[showMarker1]]\n- **Many at once**: put the places in a Google Sheet and import them with [[showMarker2]], [[showMarker3]] or [[showMarker4]]\n\n### Finding coordinates\nRight-click a place in Google Maps; the two numbers at the top are its coordinates. **Latitude comes first, longitude second** — the opposite order of the block, so be careful.",
  groups: [
    {
      name: "Mark one by one",
      intro: "Record places with the mark blocks, then show them all with [[showMarker1]]. The list is cleared afterwards."
    },
    {
      name: "Import from data",
      intro: "The data comes from a Google Sheet, one place per row."
    }
  ],
  blocks: {
    recordMarker1: {
      args: {
        label: "Name of the place.",
        lat: "Latitude; Taiwan is about 22–25.",
        lng: "Longitude; Taiwan is about 120–122."
      },
      summary: "Marks a place with the normal red pin."
    },
    recordMarker2: {
      args: {
        label: "Name of the place.",
        lat: "Latitude; Taiwan is about 22–25.",
        lng: "Longitude; Taiwan is about 120–122.",
        color: "A six-digit color code; FFFF00 is yellow."
      },
      summary: "Marks a place, with the pin color given as a color code."
    },
    recordMarker3: {
      args: {
        label: "Name of the place.",
        lat: "Latitude; Taiwan is about 22–25.",
        lng: "Longitude; Taiwan is about 120–122.",
        color: "Red, yellow, green or blue."
      },
      summary: "Marks a place, with the pin color picked from a menu."
    },
    recordMarker4: {
      args: {
        label: "Name of the place.",
        lat: "Latitude; Taiwan is about 22–25.",
        lng: "Longitude; Taiwan is about 120–122.",
        photo: "Address of the picture; opening it should show just the image."
      },
      summary: "Marks a place with a picture instead of a pin.",
      tips: [
        "Set the picture size with [[setFieldNames2]]."
      ]
    },
    showMarker1: {
      summary: "Opens a window showing every place marked so far.",
      tips: [
        "The marks are cleared afterwards; mark them again to show them again."
      ]
    },
    calculateDistance: {
      args: {
        display: "\"open\" draws the route in a new window; \"close\" only calculates.",
        traffic: "Driving, transit or walking."
      },
      summary: "Calculates the travel distance between the first two marked places.",
      detail: "Mark the start, then the destination, then run this block. The result is in [[distance]]. It is the length of the route, not a straight line."
    },
    distance: {
      summary: "The distance from the last calculation.",
      returns: "A number in kilometers."
    },
    setFieldNames: {
      args: {
        name: "Column with the place name.",
        longitude: "Column with the longitude.",
        latitude: "Column with the latitude.",
        note: "Column with the note, shown when a place is clicked."
      },
      summary: "Tells the blocks what your sheet's columns are called.",
      detail: "Not needed if the columns are already called 名稱, 經度, 緯度, 備註 (name, longitude, latitude, note in Chinese). With English column names, run this first."
    },
    setFieldNames2: {
      args: {
        length: "Height in pixels.",
        width: "Width in pixels."
      },
      summary: "Sets the size of picture markers on the map."
    },
    showMarker2: {
      args: {
        data: "Data from a Google Sheet with these columns: name, longitude, latitude, note."
      },
      summary: "Shows the places in the data with normal pins.",
      tips: [
        "Rows with missing or non-numeric coordinates are skipped."
      ]
    },
    showMarker3: {
      args: {
        data: "Data from a Google Sheet with these columns: name, longitude, latitude, color (color code), note."
      },
      summary: "Shows the places with pin colors taken from the data."
    },
    showMarker4: {
      args: {
        data: "Data from a Google Sheet with these columns: name, longitude, latitude, image link, note."
      },
      summary: "Shows the places with picture markers.",
      tips: [
        "Places without a picture link use a normal pin."
      ]
    }
  },
  examples: [
    {
      title: "Taipei sights",
      intro: "Mark three places in different colors.",
      script: [
        {
          t: "when 🏁 clicked",
          cat: "events",
          type: "hat"
        },
        {
          use: "recordMarker3",
          args: {
            label: "Taipei 101",
            lng: "121.5645",
            lat: "25.0340",
            color: {
              v: "red",
              menu: true
            }
          }
        },
        {
          use: "recordMarker3",
          args: {
            label: "National Palace Museum",
            lng: "121.5485",
            lat: "25.1024",
            color: {
              v: "blue",
              menu: true
            }
          }
        },
        {
          use: "recordMarker3",
          args: {
            label: "Taipei Main Station",
            lng: "121.5170",
            lat: "25.0478",
            color: {
              v: "green",
              menu: true
            }
          }
        },
        {
          use: "showMarker1"
        }
      ],
      explain: "Swap in places near your home to make your own map."
    },
    {
      title: "How far is it?",
      intro: "Driving distance from Taipei Main Station to Taipei 101.",
      script: [
        {
          t: "when 🏁 clicked",
          cat: "events",
          type: "hat"
        },
        {
          use: "recordMarker1",
          args: {
            label: "Taipei Main Station",
            lng: "121.5170",
            lat: "25.0478"
          }
        },
        {
          use: "recordMarker1",
          args: {
            label: "Taipei 101",
            lng: "121.5645",
            lat: "25.0340"
          }
        },
        {
          use: "calculateDistance",
          args: {
            display: {
              v: "close",
              menu: true
            },
            traffic: {
              v: "driving",
              menu: true
            }
          }
        },
        {
          t: "say [M]",
          cat: "looks",
          args: {
            M: {
              t: "join [A] [B]",
              cat: "operators",
              args: {
                A: "Distance: ",
                B: {
                  t: "join [A] [B]",
                  cat: "operators",
                  args: {
                    A: {
                      use: "distance"
                    },
                    B: " km"
                  },
                  type: "reporter"
                }
              },
              type: "reporter"
            }
          }
        }
      ],
      explain: "Change \"close\" to \"open\" to see the route."
    },
    {
      title: "Import places from data",
      intro: "The data is inside the block. With a sheet, use the \"Google data\" block instead.",
      script: [
        {
          t: "when 🏁 clicked",
          cat: "events",
          type: "hat"
        },
        {
          use: "setFieldNames",
          args: {
            name: "name",
            longitude: "longitude",
            latitude: "latitude",
            note: "note"
          }
        },
        {
          use: "showMarker2",
          args: {
            data: "[{\"name\":\"Sun Moon Lake\",\"longitude\":\"120.9159\",\"latitude\":\"23.8573\",\"note\":\"The largest natural lake in Taiwan\"},{\"name\":\"Yushan\",\"longitude\":\"120.9575\",\"latitude\":\"23.4700\",\"note\":\"The highest peak in Taiwan\"}]"
          }
        }
      ],
      explain: "Click a marker to read its note."
    }
  ],
  faq: [
    {
      q: "A place shows up somewhere strange?",
      a: "Longitude and latitude are probably swapped. In Taiwan longitude is about 120 and latitude about 23."
    },
    {
      q: "No map window?",
      a: "Allow pop-ups in the browser. The window also stays closed if nothing has been marked."
    }
  ],
  changelog: [
    {
      date: "2026-12-20",
      text: "Documentation page created"
    }
  ]
});
