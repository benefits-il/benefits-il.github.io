// The pictures and text are complete without this file. Scrolling adds a camera
// and a timeline, measured in sentences (0 is the first sentence of each scene).
(() => {
  "use strict";

  const book = document.querySelector("main");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  if (!book || !window.IntersectionObserver || !CSS.supports("overflow", "clip")) return;

  const clamp = x => Math.max(0, Math.min(1, x));
  function ease(from, to, value) {
    const t = clamp((value - from) / (to - from));
    return t * t * (3 - 2 * t);
  }
  const arc = t => 4 * t * (1 - t);

  function setOpacity(el, amount) {
    const value = String(Math.round(clamp(amount) * 1000) / 1000);
    if (el.style.opacity !== value) el.style.opacity = value;
  }

  // Percentages here belong to the moving piece, so a hop scales with its feet.
  function move(el, x = 0, y = 0, tilt = 0, scale = 1) {
    const transform = `translate3d(${x.toFixed(2)}%, ${y.toFixed(2)}%, 0) rotate(${tilt.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
    if (el.style.transform !== transform) el.style.transform = transform;
  }

  // Each actor has a separate paper pivot. The inner image remains free for taps.
  const cues = {
    cover({ actor }, t, pan, exit) {
      actor("hero", 1, 0, -12 * arc(exit), 6 * exit);
      actor("butterfly", 1, -110 * exit, -90 * exit, -26 * exit);
    },
    morning({ actor }, t) {
      const run = ease(.28, 1.32, t);
      const hug = ease(1.43, 1.62, t);
      const leave = ease(2.43, 2.62, t);
      const walk = ease(2.47, 4.6, t);
      actor("corn-little", 1 - hug, -12 * hug, 0, 5 * Math.sin(t * 5));
      actor("corn-parents-run", 1 - hug, -150 + 170 * run, -8 * Math.abs(Math.sin(run * 10)));
      actor("corn-family", hug - leave, 0, 0, 3 * Math.sin(t * 4), .92 + .08 * hug);
      actor("corn-walk", leave, -60 + 155 * walk, -10 * Math.abs(Math.sin(13 * walk)), 6 * Math.sin(walk * 13));
    },
    bluehouse({ actor }, t) {
      const jump = ease(.37, 1.13, t);
      const chase = ease(.6, 1.63, t);
      const peek = ease(1.33, 1.91, t);
      actor("corn-walk", 1, -38 * (1 - ease(-.6, .5, t)));
      actor("rooster", ease(.4, .65, t), -124 * (1 - jump), -52 * arc(jump), 14 * arc(jump));
      actor("dog", ease(.64, .89, t), -20 + 32 * chase, -11 * Math.abs(Math.sin(chase * 7)), 6 * chase);
      actor("window", peek, 0, 19 * (1 - peek), 6 * Math.sin(12 * peek));
    },
    garden({ actor }, t) {
      actor("man", 1, -36 * (1 - ease(-.64, .3, t)), 0, -8 * arc(ease(.52, 1.45, t)));
      actor("corn-relatives", 1, 0, -9 * arc(ease(.58, 1.27, t)), Math.sin(t * 4) * 3);
      actor("butterfly", 1, Math.sin(t * 2) * 72, Math.cos(t * 5) * 16, Math.sin(t * 5) * 18);
    },
    mouse({ actor }, t) {
      const gossip = ease(.29, 1, t);
      const out = ease(2.02, 2.98, t);
      const bounce = ease(2.6, 3.5, t);
      actor("pigs", 1, 150 * (1 - gossip + out), -4 * Math.abs(Math.sin((gossip + out) * 14)), -4 * gossip);
      actor("mouse", 1, 87 * bounce, 36 * (1 - ease(-.65, .19, t)) - 39 * arc(bounce), 8 * Math.sin(7 * bounce) + 5 * Math.sin(t * 2));
    },
    redbarn({ actor }, t) {
      const neigh = ease(.33, .94, t);
      const leave = ease(2.34, 3.38, t);
      actor("horse", neigh, 0, 3 * (1 - neigh), 2 * Math.sin(7 * t));
      actor("cat", 1, 41 * (1 - ease(-.8, .4, t)) + 5 * leave, 0, Math.sin(t * 4) * 5);
      actor("corn-walk", leave, 65 * (1 - leave), -24 * arc(leave), -12 * arc(leave));
    },
    chick({ actor }, t) {
      const hatch = ease(.37, .8, t);
      actor("egg", 1 - hatch, 0, -19 * arc(hatch), 13 * Math.sin(t * 17));
      actor("hen", hatch, 0, -5 * arc(hatch), -4 * Math.sin(3 * t), .9 + .1 * hatch);
    },
    tractor({ actor }, t) {
      const drive = ease(-.78, .03, t);
      const stop = ease(2.37, 3, t);
      actor("tractor", 1, -95 * (1 - drive) - 3 + 3 * Math.min(t, 2) - stop * 6, -1.2 * Math.sin(t * 15) * (1 - stop));
      actor("sheep-little", 1, 0, -8 * Math.sin(t * 9) * (1 - stop), 7 * Math.sin(t * 6));
      actor("corn-cat", stop, 47 * (1 - stop), -21 * arc(stop), 7 * arc(stop));
    },
    sheephome({ actor }, t) {
      const jump = ease(-.62, .42, t);
      const home = ease(.53, 1.68, t);
      const hug = ease(1.26, 1.63, t);
      actor("sheep-little", 1 - hug, -49 * (1 - jump) + 66 * home, -41 * arc(jump) - 18 * arc(home), 14 * arc(jump));
      actor("sheep-mum", hug, 18 * (1 - hug), 0, -3 * hug);
    },
    momo({ actor }, t) {
      const hush = ease(2.17, 2.87, t);
      actor("momo", 1 - hush, 18 * ease(.4, 2, t), 0, 4 * arc(ease(1.5, 2.5, t)));
      actor("momo-rest", hush);
      actor("butterfly", ease(-.1, .68, t), -25 * Math.sin(1.9 * t), 22 * Math.cos(2 * t) + 135 * hush, 15 * Math.sin(3 * t));
    },
    stories({ actor }, t) {
      const read = ease(.34, 1.27, t);
      actor("momo-book", 1 - read, 43 * (1 - read), 0, -6 * read);
      actor("teacher-new", read, 0, 6 * (1 - read));
    },
    mirror({ actor }, t) {
      const reflect = ease(1.27, 1.87, t);
      actor("corn-family", 1 - reflect, 0, 5 * (1 - ease(-.5, 1, t)));
      actor("frame", reflect, 0, 6 * (1 - reflect), 0, .94 + .06 * ease(1.3, 3.7, t));
    }
  };

  const scenes = Array.from(book.children, root => {
    const stage = root.querySelector(".theatre");
    const quiet = root.classList.contains("quiet");
    const lines = [...root.querySelectorAll(".words > *")];
    const pieces = new Map([...stage.querySelectorAll(".piece")].map(el => [el.classList[1], el]));
    const layers = [...stage.querySelectorAll(".land > img, .stars, .light")];
    return {
      root, stage, lines, layers, set: root.querySelector(".set"),
      quiet,
      actor(name, opacity, ...pose) {
        const el = pieces.get(name);
        el.classList.toggle("hidden", opacity < .35);
        if (quiet) {
          setOpacity(el, opacity);
          if (opacity) move(el, ...pose);
          return;
        }
        // By day characters pop up like paper figures, never as half seen ghosts.
        const pop = clamp((opacity - .42) / .16);
        setOpacity(el, pop);
        if (pop) move(el, pose[0], pose[1], pose[2], (pose[3] || 1) * (.72 + .28 * pop));
      }
    };
  });

  function draw(scene, distance) {
    const { root, stage, lines, layers, step, change, travel, quiet } = scene;
    const first = root.id === "cover";
    const last = root.id === "mirror";
    const enter = first ? 1 : clamp(distance / change);
    const exit = last ? 0 : clamp((distance - travel + change) / change);
    const pan = clamp(distance / travel) - .5;
    const t = (distance - change) / step;
    const live = enter >= .5 && exit < .5;
    root.classList.toggle("live", live);
    // By day the next scene slides up over the last one like a sheet of paper.
    // The quiet scenes melt in softly.
    if (quiet || first) setOpacity(stage, ease(0, .88, enter));
    else {
      setOpacity(stage, enter ? 1 : 0);
      const down = enter < 1 ? `translate3d(0,${((1 - ease(0, .92, enter)) * 101).toFixed(2)}%,0)` : "none";
      if (stage.style.transform !== down) stage.style.transform = down;
    }
    if (!enter) return;

    // Rise on the sightline above the scenery. Adjacent sentences never overlap.
    lines.forEach((line, i) => {
      const offset = t - i;
      const fade = quiet ? .21 : .13;
      const visible = (i ? ease(-.5, -.5 + fade, offset) : ease(.46, .82, enter))
        * (i === lines.length - 1 ? 1 - ease(.07, .45, exit) : 1 - ease(.5 - fade, .5, offset));
      setOpacity(line, visible);
      if (visible) {
        const y = Math.max(-.5, Math.min(.5, offset));
        line.style.transform = `translate3d(0,${-y * (quiet ? 6 : 9)}svh,0)`;
      }
    });
    if (first) {
      const title = stage.querySelector(".heading");
      setOpacity(title, 1 - ease(0, .45, exit));
      move(title, 0, -32 * exit);
    }

    // Track the camera across the strips. Objects nearest the reader travel furthest.
    const lift = 1 - ease(0, .9, enter);
    const drift = first ? exit : pan * (quiet ? .45 : 1);
    for (const el of layers) {
      const side = el.classList.contains("east") ? 1 : -1;
      switch (el.classList[0]) {
        case "cloud": move(el, side * drift * 25, -15 * drift); break;
        case "sun": move(el, drift * 17, drift * (root.id === "sheephome" ? 59 : -29), drift * 32); break;
        case "moon": move(el, -12 * drift, -39 * drift, drift * -12); break;
        case "stars": move(el, 0, -6 * drift); break;
        case "light": move(el, 9 * drift); break;
        case "far": move(el, -5 * drift, lift * 23 - 5 * drift); break;
        case "near": move(el, -10 * drift, lift * 48); break;
        case "bricks": move(el, -7 * drift, lift * 15); break;
        case "stalks": move(el, side * drift * 9, lift * 43 - 7 * drift); break;
        case "flowers": move(el, side * drift * 14, lift * 76 - 15 * drift); break;
      }
    }
    move(scene.set, 0, lift * (quiet ? 8 : 29) - exit * (quiet ? 1 : 6));
    cues[root.id](scene, t, pan, exit);
  }

  let frame = 0;
  const visible = new Set();
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const scene = scenes.find(item => item.root === entry.target);
      if (entry.isIntersecting) visible.add(scene);
      else {
        visible.delete(scene);
        scene.root.classList.remove("live");
      }
    }
    requestDraw();
  });

  function paint() {
    frame = 0;
    if (!book.classList.contains("playing")) return;
    // Read layout once before writing any transforms.
    const positions = Array.from(visible, scene => [scene, -scene.root.getBoundingClientRect().top]);
    for (const [scene, distance] of positions) draw(scene, distance);
  }

  function requestDraw() {
    if (!frame && visible.size) frame = requestAnimationFrame(paint);
  }

  let lastWidth, lastHeight;
  function layout() {
    lastWidth = innerWidth;
    lastHeight = innerHeight;
    observer.disconnect();
    visible.clear();
    book.classList.remove("playing");
    for (const el of book.querySelectorAll("[style]")) {
      el.style.removeProperty("transform");
      el.style.removeProperty("opacity");
    }
    for (const animation of book.getAnimations({ subtree: true })) animation.cancel();
    const height = scenes[0].stage.offsetHeight;
    // The letters are as big as they can be. Only a long sentence shrinks, to stay above the scenery.
    const biggest = parseFloat(getComputedStyle(scenes[1].root).fontSize);
    for (const line of scenes.flatMap(scene => scene.lines)) {
      line.style.removeProperty("font-size");
      for (let size = biggest; line.offsetHeight > height * .385 && size > 24; ) line.style.fontSize = --size + "px";
    }
    // Very short screens and enlarged text get a normal, freely scrolling book.
    if (reduced.matches || height < 500 || height > innerHeight + 2 ||
        scenes.some(scene => scene.lines.some(line => line.offsetHeight > height * .42))) return;

    const change = Math.round(height * .64);
    for (const scene of scenes) {
      const { root, lines, quiet } = scene;
      const step = Math.round(height * (quiet ? .89 : .68));
      const travel = (lines.length - 1) * step + (root.id === "mirror" ? change : 2 * change);
      scene.step = step;
      scene.change = change;
      scene.travel = lines.length ? travel : change;
      root.style.setProperty("--change", change + "px");
      root.style.setProperty("--step", step + "px");
      root.style.setProperty("--travel", scene.travel + "px");
    }
    book.classList.add("playing");
    for (const scene of scenes) {
      observer.observe(scene.root);
      const box = scene.root.getBoundingClientRect();
      if (box.bottom >= 0 && box.top <= innerHeight) visible.add(scene);
    }
    paint();
  }

  // Tap the paper itself. Tiny springs finish on their own, even at rest.
  function scatterStars(piece) {
    piece.querySelectorAll(":scope > .burst").forEach(star => star.remove());
    for (const [x, y] of [[-5,-3], [-3,-5], [0,-6], [3,-5], [5,-3]]) {
      const star = document.createElement("i");
      star.className = "burst";
      piece.append(star);
      const flight = star.animate([
        { transform: "translate(0, 0)", opacity: 0 },
        { opacity: 1, offset: .27 },
        { transform: `translate(${x * 126}%, ${y * 110}%) rotate(90deg)`, opacity: 0 }
      ], { duration: 680, easing: "cubic-bezier(.16,.72,.4,1)" });
      flight.onfinish = flight.oncancel = () => star.remove();
    }
  }

  book.addEventListener("click", event => {
    const img = event.target.closest(".live:not(.quiet) .piece > img");
    if (!img || reduced.matches || !img.animate || !book.classList.contains("playing")) return;
    const piece = img.parentElement;
    const fixed = piece.matches(".horse, .window, .house, .barn, .tractor");
    if (!fixed) scatterStars(piece);
    const previous = getComputedStyle(img).transform;
    img.getAnimations().forEach(animation => animation.cancel());
    img.animate([
      { transform: previous },
      { transform: "scale(1.04, .93)", offset: .17 },
      { transform: fixed ? "rotate(-2deg)" : "translateY(-16%) rotate(-8deg)", offset: .5 },
      { transform: fixed ? "rotate(1deg)" : "rotate(4deg)", offset: .81 },
      { transform: "none" }
    ], { duration: fixed ? 430 : 590, easing: "cubic-bezier(.25,.65,.35,1)" });
  });

  // The last page is a mirror: a tap opens the front camera, and the picture
  // appears inside the frame. It stays in this browser only and is sent nowhere.
  const glass = document.getElementById("mirror-photo");
  const camera = document.getElementById("mirror-camera");
  function reflect(src) {
    const img = new Image();
    img.alt = "";
    img.src = src;
    glass.replaceChildren(img);
    glass.parentElement.classList.add("seen");
  }
  try { const kept = localStorage.getItem("pai-mirror"); if (kept) reflect(kept); } catch {}
  camera.addEventListener("change", async () => {
    const file = camera.files[0];
    camera.value = "";
    if (!file) return;
    try {
      const photo = await createImageBitmap(file, { imageOrientation: "from-image" });
      const side = Math.min(photo.width, photo.height);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 720;
      canvas.getContext("2d").drawImage(photo, (photo.width - side) / 2, (photo.height - side) / 2, side, side, 0, 0, 720, 720);
      const src = canvas.toDataURL("image/jpeg", .86);
      reflect(src);
      try { localStorage.setItem("pai-mirror", src); } catch {}
    } catch { /* Not a picture this browser can read: the sun stays in the mirror. */ }
  });

  window.addEventListener("scroll", requestDraw, { passive: true });
  window.addEventListener("resize", () => {
    if (innerWidth !== lastWidth || Math.abs(lastHeight - innerHeight) > 160 ||
        (innerHeight < 500) !== (lastHeight < 500)) layout();
    else requestDraw();
  });
  reduced.addEventListener("change", layout);
  document.fonts.ready.then(layout);
  // Once the cover is on screen, fetch the other pictures so no scene opens empty.
  // They are decoded one at a time, in story order, so scrolling never waits for them.
  const loadAll = async () => {
    for (const img of book.querySelectorAll('img[loading="lazy"]')) {
      img.loading = "eager";
      try { await img.decode(); } catch { /* A hidden or missing picture must not stop the rest. */ }
    }
  };
  if (document.readyState === "complete") loadAll();
  else window.addEventListener("load", loadAll, { once: true });
  layout();
})();
