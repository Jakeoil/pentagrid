// A DOM and 2d-context stub, just enough to construct a page in node.
// Shared by pagecheck (which imports a built page) and the layer tests (which
// construct a LayerStack directly).

const noop = () => {};

// Every handler the module registers, so the check can drive the page instead of
// only importing it. Init running clean says nothing about step 6.
const handlers = [];
const handler = {
    get(target, prop) {
        if (prop in target) return target[prop];
        if (prop === Symbol.toPrimitive || prop === "toString") return () => "";
        if (prop === Symbol.iterator) return undefined;
        return makeStub();
    },
    set(target, prop, value) { target[prop] = value; return true; },
};

function makeStub(extra = {}) {
    const base = function () { return makeStub(); };
    // `children` and `on` let a test walk what a factory built and fire its
    // handlers, rather than only checking that construction did not throw.
    const on = {};
    const children = [];
    // A real one, not two no-ops. `toggle` is the method a floating panel needs,
    // and a classList that forgets what it was told cannot be asserted on either.
    const classes = new Set();
    const classList = {
        add: (...c) => c.forEach((x) => classes.add(x)),
        remove: (...c) => c.forEach((x) => classes.delete(x)),
        contains: (c) => classes.has(c),
        toggle: (c, force) => {
            const want = force === undefined ? !classes.has(c) : !!force;
            if (want) classes.add(c); else classes.delete(c);
            return want;
        },
    };
    // className and classList are ONE thing in the DOM, and were two here: a
    // factory that sets `el.className = "box"` and later calls
    // `el.classList.toggle("box active")` left the two disagreeing, so a test
    // could read a class the code had just removed -- or miss one it had just
    // added, which is how the exponent row's floated term looked unfloated.
    Object.defineProperty(base, "className", {
        enumerable: true,
        get: () => [...classes].join(" "),
        set: (v) => {
            classes.clear();
            for (const c of String(v).split(/\s+/)) if (c) classes.add(c);
        },
    });
    Object.assign(base, {
        on, children,
        style: {}, classList,
        getBoundingClientRect: () => ({ left: 0, top: 0, width: SW, height: SH }),
        getAttribute: (name) => {
            if (!USE_ATTR) return null;
            if (name === "data-width") return String(SW);
            if (name === "data-height") return String(SH);
            return null;
        },
        // Like the DOM: appending a node that is already a child MOVES it to the
        // end rather than adding a second entry.
        //
        // All three child methods read `base.children` at call time rather than
        // closing over the array, because a caller may hand its own in through
        // `extra` — every host helper in the tests does — and then half the
        // methods were working on one array and half on another. That is how
        // removeChild came to be a no-op on a sizedHost: a factory that lifts a
        // row out of one parent and into another looked like it had left a copy
        // behind, and only in the stub.
        appendChild: (c) => {
            const kids = base.children;
            const i = kids.indexOf(c);
            if (i >= 0) kids.splice(i, 1);
            kids.push(c);
            return c;
        },
        // The variadic form, which is a different DOM method and not a
        // synonym. Left to the Proxy it is swallowed whole: a bar built with
        // `bar.append(a, b, c)` comes out empty and every assertion about its
        // contents passes by testing the stub rather than the page. Found
        // when moire's control bar read as having no controls.
        append: (...kids) => {
            for (const c of kids) {
                if (c === null || c === undefined) continue;
                const i = base.children.indexOf(c);
                if (i >= 0) base.children.splice(i, 1);
                base.children.push(c);
            }
        },
        prepend: (...kids) => {
            for (let n = kids.length - 1; n >= 0; n--) {
                const c = kids[n];
                if (c === null || c === undefined) continue;
                const i = base.children.indexOf(c);
                if (i >= 0) base.children.splice(i, 1);
                base.children.unshift(c);
            }
        },
        // Must really remove: code that empties a node by looping on
        // `while (children.length) removeChild(last)` spins forever otherwise,
        // which is a hang rather than a failure and takes a while to recognize.
        // Pages that rebuild in place call this; without it the stub silently
        // kept every old child and a "does rebuilding leave rows behind" test
        // could not tell the difference.
        replaceChildren: (...kids) => {
            base.children.length = 0;
            for (const k of kids) base.children.push(k);
        },
        removeChild: (c) => {
            const kids = base.children;
            const i = kids.indexOf(c);
            if (i >= 0) kids.splice(i, 1);
            return c;
        },
        addEventListener: (type, fn) => {
            handlers.push({ type, fn });
            (on[type] ??= []).push(fn);
        },
        setAttribute: noop,
        // `disabled` has to be a real false. Left to the Proxy it comes back as
        // a stub, which is truthy, so any test asking "is this control enabled?"
        // silently gets the wrong answer.
        // `open` likewise: a <details> is SHUT until something opens it, and
        // left to the Proxy it came back as a truthy stub -- so every fold
        // summary read its open branch here while a browser showed the shut
        // one. Found when PLAN §27.4 step 3 started setting `open` outright.
        value: "0", checked: false, disabled: false, open: false,
        textContent: "", innerHTML: "", dataset: {},
        ...extra,
    });
    return new Proxy(base, handler);
}

