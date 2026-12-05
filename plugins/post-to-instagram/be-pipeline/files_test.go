package posttoinstagram

import "os"

func writeFile(path, text string) error { return os.WriteFile(path, []byte(text), 0o600) }

func exists(path string) bool {
	_, err := os.Stat(path)
	return err == nil
}
