window.__trace = [];
(function () {
  var orig = window.scrollTo.bind(window);
  window.scrollTo = function (a, b) {
    try { window.__trace.push({ t: Math.round(performance.now()), kind: 'scrollTo', args: [a && a.top !== undefined ? a.top : a, b], stack: (new Error()).stack.split('\n').slice(1, 5).join(' | ') }); } catch (e) {}
    return orig(a, b);
  };
  var osi = Element.prototype.scrollIntoView;
  Element.prototype.scrollIntoView = function () {
    try { window.__trace.push({ t: Math.round(performance.now()), kind: 'scrollIntoView', el: this.tagName + '#' + this.id + '.' + String(this.className).slice(0, 40), stack: (new Error()).stack.split('\n').slice(1, 5).join(' | ') }); } catch (e) {}
    return osi.apply(this, arguments);
  };
  var of = HTMLElement.prototype.focus;
  HTMLElement.prototype.focus = function () {
    try { window.__trace.push({ t: Math.round(performance.now()), kind: 'focus', el: this.tagName + '#' + this.id + '.' + String(this.className).slice(0, 40), stack: (new Error()).stack.split('\n').slice(1, 5).join(' | ') }); } catch (e) {}
    return of.apply(this, arguments);
  };
  window.__ys = [];
  setInterval(function () { window.__ys.push(Math.round(window.scrollY)); }, 60);
})();
