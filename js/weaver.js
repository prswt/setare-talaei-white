/* The weaver: turns a knot map + a yarn palette into a picture of real pile, in WebGL.
   One hidden canvas serves the whole site; results are drawn into ordinary 2D canvases.
   Weaver.draw(out, map, { yarns, flat, vintage, x0, y0, x1, y1, fringe }) */
(function (global) {
  'use strict';
  const VS = `#version 300 es
  in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;
  // shared with the photo studio, so a rug looks the same everywhere
  const YARN = `
  uniform sampler2D uMap; uniform vec2 uKnots; uniform vec3 uYarn[16]; uniform float uVintage, uFlat, uSeed;
  float h11(float n){ return fract(sin(n * 127.1) * 43758.5453); }
  float h21(vec2 q){ q = fract(q * vec2(123.34, 456.21)); q += dot(q, q + 45.32); return fract(q.x * q.y); }
  float vn(vec2 q){ vec2 i = floor(q), f = fract(q); f = f*f*(3.-2.*f); return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
  float fbm(vec2 q){ float a = .5, s = 0.; for(int i=0;i<4;i++){ s += a*vn(q); q = q*2.03 + 7.7; a *= .5; } return s; }
  vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
  vec3 yarnAt(vec2 k){ k = clamp(k, vec2(0), uKnots - 1.); float r = floor(texelFetch(uMap, ivec2(k), 0).r * 15. + .5); return lin(uYarn[int(r)]); }
  // colour of the rug at uv (0..1), linear light; detail = pixels per knot
  vec3 rugColor(vec2 uv, float detail){
    vec2 g = uv * uKnots, k = floor(g), f = fract(g);
    // pile leans over its neighbour, so knot edges are never ruler straight
    vec2 j = (vec2(h21(k + uSeed), h21(k.yx + 3.1 + uSeed)) - .5) * .35 * (1. - uFlat);
    vec2 kk = floor(g + j);
    vec3 c = yarnAt(kk);
    float asp = uKnots.y / uKnots.x;
    // abrash: each dye lot runs across the rug in slightly different strength
    float ab = vn(vec2(uSeed * 1.7, uv.y * 22. * asp / 1.5)) * .6 + vn(vec2(uSeed * 3.1, uv.y * 70. * asp / 1.5)) * .4 - .5;
    c *= 1. + ab * (.20 + uVintage * .35);
    c *= .90 + .20 * h21(kk * 1.13 + uSeed);                                   // knot to knot
    c *= .93 + .14 * fbm(uv * vec2(6., 6. * asp) + uSeed);                     // brushed nap
    vec3 grey = vec3(dot(c, vec3(.3, .55, .15)));
    c = mix(c, grey * vec3(1.05, 1., .93), .08);
    if (uVintage > .01) {
      float w = fbm(uv * vec2(5., 5. * asp) + uSeed * 2.3) * .62 + fbm(uv * vec2(26., 9. * asp) + 4.) * .38;
      float scr = smoothstep(.52, .86, vn(vec2(uv.x * 34., uv.y * uKnots.y * .5)) ) * .5 + h21(kk + 9.) * .5;
      float t = smoothstep(.60 - uVintage * .26, .74 - uVintage * .12, w + (scr - .5) * .22);
      c = mix(c, grey, .30 + uVintage * .3); c = mix(c, lin(vec3(.80, .765, .70)) * (.82 + .3 * h21(kk + 1.)), t * (.42 + uVintage * .45));
      c = mix(c, lin(vec3(.80, .765, .70)), .10 * uVintage);
    }
    // the knot itself, only when it is big enough to see
    float s = smoothstep(1.2, 5., detail);
    if (uFlat > .5) {                                                          // flat weave: ribs of weft
      float rib = sin((g.y * 1.0) * 6.28318) * .5 + .5, tw = sin((g.x + floor(g.y) * .5) * 6.28318) * .5 + .5;
      c *= mix(1., .70 + .36 * pow(rib, .6) + .08 * tw, s) ;
    } else {
      vec2 q = f - .5; float hump = 1. - smoothstep(.15, .72, length(q * vec2(1.05, .95)));
      float lit = .74 + .44 * hump + (.5 - f.y) * .16 + (f.x - .5) * .06;
      float fibre = .92 + .16 * vn(g * vec2(9., 5.) + k * 3.7);
      c *= mix(1., lit * fibre, s);
    }
    return c;
  }`;
  const FS = `#version 300 es
  precision highp float; out vec4 o; uniform vec4 uRect; uniform vec2 uOut; uniform float uSS, uHem, uFringe; ${YARN}
  void main(){
    vec2 px = vec2(gl_FragCoord.x, uOut.y - gl_FragCoord.y);
    vec3 sum = vec3(0.); float al = 0.; float n = uSS;
    vec2 span = uRect.zw - uRect.xy; float det = uOut.x / (span.x * uKnots.x);
    for (float j = 0.; j < n; j++) for (float i = 0.; i < n; i++) {
      vec2 uv = uRect.xy + span * ((px + (vec2(i, j) + .5) / n - .5) / uOut);
      vec3 c; float a = 1.;
      vec2 v = uv; float F = uFringe;                                          // fringe takes the first and last F of the height
      if (F > 0.) v.y = (uv.y - F) / (1. - 2. * F);
      if (v.x < 0. || v.x > 1.) { a = 0.; c = vec3(0.); }
      else if (v.y < 0. || v.y > 1.) {
        float d = (v.y < 0. ? -v.y : v.y - 1.) * (1. - 2. * F) / F, nT = floor(uKnots.x / 7.), t = v.x * nT, id = floor(t);
        float sway = (h11(id + uSeed) - .5) * .7 * d * d, x = fract(t) - .5 - sway * .5, wid = mix(.40, .27, smoothstep(0., .3, d)) + .06 * sin(d * 14. + id);
        float len = .80 + .2 * h11(id * 1.7 + 3.);
        a = (d < .10 ? 1. : (abs(x) < wid && d < len ? 1. : 0.));
        c = lin(vec3(.86, .81, .71)) * (.72 + .34 * (1. - abs(x) * 2.)) * (.88 + .2 * h21(vec2(id, floor(d * 26.))));
        if (d < .10) c *= .82 + .2 * step(.5, fract(d * 30.));
      } else {
        c = rugColor(v, det);
        vec2 e = min(v, 1. - v) * uKnots;                                      // bound edge
        float ed = min(e.x, F > 0. ? 99. : e.y); if (ed < 3.) c = mix(c, lin(uYarn[3]) * .62, uHem) * (.8 + .3 * sin((e.x < e.y ? v.y * uKnots.y : v.x * uKnots.x) * 2.1));
      }
      sum += c * a; al += a;
    }
    float N = n * n; vec3 c = al > 0. ? sum / al : vec3(0.);
    c = pow(c, vec3(1. / 2.2)); o = vec4(c * (al / N), al / N);
  }`;
  let gl, cv, prog, loc, tex = new Map(), lost = false;
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
  function compile(g, vs, fs) {
    const p = g.createProgram(); [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]].forEach(([t, s]) => { const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(h)); g.attachShader(p, h); });
    g.bindAttribLocation(p, 0, 'p'); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p)); return p;
  }
  function setup() {
    if (gl && !lost) return true;
    cv = document.createElement('canvas'); gl = cv.getContext('webgl2', { premultipliedAlpha: true, preserveDrawingBuffer: true, alpha: true }); if (!gl) return false;
    lost = false; tex = new Map(); cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; });
    prog = compile(gl, VS, FS); loc = (n) => gl.getUniformLocation(prog, n);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    return true;
  }
  // m: { id, w, h, src } where src is an <img> (grey = role × 16) or a Uint8Array of roles
  function mapTexture(g, m) {
    const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_ALIGNMENT, 1); g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL, g.NONE);
    if (m.src instanceof Uint8Array) { const d = new Uint8Array(m.src.length); for (let i = 0; i < d.length; i++) d[i] = m.src[i] * 17; g.texImage2D(g.TEXTURE_2D, 0, g.R8, m.w, m.h, 0, g.RED, g.UNSIGNED_BYTE, d); } else g.texImage2D(g.TEXTURE_2D, 0, g.R8, g.RED, g.UNSIGNED_BYTE, m.src);
    for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.NEAREST], [g.TEXTURE_MAG_FILTER, g.NEAREST], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v);
    return t;
  }
  function uniforms(g, L, m, o) {
    g.uniform2f(L('uKnots'), m.w, m.h); g.uniform3fv(L('uYarn[0]'), new Float32Array(o.yarns.flatMap(hex)));
    g.uniform1f(L('uVintage'), o.vintage || 0); g.uniform1f(L('uFlat'), o.flat ? 1 : 0); g.uniform1f(L('uSeed'), (o.seed || 1) % 97);
  }
  function draw(out, m, o) {
    if (!setup()) return false;
    const w = out.width, h = out.height; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    gl.viewport(0, 0, w, h); gl.useProgram(prog);
    if (!tex.has(m.id)) { if (tex.size > 24) { const k = tex.keys().next().value; gl.deleteTexture(tex.get(k)); tex.delete(k); } tex.set(m.id, mapTexture(gl, m)); }
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex.get(m.id)); gl.uniform1i(loc('uMap'), 0);
    uniforms(gl, loc, m, o);
    const r = o.rect || [0, 0, 1, 1]; gl.uniform4f(loc('uRect'), r[0], r[1], r[2], r[3]); gl.uniform2f(loc('uOut'), w, h);
    const det = w / ((r[2] - r[0]) * m.w); gl.uniform1f(loc('uSS'), det >= 4 ? 2 : det >= 2 ? 3 : det >= 1 ? 4 : 6);
    gl.uniform1f(loc('uHem'), o.hem === false ? 0 : 1); gl.uniform1f(loc('uFringe'), o.fringe || 0);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
    const c = out.getContext('2d'); c.clearRect(0, 0, w, h); c.drawImage(cv, 0, 0);
    return true;
  }
  global.Weaver = { draw, mapTexture, uniforms, compile, YARN, VS, hex, ready: setup };
})(window);
