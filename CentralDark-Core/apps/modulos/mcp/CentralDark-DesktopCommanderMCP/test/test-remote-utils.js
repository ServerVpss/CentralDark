#!/usr/bin/env node
import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import {
  DEVELOPMENT_REMOTE_SERVER_URL,
  DEFAULT_REMOTE_SERVER_URL,
  getRemoteDeviceConfigDirectory,
  getRemoteDeviceConfigPath,
  isBackendLocal,
  savedSessionMatchesContext,
  validateRemoteServerUrl,
} from '../dist/remote-device/remote-utils.js';

for (const value of [
  'http://localhost', 'http://LOCALHOST:3007', 'http://127.0.0.1:3007',
  'http://[::1]:3007', 'http://mcp.localhost:3007',
]) {
  assert.equal(isBackendLocal(new URL(value)), true, value);
}

for (const value of [
  'https://localhost', 'https://example.test', 'ftp://localhost',
  'ws://127.0.0.1', 'http://example.test', 'http://192.168.1.10',
  'http://localhost.example.test', 'http://mcp.localhost.example.test',
  'http://other.localhost', 'http://mcp.localhost.localdomain',
  'http://localhost@example.test', 'http://[::2]',
]) {
  assert.equal(isBackendLocal(new URL(value)), false, value);
}

console.log('PASS remote utilities: local HTTP hosts allowed, other hosts and protocols rejected');

const originalDcEnv = process.env.DC_ENV;
try {
  delete process.env.DC_ENV;
  for (const value of [
    'https://mcp.centralldark.com', 'https://MCP.CENTRALLDARK.COM:443/',
  ]) {
    assert.equal(validateRemoteServerUrl(value).origin, DEFAULT_REMOTE_SERVER_URL, value);
  }
  assert.throws(
    () => validateRemoteServerUrl(DEVELOPMENT_REMOTE_SERVER_URL),
    /Unsafe/,
    'DEV origin must be rejected outside DC_ENV=development',
  );

  process.env.DC_ENV = 'development';
  for (const value of [
    'https://mcp-dev.centralldark.com', 'https://MCP-DEV.CENTRALLDARK.COM:443/',
  ]) {
    assert.equal(validateRemoteServerUrl(value).origin, DEVELOPMENT_REMOTE_SERVER_URL, value);
  }
  assert.throws(
    () => validateRemoteServerUrl(DEFAULT_REMOTE_SERVER_URL),
    /Unsafe/,
    'production origin must be rejected in DC_ENV=development',
  );
} finally {
  if (originalDcEnv === undefined) delete process.env.DC_ENV;
  else process.env.DC_ENV = originalDcEnv;
}

for (const value of [
  'https://desktopcommander.app', 'https://mcp.desktopcommander.app',
  'https://staging-mcp.desktopcommander.app', 'https://mcp.centralldark.com.attacker.example',
  'https://staging.mcp.centralldark.com', 'https://mcp.centralldark.com:8443',
  'http://mcp.centralldark.com', 'http://localhost:3007',
  'http://127.0.0.1:3007', 'http://[::1]:3007', 'http://mcp.localhost:3007',
  'https://localhost:3007', 'https://custom.example',
  'https://user:pass@mcp.centralldark.com', 'https://mcp.centralldark.com/path',
  'https://mcp.centralldark.com/?changed=1', 'https://mcp.centralldark.com/#hash',
  'file:///etc/passwd', 'not-a-url',
]) {
  assert.throws(() => validateRemoteServerUrl(value), /Unsafe|Invalid/, value);
}
console.log('PASS remote utilities: exact environment-bound CentralDark origin; upstream, local and lookalike origins rejected');

const originalNodeEnv = process.env.NODE_ENV;
const originalIsStaging = process.env.IS_STAGING;
try {
  process.env.NODE_ENV = 'production';
  process.env.IS_STAGING = 'true';
  for (const [dcEnv, directory] of [
    [undefined, '.centraldark-remote-device'],
    ['', '.centraldark-remote-device'],
    ['production', '.centraldark-remote-device'],
    ['development', '.centraldark-remote-device-dev'],
    ['staging', '.centraldark-remote-device'],
    ['test', '.centraldark-remote-device'],
  ]) {
    if (dcEnv === undefined) delete process.env.DC_ENV;
    else process.env.DC_ENV = dcEnv;
    assert.equal(getRemoteDeviceConfigDirectory(), path.join(os.homedir(), directory));
    assert.equal(getRemoteDeviceConfigDirectory(os.tmpdir()), path.join(os.tmpdir(), directory));
    assert.equal(getRemoteDeviceConfigPath(), path.join(os.homedir(), directory, 'device.json'));
    assert.equal(getRemoteDeviceConfigPath(os.tmpdir()), path.join(os.tmpdir(), directory, 'device.json'));
  }

  const savedProd = { serverOrigin: DEFAULT_REMOTE_SERVER_URL, supabaseUrl: 'https://lyoigsqluyktoclwdaft.supabase.co' };
  delete process.env.DC_ENV;
  assert.equal(savedSessionMatchesContext(savedProd, savedProd), true);
  process.env.DC_ENV = 'development';
  assert.equal(savedSessionMatchesContext(savedProd, savedProd), false);

  const savedDev = { serverOrigin: DEVELOPMENT_REMOTE_SERVER_URL, supabaseUrl: 'https://lyoigsqluyktoclwdaft.supabase.co' };
  assert.equal(savedSessionMatchesContext(savedDev, savedDev), true);
} finally {
  if (originalDcEnv === undefined) delete process.env.DC_ENV;
  else process.env.DC_ENV = originalDcEnv;
  if (originalNodeEnv === undefined) delete process.env.NODE_ENV;
  else process.env.NODE_ENV = originalNodeEnv;
  if (originalIsStaging === undefined) delete process.env.IS_STAGING;
  else process.env.IS_STAGING = originalIsStaging;
}
console.log('PASS remote utilities: development uses isolated profile and cannot reuse production session context');