function ctx2d() {
    return makeStub({
        canvas: makeStub(),
        measureText: () => ({ width: 10 }),
        createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }),
        getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }),
        createLinearGradient: () => makeStub({ addColorStop: noop }),
        putImageData: noop, save: noop, restore: noop, beginPath: noop, closePath: noop,
        moveTo: noop, lineTo: noop, arc: noop, fill: noop, stroke: noop,
        fillRect: noop, clearRect: noop, fillText: noop, strokeRect: noop, setLineDash: noop,
    });
}

const inputs = [];
const elements = new Map();

// PAGECHECK_SIZE=640x480        implicit sizing, via the container's laid-out box
// PAGECHECK_ATTR=1              explicit sizing, via data-width / data-height
const [SW, SH] = (process.env.PAGECHECK_SIZE || "800x800").split("x").map(Number);
const USE_ATTR = process.env.PAGECHECK_ATTR === "1";
globalThis.document = makeStub({
    getElementById: (id) => {
        // With its `id` on it, as the real DOM has. Left off, the Proxy handed
        // back a stub for `el.id` -- truthy, equal to nothing, and stringifying
        // to "" -- so code that asks a container its own name (`show` names
        // which container a link should open) silently got nothing while
        // looking like it worked.
        if (!elements.has(id)) elements.set(id, makeStub({ id }));
        return elements.get(id);
    },
    // SVG needs createElementNS, and it has to build the same kind of stub —
    // otherwise the Proxy hands back something callable, the control appears to
    // construct, and pagecheck passes on a page that would render nothing.
    // Keeps its text. Without this the Proxy hands back a fresh stub and every
    // label a control writes is silently discarded, so a panel can be built
    // entirely out of blanks and still look fine to a test.
    createTextNode: (text) => makeStub({ textContent: String(text), nodeType: 3 }),
    createElementNS: (_ns, tag) => {
        const el = makeStub({ tagName: tag, attrs: {} });
        el.setAttribute = (k, v) => { el.attrs[k] = String(v); };
        el.getAttribute = (k) => (k in el.attrs ? el.attrs[k] : null);
        if (tag === "input") inputs.push(el);
        return el;
    },
    createElement: (tag) => {
        // tagName has to be real. Left to the Proxy it comes back as a stub, which
        // is truthy but never equal to "select" — so any test asking what kind of
        // element this is gets a confident wrong answer.
        const el = makeStub(
            tag === "canvas"
                ? { tagName: tag, width: 800, height: 800, getContext: () => ctx2d() }
                : { tagName: tag }
        );
        if (tag === "input") inputs.push(el);
        return el;
    },
    body: makeStub(),
    // The recording one, not a no-op: a control whose keys are bound at the
    // document (because key events do not target a merely hovered element)
    // had nowhere for a test to reach them, and "it registered a handler"
    // is not the same claim as "the handler does the right thing".
});
globalThis.window = makeStub({ addEventListener: noop, devicePixelRatio: 1 });
globalThis.Touch = class {};
globalThis.getComputedStyle = () => ({ position: "static" });

// Recorded so a test can drive a resize instead of waiting for a real layout.
export const resizeObservers = [];
globalThis.ResizeObserver = class {
    constructor(cb) { this.cb = cb; this.targets = []; resizeObservers.push(this); }
    observe(el) { this.targets.push(el); }
    unobserve() {}
    disconnect() { this.targets.length = 0; }
};
/** Fire every observer that is watching `el`. */
export function fireResize(el) {
    for (const ro of resizeObservers)
        if (ro.targets.includes(el)) ro.cb([{ target: el }], ro);
}


export { handlers, inputs, elements, makeStub, noop, SW, SH, USE_ATTR };
export function reset() {
    handlers.length = 0;
    inputs.length = 0;
    elements.clear();
}
