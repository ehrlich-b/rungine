package uci

import (
	"fmt"
	"strconv"
	"strings"
)

func validateComplianceOption(f []string) error {
	if len(f) < 4 || f[0] != "name" {
		return fmt.Errorf("option needs name and type")
	}
	typeIndex := 1
	for typeIndex < len(f) && f[typeIndex] != "type" {
		typeIndex++
	}
	if typeIndex == 1 || typeIndex+1 >= len(f) {
		return fmt.Errorf("option needs nonempty name and type")
	}
	kind := f[typeIndex+1]
	switch kind {
	case "spin", "check", "combo", "button", "string":
	default:
		return fmt.Errorf("unknown option type %q", kind)
	}
	// A string default is free text, including words such as min and var.
	if kind == "string" && typeIndex+2 < len(f) {
		if f[typeIndex+2] != "default" {
			return fmt.Errorf("string option only accepts default")
		}
		return nil
	}
	values := map[string]string{}
	var variants []string
	for i := typeIndex + 2; i < len(f); {
		key := f[i]
		i++
		switch key {
		case "default", "min", "max", "var":
		default:
			return fmt.Errorf("unknown option field %q", key)
		}
		start := i
		for i < len(f) && f[i] != "default" && f[i] != "min" && f[i] != "max" && f[i] != "var" {
			i++
		}
		value := strings.Join(f[start:i], " ")
		if key == "var" {
			if value == "" {
				return fmt.Errorf("empty combo variant")
			}
			variants = append(variants, value)
			continue
		}
		if _, ok := values[key]; ok {
			return fmt.Errorf("duplicate option field %q", key)
		}
		values[key] = value
	}
	for key := range values {
		if key != "default" && kind != "spin" {
			return fmt.Errorf("%s is only valid for spin", key)
		}
		if kind == "button" {
			return fmt.Errorf("button has no default")
		}
	}
	if len(variants) > 0 && kind != "combo" {
		return fmt.Errorf("var is only valid for combo")
	}
	switch kind {
	case "check":
		if v, ok := values["default"]; ok && v != "true" && v != "false" {
			return fmt.Errorf("invalid check default %q", v)
		}
	case "spin":
		numbers := map[string]int64{}
		for key, value := range values {
			n, err := strconv.ParseInt(value, 10, 64)
			if err != nil {
				return fmt.Errorf("invalid spin %s: %q", key, value)
			}
			numbers[key] = n
		}
		min, hasMin := numbers["min"]
		max, hasMax := numbers["max"]
		def, hasDefault := numbers["default"]
		if hasMin && hasMax && min > max {
			return fmt.Errorf("spin min exceeds max")
		}
		if hasDefault && ((hasMin && def < min) || (hasMax && def > max)) {
			return fmt.Errorf("spin default outside bounds")
		}
	case "combo":
		if def, ok := values["default"]; ok && len(variants) > 0 {
			found := false
			for _, v := range variants {
				if v == def {
					found = true
				}
			}
			if !found {
				return fmt.Errorf("combo default missing from variants")
			}
		}
	}
	return nil
}

func complianceMove(move string) bool {
	if len(move) != 4 && len(move) != 5 {
		return false
	}
	if move[0] < 'a' || move[0] > 'h' || move[1] < '1' || move[1] > '8' || move[2] < 'a' || move[2] > 'h' || move[3] < '1' || move[3] > '8' {
		return false
	}
	return len(move) == 4 || strings.ContainsRune("qrbn", rune(move[4]))
}
func complianceInfoKeyword(key string) bool {
	switch key {
	case "depth", "seldepth", "time", "nodes", "pv", "multipv", "score", "currmove", "currmovenumber", "hashfull", "nps", "tbhits", "sbhits", "cpuload", "string", "refutation", "currline", "wdl":
		return true
	}
	return false
}
func validateComplianceInfo(f []string) error {
	if len(f) == 0 {
		return fmt.Errorf("empty info")
	}
	for i := 0; i < len(f); {
		key := f[i]
		i++
		switch key {
		case "string":
			return nil
		case "depth", "seldepth", "time", "nodes", "multipv", "currmovenumber", "hashfull", "nps", "tbhits", "sbhits", "cpuload":
			if i == len(f) {
				return fmt.Errorf("info %s missing value", key)
			}
			n, err := strconv.ParseUint(f[i], 10, 64)
			if err != nil {
				return fmt.Errorf("info %s invalid integer %q", key, f[i])
			}
			if (key == "multipv" || key == "currmovenumber") && n == 0 {
				return fmt.Errorf("info %s must be positive", key)
			}
			if (key == "hashfull" || key == "cpuload") && n > 1000 {
				return fmt.Errorf("info %s exceeds 1000", key)
			}
			i++
		case "score":
			if i+1 >= len(f) || (f[i] != "cp" && f[i] != "mate") {
				return fmt.Errorf("info score needs cp or mate and an integer")
			}
			if _, err := strconv.ParseInt(f[i+1], 10, 64); err != nil {
				return fmt.Errorf("invalid info score %q", f[i+1])
			}
			i += 2
			if i < len(f) && (f[i] == "lowerbound" || f[i] == "upperbound") {
				i++
			}
		case "currmove":
			if i == len(f) || !complianceMove(f[i]) {
				return fmt.Errorf("invalid info currmove")
			}
			i++
		case "pv", "refutation", "currline":
			if key == "currline" && i < len(f) {
				if _, err := strconv.ParseUint(f[i], 10, 64); err == nil {
					i++
				}
			}
			start := i
			for i < len(f) && !complianceInfoKeyword(f[i]) {
				if !complianceMove(f[i]) {
					return fmt.Errorf("invalid info %s move %q", key, f[i])
				}
				i++
			}
			if start == i {
				return fmt.Errorf("info %s needs moves", key)
			}
		case "wdl":
			for n := 0; n < 3; n++ {
				if i == len(f) {
					return fmt.Errorf("incomplete info wdl")
				}
				if _, err := strconv.ParseUint(f[i], 10, 64); err != nil {
					return fmt.Errorf("invalid info wdl")
				}
				i++
			}
		case "lowerbound", "upperbound", "cp", "mate":
			return fmt.Errorf("info %s outside score", key)
			// UCI permits unknown extension tokens; known fields stay strict.
		}
	}
	return nil
}
