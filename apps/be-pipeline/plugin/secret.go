package plugin

// SecretStatus is all a page ever learns about a secret a plugin saves, such
// as an API key: whether one is saved and, for a long one, its last four
// characters. The pipeline's Settings cards read it as `SecretStatus`.
type SecretStatus struct {
	Set   bool   `json:"set"`
	Last4 string `json:"last4,omitempty"`
}

// StatusOf is what a page may learn about secret.
func StatusOf(secret string) SecretStatus {
	switch {
	case secret == "":
		return SecretStatus{}
	case len(secret) < 12:
		return SecretStatus{Set: true}
	}
	return SecretStatus{Set: true, Last4: secret[len(secret)-4:]}
}
