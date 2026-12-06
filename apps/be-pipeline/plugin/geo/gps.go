package geo

import (
	"regexp"
	"strconv"
	"strings"
)

// exifCoordinate matches one coordinate as exiftool writes it, such as
// 51 deg 24' 46.80" N.
var exifCoordinate = regexp.MustCompile(`(\d+(?:\.\d+)?) deg (\d+(?:\.\d+)?)' (\d+(?:\.\d+)?)" ([NSEW])`)

// ParseGPS reads a GPS position as exiftool writes it
// (51 deg 24' 46.80" N, 0 deg 7' 1.20" W), or as a custom one is written on
// the Photo page ("40.7795, -73.9634"), as latitude and longitude in decimal
// degrees.
func ParseGPS(value string) (lat, lng float64, ok bool) {
	parts := strings.Split(value, ",")
	if len(parts) != 2 {
		return 0, 0, false
	}
	lat, latOK := parseCoordinate(parts[0])
	lng, lngOK := parseCoordinate(parts[1])
	return lat, lng, latOK && lngOK
}

// parseCoordinate reads one coordinate in decimal degrees or as exiftool
// writes it.
func parseCoordinate(s string) (float64, bool) {
	if f, err := strconv.ParseFloat(strings.TrimSpace(s), 64); err == nil {
		return f, true
	}
	m := exifCoordinate.FindStringSubmatch(s)
	if m == nil {
		return 0, false
	}
	deg, _ := strconv.ParseFloat(m[1], 64)
	minutes, _ := strconv.ParseFloat(m[2], 64)
	sec, _ := strconv.ParseFloat(m[3], 64)
	v := deg + minutes/60 + sec/3600
	if m[4] == "S" || m[4] == "W" {
		v = -v
	}
	return v, true
}
