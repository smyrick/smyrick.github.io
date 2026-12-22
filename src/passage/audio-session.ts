declare global {
    interface Navigator {
        audioSession?: { type: string };
        getAutoplayPolicy?(kind: 'audiocontext'): string;
    }
    interface Window {
        webkitAudioContext?: typeof AudioContext;
    }
}

let previousSession: string | undefined;
export function mediaSession(on: boolean) {
    // WebKit otherwise treats synthesized music as ambient sound on an iPhone.
    try {
        const session = window.navigator?.audioSession;
        if (!session) return;
        if (on) {
            previousSession ??= session.type;
            session.type = 'playback';
        } else if (previousSession !== undefined) {
            session.type = previousSession;
            previousSession = undefined;
        }
    } catch {
        // Audio Session is optional. Web Audio also works without it.
    }
}
