// Maestro executes this on the host, outside the device network.
if (!http.post(CONTROL + '/' + PHASE, { body: '' }).ok) {
  throw new Error('Mobile test control failed')
}
