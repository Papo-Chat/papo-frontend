// Scope server signaling and route revisions to one accepted voice join.
export class VoicePeerSession {
	peerId: string | null = null;
	private retired = new Set<string>();
	private revisions = { audio: -1, video: -1 };

	acceptJoin(peerId?: string): boolean {
		if (this.peerId !== null || (peerId && this.retired.has(peerId))) return false;
		this.peerId = peerId || null;
		this.revisions = { audio: -1, video: -1 };
		return true;
	}

	matches(peerId?: string): boolean {
		return this.peerId === (peerId || null);
	}

	acceptRoutes(kind: 'audio' | 'video', peerId?: string, revision?: number): boolean {
		if (!this.matches(peerId)) return false;
		if (revision === undefined) return this.peerId === null;
		if (!Number.isSafeInteger(revision) || revision < 0 || revision <= this.revisions[kind]) {
			return false;
		}
		this.revisions[kind] = revision;
		return true;
	}

	reset(): void {
		if (this.peerId) this.retired.add(this.peerId);
		this.peerId = null;
		this.revisions = { audio: -1, video: -1 };
	}

	resetSocket(): void {
		this.reset();
		this.retired.clear();
	}
}
