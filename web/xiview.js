// Swapsmith character viewer: reads FINAL FANTASY XI's own model files from your game folder (desktop app only)
// and draws your character in a look. Nothing from the game is shipped with Swapsmith.
//
// What's in a model DAT: a chain of chunks, each with a 4-letter name, a type and a length.
//   type 41 = skeleton, 42 = mesh, 32 = texture. Gear lives in one file per race, slot and model number.
'use strict';
(function () {
  const XI = {};

  // ---------- where things are ----------
  // file numbers of each race's first model per slot; a model number is added to these (models 0-255)
  // Models past 255 were added in later updates, in blocks further along; each block lists head, body, hands, legs, feet.
  XI.RACES = {
    // Tarutaru: male and female share their gear models; the faces differ
    tarutaru_m: {
      label: 'Tarutaru ♂',
      skel: 19776,
      motions: 22376, // unarmed motions; the first frame of cm01 is a relaxed stand, arms down
      face: 19784, // 16 faces: 1A 1B 2A 2B … 8A 8B
      blocks: [
        { from: 0, n: 256, head: 19816, body: 20072, hands: 20328, legs: 20584, feet: 20840 },
        { from: 256, n: 64, head: 65115, body: 65179, hands: 65243, legs: 65307, feet: 65371 },
        { from: 320, n: 256, head: 77391, body: 77647, hands: 77903, legs: 78159, feet: 78415 },
        { from: 576, n: 32, head: 99427, body: 99459, hands: 99491, legs: 99523, feet: 99555 },
        { from: 608, n: 64, head: 104242, body: 104306, hands: 104370, legs: 104434, feet: 104498 }
      ]
    }
  };
  XI.SLOTS = ['head', 'body', 'hands', 'legs', 'feet'];
  XI.FACES = ['1A', '1B', '2A', '2B', '3A', '3B', '4A', '4B', '5A', '5B', '6A', '6B', '7A', '7B', '8A', '8B'];
  // the file number for a race's model in a slot, or null if it's past what's mapped
  XI.fileFor = function (race, slot, model) {
    const R = XI.RACES[race];
    if (slot === 'face') return R.face + model;
    const b = R.blocks.find(b => model >= b.from && model < b.from + b.n);
    return b ? b[slot] + model - b.from : null;
  };

  // the game's index: file number -> ROM folder path. VTABLE says which ROM set has it, FTABLE says where.
  XI.index = async function (readBytes) {
    const map = new Map();
    for (let r = 1; r <= 9; r++) {
      const dir = r === 1 ? '' : 'ROM' + r + '/';
      let v, f;
      try {
        v = await readBytes(dir + 'VTABLE' + (r === 1 ? '' : r) + '.DAT');
        f = await readBytes(dir + 'FTABLE' + (r === 1 ? '' : r) + '.DAT');
      } catch (e) {
        continue;
      }
      const fv = new DataView(f.buffer, f.byteOffset, f.byteLength);
      for (let i = 0; i < v.length; i++)
        if (v[i] === r) {
          const x = fv.getUint16(i * 2, true);
          map.set(i, (r === 1 ? 'ROM' : 'ROM' + r) + '/' + (x >> 7) + '/' + (x & 0x7f) + '.DAT');
        }
    }
    return map;
  };

  // ---------- chunks ----------
  XI.chunks = function (u8) {
    const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength),
      out = [];
    let o = 0;
    while (o + 16 <= u8.length) {
      const v = dv.getUint32(o + 4, true),
        type = v & 0x7f,
        len = ((v >> 7) & 0x7ffff) * 16;
      if (len < 16) break;
      out.push({ name: String.fromCharCode(...u8.subarray(o, o + 4)), type, body: u8.subarray(o + 16, o + len) });
      o += len;
    }
    return out;
  };

  // ---------- skeleton ----------
  // per bone: parent (1 byte), 1 byte, rotation quaternion x y z w, position x y z. World = parent world × local.
  function quatMat(x, y, z, w, t) {
    return [
      1 - 2 * (y * y + z * z),
      2 * (x * y + z * w),
      2 * (x * z - y * w),
      0,
      2 * (x * y - z * w),
      1 - 2 * (x * x + z * z),
      2 * (y * z + x * w),
      0,
      2 * (x * z + y * w),
      2 * (y * z - x * w),
      1 - 2 * (x * x + y * y),
      0,
      t[0],
      t[1],
      t[2],
      1
    ]; // column-major
  }
  function mul(a, b) {
    const r = new Array(16);
    for (let c = 0; c < 4; c++)
      for (let rr = 0; rr < 4; rr++) {
        let s = 0;
        for (let k = 0; k < 4; k++) s += a[k * 4 + rr] * b[c * 4 + k];
        r[c * 4 + rr] = s;
      }
    return r;
  }
  // a motion (chunk type 43) at one frame: per bone, a rotation and a move. Header: ?, element count, frame count,
  // speed; then per element (84 bytes): bone, rotation x y z w and move x y z and scale x y z, each as
  // (index into the frame data, or 0 for "use the constant", or negative for "not animated") plus the constant.
  XI.motion = function (body, frame) {
    const dv = new DataView(body.buffer, body.byteOffset, body.byteLength),
      n = dv.getUint16(2, true),
      out = {};
    frame = frame || 0;
    for (let e = 0; e < n; e++) {
      const o = 10 + e * 84,
        bone = dv.getUint32(o, true),
        get = (ix, c) => (ix < 0 ? null : ix === 0 ? c : dv.getFloat32(10 + (ix + frame) * 4, true));
      if (dv.getInt32(o + 4, true) < 0) continue;
      const q = [0, 1, 2, 3].map(k => get(dv.getInt32(o + 4 + k * 4, true), dv.getFloat32(o + 20 + k * 4, true)));
      const t = [0, 1, 2].map(k => get(dv.getInt32(o + 36 + k * 4, true), dv.getFloat32(o + 48 + k * 4, true)) || 0);
      const sc = [0, 1, 2].map(k => get(dv.getInt32(o + 60 + k * 4, true), dv.getFloat32(o + 72 + k * 4, true)));
      out[bone] = { q, t, s: sc.map(x => (x == null || !isFinite(x) ? 1 : x)) };
    }
    return out;
  };
  const qmul = (a, b) => [
    a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
    a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
    a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
    a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]
  ];
  // the skeleton, posed by a motion if given (its rotation is applied after each bone's own: bone × motion)
  XI.skeleton = function (body, pose) {
    const dv = new DataView(body.buffer, body.byteOffset, body.byteLength),
      n = dv.getUint16(2, true),
      bones = [];
    for (let i = 0; i < n; i++) {
      const o = 4 + i * 30,
        p = body[o];
      let q = [0, 1, 2, 3].map(k => dv.getFloat32(o + 2 + k * 4, true)),
        t = [0, 1, 2].map(k => dv.getFloat32(o + 18 + k * 4, true));
      const m = pose && pose[i];
      if (m) {
        q = qmul(m.q, q); // the motion's turn after the bone's own
        t = t.map((x, k) => x + m.t[k]);
      }
      const L = quatMat(q[0], q[1], q[2], q[3], t);
      if (m && m.s) for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) L[c * 4 + r] *= m.s[c]; // scale (fists curl the fingers)
      bones.push(i === 0 ? L : mul(bones[p], L));
    }
    return bones;
  };
  const xf = (m, p) => [
    m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12],
    m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13],
    m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]
  ];

  // ---------- mesh ----------
  // header (16-bit words): [1] flags (0x80: bone refs index the mesh's bone list, else skeleton bones directly),
  // [2] 1 = this is one half, draw it again mirrored. Then (offset in words, count) pairs: draw commands,
  // bone list, vertex counts (1-bone, 2-bone), bone refs (2 per vertex), vertex floats.
  // A bone ref: bits 0-6 bone, 7-13 the mirrored side's bone, 14-15 the axis to flip for the mirror copy.
  XI.mesh = function (body) {
    const dv = new DataView(body.buffer, body.byteOffset, body.byteLength),
      W = i => dv.getUint16(i * 2, true),
      F = byteOff => dv.getFloat32(byteOff, true);
    const sec = i => [W(i) | (W(i + 1) << 16), W(i + 2)];
    const flags = W(1),
      halves = (W(2) & 0xff) === 1,
      table = !!(flags & 0x80),
      cloth = !!(flags & 1), // no normals stored
      occlude = flags >> 8; // what this piece hides on others (a helmet hides hair, a sleeve the wrist…)
    const [cmdOff, cmdN] = sec(3),
      [boneOff, boneN] = sec(6),
      [cntOff] = sec(9),
      [refOff] = sec(12),
      [vtxOff] = sec(15);
    const bones = [];
    for (let i = 0; i < boneN; i++) bones.push(W(boneOff + i));
    const n1 = W(cntOff),
      n2 = W(cntOff + 1),
      refs = [],
      verts = [];
    for (let i = 0; i < n1 + n2; i++) refs.push([W(refOff + 2 * i), W(refOff + 2 * i + 1)]);
    let o = vtxOff * 2;
    for (let i = 0; i < n1; i++, o += cloth ? 12 : 24)
      verts.push({ p1: [F(o), F(o + 4), F(o + 8)], n1: cloth ? null : [F(o + 12), F(o + 16), F(o + 20)] });
    // two-bone vertices: each position is already multiplied by its weight; the weights only scale the bones' moves
    for (let i = 0; i < n2; i++, o += cloth ? 32 : 56)
      verts.push({
        p1: [F(o), F(o + 8), F(o + 16)],
        p2: [F(o + 4), F(o + 12), F(o + 20)],
        w1: F(o + 24),
        w2: F(o + 28),
        n1: cloth ? null : [F(o + 32), F(o + 40), F(o + 48)],
        n2: cloth ? null : [F(o + 36), F(o + 44), F(o + 52)]
      });
    // draw commands: 0x8010 material, 0x8000 texture name, 0x0054 triangle list, 0x5453 triangle strip, 0xFFFF end
    const tris = [];
    let i = cmdOff,
      tex = '',
      part = 0;
    const end = cmdOff + cmdN,
      uvAt = w => [F(w * 2), F(w * 2 + 4)]; // a UV pair is two floats: 4 words
    while (i < end) {
      const c = W(i);
      if (c === 0x8010) {
        // material; its 8th word's high byte is the display type: what kind of part this is (hair, face, wrist…)
        part = W(i + 7) >> 8;
        i += 23;
      } else if (c === 0x8000) {
        tex = String.fromCharCode(...body.subarray((i + 1) * 2, (i + 9) * 2));
        i += 9;
      } else if (c === 0x0054) {
        const n = W(i + 1);
        i += 2;
        for (let t = 0; t < n; t++, i += 15)
          tris.push({
            tex,
            part,
            v: [W(i), W(i + 1), W(i + 2)],
            uv: [...uvAt(i + 3), ...uvAt(i + 7), ...uvAt(i + 11)]
          });
      } else if (c === 0x5453) {
        const n = W(i + 1);
        i += 2;
        let a = W(i),
          b = W(i + 1),
          cc = W(i + 2),
          ua = uvAt(i + 3),
          ub = uvAt(i + 7),
          uc = uvAt(i + 11);
        tris.push({ tex, part, v: [a, b, cc], uv: [...ua, ...ub, ...uc] });
        i += 15;
        for (let t = 1; t < n; t++, i += 5) {
          const d = W(i),
            ud = uvAt(i + 1);
          [a, b, cc, ua, ub, uc] = [b, cc, d, ub, uc, ud];
          tris.push(
            t % 2
              ? { tex, part, v: [b, a, cc], uv: [...ub, ...ua, ...uc] }
              : { tex, part, v: [a, b, cc], uv: [...ua, ...ub, ...uc] }
          );
        }
      } else if (c === 0x0043) {
        i += 2 + 5 * W(i + 1); // untextured triangles (a colour each): not drawn
      } else if (c === 0x4353) {
        i += 2 + 5 + (W(i + 1) - 1); // untextured strip: not drawn
      } else break; // 0xFFFF, or something not understood yet
    }
    return { flags, halves, table, occlude, bones, refs, verts, tris };
  };

  // vertex positions for a mesh on a skeleton (the mirror copy uses the other side's bones, flipped)
  // positions and normals for a mesh on a skeleton (the mirror copy uses the other side's bones, flipped)
  function place(M, skel, mirror) {
    // a point on a bone: rotated (and scaled) by it, plus w times the bone's position
    const pt = (ref, p, nrm, w) => {
      let b = ref & 0x7f;
      const mb = (ref >> 7) & 0x7f,
        ax = ref >> 14;
      p = p.slice();
      nrm = nrm ? nrm.slice() : null;
      if (mirror) {
        b = mb;
        if (ax) {
          p[ax - 1] = -p[ax - 1];
          if (nrm) nrm[ax - 1] = -nrm[ax - 1];
        }
      }
      const m = skel[M.table ? M.bones[b] : b];
      if (!m) return [p, nrm];
      return [
        [
          m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + w * m[12],
          m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + w * m[13],
          m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + w * m[14]
        ],
        nrm && [
          m[0] * nrm[0] + m[4] * nrm[1] + m[8] * nrm[2],
          m[1] * nrm[0] + m[5] * nrm[1] + m[9] * nrm[2],
          m[2] * nrm[0] + m[6] * nrm[1] + m[10] * nrm[2]
        ]
      ];
    };
    const pos = [],
      nor = [];
    M.verts.forEach((v, k) => {
      const [r1, r2] = M.refs[k];
      if (!v.p2) {
        const [p, n] = pt(r1, v.p1, v.n1, 1);
        pos.push(p);
        nor.push(n);
        return;
      }
      const [a, na] = pt(r1, v.p1, v.n1, v.w1),
        [c, nc] = pt(r2, v.p2, v.n2, v.w2);
      pos.push([0, 1, 2].map(j => a[j] + c[j]));
      nor.push(na && nc ? [0, 1, 2].map(j => v.w1 * na[j] + v.w2 * nc[j]) : null);
    });
    return { pos, nor };
  }

  // ---------- textures ----------
  // 0xA1: DXT. Name (16 chars), a bitmap header (width, height), FourCC reversed ("3TXD"), size, then the blocks.
  // 0x91 / 0x01: 256-colour palette (BGRA) and one byte per pixel.
  function rgb565(c) {
    return [(((c >> 11) & 31) * 255) / 31, (((c >> 5) & 63) * 255) / 63, ((c & 31) * 255) / 31];
  }
  function dxt(u8, o, w, h, kind) {
    const out = new Uint8Array(w * h * 4),
      dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    const bs = kind === 1 ? 8 : 16;
    for (let by = 0; by < h / 4; by++)
      for (let bx = 0; bx < w / 4; bx++, o += bs) {
        const co = kind === 1 ? o : o + 8,
          c0 = dv.getUint16(co, true),
          c1 = dv.getUint16(co + 2, true),
          bits = dv.getUint32(co + 4, true);
        const a = rgb565(c0),
          b = rgb565(c1),
          pal = [a, b];
        if (c0 > c1 || kind !== 1) {
          pal.push(
            a.map((x, k) => (2 * x + b[k]) / 3),
            a.map((x, k) => (x + 2 * b[k]) / 3)
          );
        } else
          pal.push(
            a.map((x, k) => (x + b[k]) / 2),
            [0, 0, 0, 0]
          );
        for (let py = 0; py < 4; py++)
          for (let px = 0; px < 4; px++) {
            const k = py * 4 + px,
              col = pal[(bits >> (2 * k)) & 3],
              x = bx * 4 + px,
              y = by * 4 + py,
              d = (y * w + x) * 4;
            out[d] = col[0];
            out[d + 1] = col[1];
            out[d + 2] = col[2];
            if (kind === 1) out[d + 3] = col.length === 4 ? 0 : 255;
            else {
              const ab = u8[o + (k >> 1)],
                al = k & 1 ? ab >> 4 : ab & 15;
              out[d + 3] = al * 17;
            }
          }
      }
    return out;
  }
  XI.texture = function (body) {
    const dv = new DataView(body.buffer, body.byteOffset, body.byteLength),
      kind = body[0],
      name = String.fromCharCode(...body.subarray(1, 17)),
      w = dv.getInt32(21, true),
      h = Math.abs(dv.getInt32(25, true));
    if ((kind & 0xf0) === 0xa0) {
      const cc = String.fromCharCode(...body.subarray(57, 61))
        .split('')
        .reverse()
        .join('');
      const k = cc === 'DXT1' ? 1 : cc === 'DXT5' ? 5 : 3;
      return { name, w, h, rgba: dxt(body, 69, w, h, k), alpha: k !== 1 };
    }
    // palette images
    const pal = 57,
      px = pal + 1024,
      rgba = new Uint8Array(w * h * 4);
    for (let i = 0; i < w * h; i++) {
      const c = body[px + i] * 4;
      rgba[i * 4] = body[pal + c + 2];
      rgba[i * 4 + 1] = body[pal + c + 1];
      rgba[i * 4 + 2] = body[pal + c];
      rgba[i * 4 + 3] = Math.min(255, body[pal + c + 3] * 2);
    }
    return { name, w, h, rgba, alpha: true };
  };

  // ---------- a whole character: triangles grouped by texture ----------
  // Each mesh says what it hides on the others (its occlude type), and each part says what kind of part it is
  // (its display type), so a helmet hides the hair under it and long sleeves hide the wrists, as in game.
  // display type: 1-3 hair, 4 face, 5 wrist, 6 pants, 7 shins.
  function hidden(type, occl) {
    const has = (...k) => k.some(x => occl.has(x));
    if (type === 1) return has(2, 3, 4, 5, 6);
    if (type === 2 || type === 3) return has(4, 5, 6);
    if (type === 4) return has(5);
    if (type === 5) return has(0x12);
    if (type === 6) return has(0x32);
    if (type === 7) return has(0x22);
    return false;
  }
  XI.build = (files, skel) => XI.place(XI.read(files), skel);
  XI.read = function (files) {
    const groups = new Map(),
      textures = new Map(),
      meshes = [];
    for (const u8 of files) {
      if (!u8) continue;
      for (const c of XI.chunks(u8)) {
        if (c.type === 32) {
          try {
            const t = XI.texture(c.body);
            textures.set(t.name, t);
          } catch (e) {}
        }
        if (c.type === 42)
          try {
            meshes.push(XI.mesh(c.body));
          } catch (e) {}
      }
    }
    const occl = new Set(meshes.map(M => M.occlude));
    return { groups, textures, meshes, occl };
  };
  XI.place = function (built, skel) {
    const { groups, meshes, occl } = built;
    groups.clear();
    for (const M of meshes)
      for (const mirror of M.halves ? [false, true] : [false]) {
        const { pos: P, nor: N } = place(M, skel, mirror);
        for (const t of M.tris) {
          if (t.v.some(k => !P[k])) continue;
          if (hidden(t.part, occl)) continue;
          if (!groups.has(t.tex)) groups.set(t.tex, { pos: [], nor: [], uv: [] });
          const g = groups.get(t.tex),
            order = mirror ? [0, 2, 1] : [0, 1, 2];
          // cloth has no normals: use the triangle's own
          let flat = null;
          if (t.v.some(k => !N[k])) {
            const [a, b, c] = order.map(k => P[t.v[k]]),
              u = [0, 1, 2].map(j => b[j] - a[j]),
              w = [0, 1, 2].map(j => c[j] - a[j]);
            flat = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
          }
          for (const k of order) {
            g.pos.push(...P[t.v[k]]);
            g.nor.push(...(N[t.v[k]] || flat));
            g.uv.push(t.uv[k * 2], t.uv[k * 2 + 1]);
          }
        }
      }
    return built;
  };

  // ---------- drawing (plain WebGL, no libraries) ----------
  XI.Viewer = function (canvas) {
    const gl = canvas.getContext('webgl', { antialias: true, premultipliedAlpha: false });
    if (!gl) throw new Error('This window can’t draw 3D (WebGL is off).');
    const sh = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    };
    const prog = gl.createProgram();
    gl.attachShader(
      prog,
      sh(
        gl.VERTEX_SHADER,
        `attribute vec3 p; attribute vec3 n; attribute vec2 t; uniform mat4 mvp; uniform mat4 rot; varying vec2 vt; varying float l;
         void main(){ gl_Position = mvp * vec4(p, 1.0); vt = t; vec3 nn = normalize((rot * vec4(n, 0.0)).xyz);
           l = 0.86 + 0.22 * max(dot(nn, normalize(vec3(0.2, 0.6, 0.8))), 0.0) + 0.06 * max(dot(nn, vec3(0.0, 0.0, 1.0)), 0.0); }`
      )
    );
    gl.attachShader(
      prog,
      sh(
        gl.FRAGMENT_SHADER,
        `precision mediump float; varying vec2 vt; varying float l; uniform sampler2D tex; uniform float hasTex;
         void main(){ vec4 c = hasTex > 0.5 ? texture2D(tex, vt) : vec4(0.8, 0.78, 0.7, 1.0); if (c.a < 0.25) discard;
           gl_FragColor = vec4(min(c.rgb * l * 1.3, vec3(1.0)), 1.0); }`
      )
    );
    gl.linkProgram(prog);
    gl.useProgram(prog);
    const loc = {
      p: gl.getAttribLocation(prog, 'p'),
      n: gl.getAttribLocation(prog, 'n'),
      t: gl.getAttribLocation(prog, 't')
    };
    const U = k => gl.getUniformLocation(prog, k);
    let draws = [],
      center = [0, 0, 0],
      radius = 1,
      yaw = 1.5 * Math.PI, // start facing you
      pitch = 0.1,
      dist = 3.0;
    const self = this;
    this.set = function (built) {
      draws.forEach(d => (gl.deleteBuffer(d.b), d.tex && gl.deleteTexture(d.tex)));
      draws = [];
      const all = [];
      for (const [name, g] of built.groups) {
        const nv = g.pos.length / 3,
          data = new Float32Array(nv * 8);
        for (let i = 0; i < nv; i += 3) {
          const a = g.pos.slice(i * 3, i * 3 + 3),
            b = g.pos.slice(i * 3 + 3, i * 3 + 6),
            c = g.pos.slice(i * 3 + 6, i * 3 + 9);
          const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
            v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const fn = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
          for (let k = 0; k < 3; k++) {
            const o = (i + k) * 8;
            // the model's own (smooth) normals; the flat face normal only if a vertex has none
            let n = g.nor ? g.nor.slice((i + k) * 3, (i + k) * 3 + 3) : fn;
            const ln = Math.hypot(...n) || 1;
            data.set(g.pos.slice((i + k) * 3, (i + k) * 3 + 3), o);
            data.set([n[0] / ln, n[1] / ln, n[2] / ln], o + 3);
            data.set([g.uv[(i + k) * 2], g.uv[(i + k) * 2 + 1]], o + 6);
          }
        }
        for (let i = 0; i < g.pos.length; i += 3) all.push(g.pos.slice(i, i + 3));
        const b = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, b);
        gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
        const t = built.textures.get(name);
        let tex = null;
        if (t) {
          tex = gl.createTexture();
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, t.w, t.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, t.rgba);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
        }
        draws.push({ b, n: nv, tex });
      }
      if (all.length) {
        const lo = [0, 1, 2].map(k => Math.min(...all.map(p => p[k]))),
          hi = [0, 1, 2].map(k => Math.max(...all.map(p => p[k])));
        center = lo.map((x, k) => (x + hi[k]) / 2);
        radius = Math.max(...hi.map((x, k) => x - lo[k])) / 2 || 1;
      }
      self.draw();
    };
    // camera: orbit around the model; the game's "up" is -Y
    function persp(f, a, n, fa) {
      const t = 1 / Math.tan(f / 2);
      return [t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (fa + n) / (n - fa), -1, 0, 0, (2 * fa * n) / (n - fa), 0];
    }
    function rotY(a) {
      const c = Math.cos(a),
        s = Math.sin(a);
      return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1];
    }
    function rotX(a) {
      const c = Math.cos(a),
        s = Math.sin(a);
      return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1];
    }
    const trans = (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1];
    const flipY = [1, 0, 0, 0, 0, -1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1];
    this.draw = function () {
      const w = canvas.clientWidth * devicePixelRatio,
        h = canvas.clientHeight * devicePixelRatio;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      const rot = mul(rotX(pitch), mul(rotY(yaw), flipY));
      const model = mul(rot, trans(-center[0], -center[1], -center[2]));
      const mvp = mul(persp(0.7, w / h || 1, 0.01, 50), mul(trans(0, 0, -dist * radius), model));
      gl.uniformMatrix4fv(U('mvp'), false, new Float32Array(mvp));
      gl.uniformMatrix4fv(U('rot'), false, new Float32Array(rot));
      for (const d of draws) {
        gl.bindBuffer(gl.ARRAY_BUFFER, d.b);
        gl.enableVertexAttribArray(loc.p);
        gl.vertexAttribPointer(loc.p, 3, gl.FLOAT, false, 32, 0);
        if (loc.n >= 0) {
          gl.enableVertexAttribArray(loc.n);
          gl.vertexAttribPointer(loc.n, 3, gl.FLOAT, false, 32, 12);
        }
        gl.enableVertexAttribArray(loc.t);
        gl.vertexAttribPointer(loc.t, 2, gl.FLOAT, false, 32, 24);
        gl.uniform1f(U('hasTex'), d.tex ? 1 : 0);
        if (d.tex) gl.bindTexture(gl.TEXTURE_2D, d.tex);
        gl.drawArrays(gl.TRIANGLES, 0, d.n);
      }
    };
    // drag to turn, wheel to zoom
    let drag = null;
    canvas.addEventListener('pointerdown', e => {
      drag = [e.clientX, e.clientY];
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', e => {
      if (!drag) return;
      yaw += (e.clientX - drag[0]) * 0.01;
      pitch = Math.max(-1.2, Math.min(1.2, pitch + (e.clientY - drag[1]) * 0.01));
      drag = [e.clientX, e.clientY];
      self.draw();
    });
    canvas.addEventListener('pointerup', () => (drag = null));
    canvas.addEventListener(
      'wheel',
      e => {
        e.preventDefault();
        dist = Math.max(1.2, Math.min(6, dist * (e.deltaY > 0 ? 1.1 : 0.9)));
        self.draw();
      },
      { passive: false }
    );
    this.turn = a => ((yaw += a), self.draw());
  };

  window.XI = XI;
})();
