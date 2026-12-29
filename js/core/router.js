/**
 * GIFT FEST! — Client-Side View Router & Full-Screen Presentation Controller
 */

export class Router {
  constructor() {
    this.currentView = 'home';
    this.presentationMode = false;
    this.listeners = new Set();
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  navigate(viewId, options = {}) {
    this.currentView = viewId;
    if (typeof options.presentation === 'boolean') {
      this.presentationMode = options.presentation;
    } else if (viewId !== 'stage') {
      this.presentationMode = false;
    }
    this.applyPresentationClass();
    for (const fn of this.listeners) {
      fn(this.currentView, this.presentationMode, options);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  setPresentationMode(enabled) {
    this.presentationMode = Boolean(enabled);
    this.applyPresentationClass();
    for (const fn of this.listeners) {
      fn(this.currentView, this.presentationMode, {});
    }
  }

  applyPresentationClass() {
    const shell = document.getElementById('app');
    if (!shell) return;
    shell.classList.toggle('is-presentation', this.presentationMode);
    shell.classList.toggle('is-stage', this.currentView === 'stage');
    shell.classList.toggle('is-motion', this.currentView === 'motion');
  }

  toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }
}
