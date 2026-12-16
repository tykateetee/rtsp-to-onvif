const assert = require('assert');
const os = require('os');
const OnvifServer = require('../src/onvif-server');

// Simple logger stub
const logger = {
  info: () => {},
  debug: () => {},
  error: () => {}
};

// Find a non-internal network interface with a MAC address
let mac = null;
let ip = null;
const interfaces = os.networkInterfaces();
for (const name of Object.keys(interfaces)) {
  for (const iface of interfaces[name]) {
    if (iface.family === 'IPv4' && !iface.internal && iface.mac) {
      mac = iface.mac;
      ip = iface.address;
      break;
    }
  }
  if (mac) break;
}

if (!mac) {
  console.error('No suitable network interface found for test');
  process.exit(1);
}

const config = {
  name: 'TestCam',
  mac: mac,
  hostname: null, // will be set by OnvifServer
  ports: { server: 9000, rtsp: 8554, snapshot: 8000 },
  highQuality: {
    width: 640,
    height: 480,
    framerate: 30,
    bitrate: 2000,
    quality: 4,
    rtsp: '/stream',
    snapshot: '/snapshot.jpg'
  }
};

const server = new OnvifServer(logger, config);

// Verify hostname is set and matches the interface IP
assert.strictEqual(server.getHostname(), ip, 'Hostname should match interface IP');

// Verify GetDeviceInformation returns expected fields
const deviceInfo = server.onvif.DeviceService.Device.GetDeviceInformation();
assert.strictEqual(deviceInfo.Manufacturer, 'rtsp-2-onvif');
assert.strictEqual(deviceInfo.Model, config.name);
assert.strictEqual(deviceInfo.FirmwareVersion, '1.0.0');

console.log('All tests passed');
