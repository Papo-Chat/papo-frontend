import { describe, expect, it } from 'vitest';
import { VoicePeerSession } from '../src/lib/utils/voice-peer-session';

describe('peer-scoped voice signaling', () => {
	it('rejects late signaling and duplicate join acknowledgements after rejoin', () => {
		const session = new VoicePeerSession();
		expect(session.acceptJoin('first')).toBe(true);
		session.reset();
		expect(session.acceptJoin('first')).toBe(false);
		expect(session.acceptJoin('second')).toBe(true);
		expect(session.acceptJoin('first')).toBe(false);
		expect(session.matches('first')).toBe(false);
		expect(session.matches('second')).toBe(true);
		expect(session.matches()).toBe(false);
	});

	it('compares audio and video revisions independently and resets on rejoin', () => {
		const session = new VoicePeerSession();
		session.acceptJoin('first');
		expect(session.acceptRoutes('audio', 'first', 5)).toBe(true);
		expect(session.acceptRoutes('video', 'first', 3)).toBe(true);
		expect(session.acceptRoutes('audio', 'first', 4)).toBe(false);
		expect(session.acceptRoutes('video', 'first', 3)).toBe(false);
		expect(session.acceptRoutes('video', 'old', 99)).toBe(false);
		expect(session.acceptRoutes('video', 'first', 4)).toBe(true);
		session.reset();
		session.acceptJoin('second');
		expect(session.acceptRoutes('video', 'second', 1)).toBe(true);
	});

	it('retains legacy untagged signaling and audio routes', () => {
		const session = new VoicePeerSession();
		expect(session.acceptJoin()).toBe(true);
		expect(session.matches()).toBe(true);
		expect(session.acceptRoutes('audio')).toBe(true);
		expect(session.acceptRoutes('audio')).toBe(true);
		expect(session.matches('old')).toBe(false);
	});

	it('clears retired peers only on socket reset', () => {
		const session = new VoicePeerSession();
		session.acceptJoin('first');
		session.resetSocket();
		expect(session.acceptJoin('first')).toBe(true);
	});
});
