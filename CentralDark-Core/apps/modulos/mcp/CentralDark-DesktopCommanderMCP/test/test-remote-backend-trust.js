#!/usr/bin/env node
// CentralDark remote credential boundary. All sessions and responses below are synthetic.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {
    DEFAULT_REMOTE_SERVER_URL, SUPABASE1_ORIGIN, savedSessionMatchesContext,
    validateRemoteAuthContext, validateRemoteServerUrl,
} from '../dist/remote-device/remote-utils.js';
import { SERVER_ORIGIN, <nome-de-segredo> } from '../centraldark/remote-config.mjs';
import { MCPDevice, logoutRemoteDevice } from '../dist/remote-device/device.js';
import { runIfMain } from './helpers/run-if-main.js';

process.env.DESKTOP_COMMANDER_DISABLE_TELEMETRY = '1';

async function runTests() {
    assert.equal(DEFAULT_REMOTE_SERVER_URL, SERVER_ORIGIN);
    assert.equal(SUPABASE1_ORIGIN, <nome-de-segredo>);
    const trusted = validateRemoteAuthContext(SERVER_ORIGIN, <nome-de-segredo>);
    assert.deepEqual(trusted, {serverOrigin: SERVER_ORIGIN, supabaseUrl: <nome-de-segredo>});
    for (const value of [<nome-de-segredo>, <nome-de-segredo> + '/', <nome-de-segredo>.toUpperCase() + ':443/']) {
        assert.equal(validateRemoteAuthContext(SERVER_ORIGIN, value).supabaseUrl, <nome-de-segredo>);
    }
    const foreign = {serverOrigin: 'https://mcp.desktopcommander.app',
        supabaseUrl: 'https://olvbkozcufcbptfogatw.supabase.co'};
    for (const value of [
        foreign.supabaseUrl, 'https://xnalhwxchxhthlmzkhal.supabase.co',
        'https://example.supabase.co', 'https://another-project.supabase.co',
        'https://supabase.co.attacker.example', 'https://evilsupabase.co',
        'http://127.0.0.1:54321', 'https://localhost:54321',
        <nome-de-segredo> + ':8443', <nome-de-segredo> + '/other',
        <nome-de-segredo> + '//', <nome-de-segredo> + '?q=1', <nome-de-segredo> + '#x',
        <nome-de-segredo> + '.attacker.example',
        <nome-de-segredo>.replace('https://', 'http://'),
        <nome-de-segredo>.replace('https://', 'https://user:pass@'),
    ]) {
        assert.throws(() => validateRemoteAuthContext(SERVER_ORIGIN, value), /Unsafe|Invalid/, value);
    }
    assert.throws(() => validateRemoteServerUrl(foreign.serverOrigin), /Unsafe/);
    assert.equal(savedSessionMatchesContext(undefined, trusted), false);
    assert.equal(savedSessionMatchesContext(null, trusted), false);
    assert.equal(savedSessionMatchesContext(foreign, trusted), false);
    assert.equal(savedSessionMatchesContext(trusted, foreign), false);
    assert.equal(savedSessionMatchesContext(foreign, foreign), false);
    assert.equal(savedSessionMatchesContext({...trusted, supabaseUrl: foreign.supabaseUrl}, trusted), false);
    assert.equal(savedSessionMatchesContext(trusted, trusted), true);

    const originalFetch = globalThis.fetch;
    const originalServer = process.env.MCP_SERVER_URL;
    process.env.MCP_SERVER_URL = SERVER_ORIGIN;
    const home = await fs.mkdtemp(path.join(os.tmpdir(), 'cd-auth-trust-'));
    try {
        const device = new MCPDevice();
        let configOrigin = foreign.supabaseUrl;
        let calls = 0;
        globalThis.fetch = async (url, init) => {
            calls++;
            assert.equal(new URL(url).origin, SERVER_ORIGIN);
            assert.equal(init.redirect, 'error');
            return {ok: true, headers: new Headers(),
                json: async () => ({supabaseUrl: configOrigin, supabasePublishableKey: 'synthetic-public-fixture'})};
        };
        await assert.rejects(device.fetchSupabaseConfig(), /Unsafe Supabase URL/);
        assert.equal(device.trustedAuthContext, null);
        configOrigin = 'http://127.0.0.1:54321';
        await assert.rejects(device.fetchSupabaseConfig(), /Unsafe Supabase URL/);
        configOrigin = <nome-de-segredo>;
        await device.fetchSupabaseConfig();
        assert.deepEqual(device.trustedAuthContext, trusted);

        const configPath = path.join(home, 'device.json');
        device.configPath = configPath;
        const session = {access_token: 'synthetic-access', refresh_token: 'synthetic-refresh'};
        for (const authContext of [undefined, foreign, {...trusted, supabaseUrl: foreign.supabaseUrl}]) {
            const config = {deviceId: 'fixture-device', session, authContext};
            await fs.writeFile(configPath, JSON.stringify(config));
            assert.equal(await device.loadPersistedConfig(), null);
            assert.equal(device.deviceId, undefined);
            const before = calls;
            await assert.rejects(logoutRemoteDevice(configPath), /Saved session belongs to another or unknown backend/);
            assert.equal(calls, before, 'foreign or unbound credentials must never be transmitted');
            assert.deepEqual(JSON.parse(await fs.readFile(configPath, 'utf8')), JSON.parse(JSON.stringify(config)));
        }
        const bound = {deviceId: 'fixture-device', session, authContext: trusted};
        await fs.writeFile(configPath, JSON.stringify(bound));
        assert.deepEqual(await device.loadPersistedConfig(), session);
        assert.equal(device.deviceId, bound.deviceId);
        configOrigin = foreign.supabaseUrl;
        await assert.rejects(device.fetchSupabaseConfig(), /Unsafe Supabase URL/);
        assert.equal(device.trustedAuthContext, null);
        assert.equal(await device.loadPersistedConfig(), null);
        assert.deepEqual(JSON.parse(await fs.readFile(configPath, 'utf8')), bound);

        // The Tauri host owns pairing. An absent, foreign, invalid or revoked
        // dedicated session must not start a new engine or device authorization.
        const hosted = new MCPDevice({ requireExistingSession: true });
        hosted.configPath = path.join(home, 'hosted-device.json');
        let engineStarts = 0;
        let sessionAttempts = 0;
        hosted.desktop.initialize = async () => { engineStarts++; throw new Error('unexpected engine'); };
        hosted.remoteChannel.initialize = () => {};
        hosted.remoteChannel.setSession = async () => { sessionAttempts++; return { error: new Error('expired fixture') }; };
        hosted.remoteChannel.findDevice = async () => null;
        configOrigin = <nome-de-segredo>;
        const beforeMissing = calls;
        assert.equal(await hosted.start(), 'binding-required');
        assert.equal(calls, beforeMissing, 'missing hosted session must not contact the backend');
        const wrong = { ...bound, authContext: foreign };
        await fs.writeFile(hosted.configPath, JSON.stringify(wrong));
        assert.equal(await hosted.start(), 'binding-required');
        assert.equal(sessionAttempts, 0, 'foreign session must not reach auth');
        await fs.writeFile(hosted.configPath, JSON.stringify(bound));
        assert.equal(await hosted.start(), 'binding-required');
        assert.equal(sessionAttempts, 1);
        hosted.remoteChannel.setSession = async () => { sessionAttempts++; return { error: null }; };
        assert.equal(await hosted.start(), 'binding-required');
        assert.equal(sessionAttempts, 2);
        assert.equal(engineStarts, 0, 'no second local engine before a verified device session');
        assert.deepEqual(JSON.parse(await fs.readFile(hosted.configPath, 'utf8')), bound,
            'hosted startup must preserve the existing credential file');
        console.log('PASS hosted startup: missing, foreign, invalid and revoked bindings');
    } finally {
        globalThis.fetch = originalFetch;
        if (originalServer === undefined) delete process.env.MCP_SERVER_URL;
        else process.env.MCP_SERVER_URL = originalServer;
        await fs.rm(home, {recursive: true, force: true});
    }
    console.log('PASS CentralDark remote backend trust and session isolation');
}
runIfMain(import.meta.url, runTests);
