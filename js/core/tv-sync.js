/**
 * GIFT FEST! — Dual-Screen TV Display Sync (BroadcastChannel)
 * Allows the Host Laptop to keep full controls while a separate TV Window displays ONLY the big game.
 */

const CHANNEL_NAME = 'giftfest_tv_sync_v1';

export class TvSync {
  constructor() {
    const params = new URLSearchParams(window.location.search);
    this.isTvWindow = params.get('tv') === '1';
    this.initialTvView = params.get('view') === 'motion' ? 'motion' : 'stage';
    this.channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(CHANNEL_NAME) : null;
    this.tvPopup = null;
    this.pendingRemoteDraw = null;
    this.handlers = new Set();

    if (this.channel) {
      this.channel.onmessage = (e) => {
        if (!e?.data) return;
        for (const fn of this.handlers) fn(e.data);
      };
    }
  }

  onMessage(fn) {
    this.handlers.add(fn);
    return () => this.handlers.delete(fn);
  }

  send(payload) {
    if (this.isTvWindow || !this.channel) return;
    try {
      this.channel.postMessage(payload);
    } catch {
      // Ignore serialization errors
    }
  }

  openTvWindow(initialView = 'stage') {
    const url = new URL(window.location.href);
    url.searchParams.set('tv', '1');
    url.searchParams.set('view', initialView);
    const win = window.open(
      url.toString(),
      'giftfest_tv_display',
      'popup=yes,width=1280,height=720,menubar=no,toolbar=no,location=no,status=no',
    );
    if (win) {
      this.tvPopup = win;
      win.focus();
      return true;
    }
    return false;
  }

  consumeRemoteDraw() {
    const d = this.pendingRemoteDraw;
    this.pendingRemoteDraw = null;
    return d;
  }
}
